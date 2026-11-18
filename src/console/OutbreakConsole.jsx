import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as I from "./icons.jsx";
import { bootAuth, idToken, signIn, signInError, signOutUser } from "./outbreakAuth.js";

// Read-only Twin Trigger Outbreak telemetry. The owner signs in with Google (Firebase Auth, as in the
// PawRise console); each read sends the Firebase ID token to this URL only, and the tto-console
// function checks that it belongs to the owner.
const API = "https://zmllsgdciwwbflsottbg.supabase.co/functions/v1/tto-console";
// Where the retired console token used to be kept; cleared on every load.
const LEGACY_TOKEN_KEY = "outbreak-console-token";
const REFRESH_EVERY = 5_000;
const TIMEOUT = 15_000;
export const PAWRISE_CONSOLE = "https://admin.eclipsestudios.io/";

/** 401: no session, or it expired and could not be renewed. */
class Unauthorised extends Error {}
/** 403: signed in, but not with the owner's account. */
class Forbidden extends Error {}

async function fetchLive(token, signal) {
  const r = await fetch(API, {
    headers: { Authorization: "Bearer " + token, "x-auth-kind": "firebase" },
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal,
  });
  if (r.status === 401) throw new Unauthorised("Your session expired. Sign in again.");
  if (r.status === 403) throw new Forbidden("This account does not have access to the Outbreak console.");
  let body;
  try {
    body = await r.json();
  } catch {
    throw new Error(`The console returned an unreadable response (${r.status}).`);
  }
  if (!r.ok) throw new Error(`The console returned ${r.status}${body?.error ? `: ${body.error}` : ""}.`);
  if (!body || typeof body !== "object") throw new Error("The console returned no data.");
  return body;
}

// Local development only: `?mock` skips Firebase and serves generated data (`?mock=empty` an
// unreleased game, `?mock=forbidden` the wrong-account screen, `?mock=expired` the 401 path).
// `import.meta.env.DEV` is false in production builds, so the minifier drops these branches and the
// mock module is never bundled.
const MOCK = import.meta.env.DEV && new URLSearchParams(location.search).has("mock");
const MOCK_MODE = MOCK ? new URLSearchParams(location.search).get("mock") : "";

async function fetchConsole(signal) {
  if (MOCK) {
    const { mockConsole } = await import("./outbreakMock.js");
    await new Promise((r) => setTimeout(r, 250));
    if (MOCK_MODE === "forbidden") throw new Forbidden("This account does not have access to the Outbreak console.");
    if (MOCK_MODE === "expired") throw new Unauthorised("Your session expired. Sign in again.");
    return mockConsole(MOCK_MODE === "empty");
  }
  try {
    return await fetchLive(await idToken(), signal);
  } catch (err) {
    if (!(err instanceof Unauthorised)) throw err;
  }
  // The token was refused: renew it once with Firebase, then give up and go back to sign-in.
  let fresh;
  try {
    fresh = await idToken(true);
  } catch {
    throw new Unauthorised("Your session expired. Sign in again.");
  }
  if (!fresh) throw new Unauthorised("Sign in to continue.");
  return fetchLive(fresh, signal);
}

function clearLegacyToken() {
  for (const store of [() => localStorage, () => sessionStorage]) {
    try {
      store().removeItem(LEGACY_TOKEN_KEY);
    } catch {
      /* Storage blocked: nothing was saved there either. */
    }
  }
}

// ---------------------------------------------------------------- formatting
const list = (v) => (Array.isArray(v) ? v : []);
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(+v) ? +v : null);
const whole = (v) => {
  const n = num(v);
  return n === null ? "—" : Math.round(n).toLocaleString("en-US");
};
const dec = (v, d = 1) => {
  const n = num(v);
  return n === null ? "—" : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 });
};
const usdFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usd = (v) => {
  const n = num(v);
  return n === null ? "—" : usdFormat.format(n);
};
const pct = (v) => {
  const n = num(v);
  return n === null ? "—" : `${dec(n, 1)}%`;
};
const mss = (v) => {
  const n = num(v);
  if (n === null) return "—";
  const s = Math.max(0, Math.round(n)),
    h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
};
const text = (v) => (v === null || v === undefined || v === "" ? "—" : String(v));
const shortId = (v) => {
  const s = text(v);
  return s.length > 10 ? s.slice(0, 8) + "…" : s;
};
const time = (v) => {
  const t = Date.parse(v);
  if (!Number.isFinite(t)) return text(v);
  const d = new Date(t);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}),
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
};
const dayLabel = (v) => {
  const t = Date.parse(String(v).length === 10 ? v + "T00:00:00Z" : v);
  return Number.isFinite(t) ? new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : text(v);
};
function compactProps(props) {
  if (props === null || props === undefined || props === "") return "";
  if (typeof props !== "object") return String(props);
  return Object.entries(props)
    .map(([k, v]) => {
      let s = v !== null && typeof v === "object" ? JSON.stringify(v) : String(v);
      if (s.length > 60) s = s.slice(0, 57) + "…";
      return `${k}=${s}`;
    })
    .join(" · ");
}
const fullProps = (props) => {
  if (props === null || props === undefined) return "";
  try {
    return typeof props === "object" ? JSON.stringify(props) : String(props);
  } catch {
    return "";
  }
};

// One shared one-second clock for every "time ago" label.
const clock = { now: Date.now(), subs: new Set(), timer: 0 };
function subscribeClock(cb) {
  clock.subs.add(cb);
  if (!clock.timer)
    clock.timer = setInterval(() => {
      clock.now = Date.now();
      clock.subs.forEach((f) => f());
    }, 1000);
  return () => {
    clock.subs.delete(cb);
    if (!clock.subs.size) {
      clearInterval(clock.timer);
      clock.timer = 0;
    }
  };
}
const useNow = () => useSyncExternalStore(subscribeClock, () => clock.now);
function agoText(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
/** `at` is a client timestamp, or a server time string corrected by `skew` (server minus client clock). */
function Ago({ at, skew = 0 }) {
  const now = useNow();
  const t = typeof at === "number" ? at : Date.parse(at);
  if (!Number.isFinite(t)) return "—";
  return agoText(now + skew - t);
}

// ---------------------------------------------------------------- charts (as in the PawRise console)
function useWidth(fallback = 600) {
  const ref = useRef(null);
  const [w, W] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    W(Math.max(200, Math.floor(el.getBoundingClientRect().width)));
    const ro = new ResizeObserver(([e]) => W(Math.max(200, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}
function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}
const Empty = ({ children = "Nothing recorded yet." }) => <p className="card-empty muted">{children}</p>;

function LineChart({ title, points, series, format = whole, empty }) {
  const [ref, w] = useWidth();
  const [hover, H] = useState(null);
  const has = points.length > 0 && series.some((s) => s.values.some((v) => v > 0));
  const h = 200,
    m = { l: 48, r: 14, t: 10, b: 26 },
    iw = w - m.l - m.r,
    ih = h - m.t - m.b;
  const top = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const last = points.length - 1;
  const x = (i) => m.l + (points.length < 2 ? iw / 2 : (i / last) * iw);
  const y = (v) => m.t + ih - (v / top) * ih;
  const ticks = [0, 0.5, 1].map((f) => f * top);
  const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(iw / 70))));
  const pick = (clientX, rect) => {
    const i = points.length < 2 ? 0 : Math.round(((clientX - rect.left - m.l) / iw) * last);
    H(Math.max(0, Math.min(last, i)));
  };
  const total = (s) => s.values.reduce((a, b) => a + b, 0);
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      {!points.length ? (
        <Empty>{empty}</Empty>
      ) : (
        <>
          {series.length > 1 && (
            <ul className="legend">
              {series.map((s, i) => (
                <li key={s.name}>
                  <i className={`swatch s${i + 1}`} aria-hidden="true" />
                  {s.name}
                </li>
              ))}
            </ul>
          )}
          <div className="chart-plot" ref={ref}>
            <svg width={w} height={h} role="img" aria-label={`${title}. ${series.map((s) => `${s.name}: ${format(total(s))} over ${points.length} days`).join(". ")}`}>
              {ticks.map((t) => (
                <g key={t}>
                  <line className="grid" x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} />
                  <text className="tick" x={m.l - 8} y={y(t)} dy="0.32em" textAnchor="end">
                    {format(t)}
                  </text>
                </g>
              ))}
              {points.map((p, i) =>
                (i % every === 0 && (i === 0 || last - i >= every)) || i === last ? (
                  <text key={i} className="tick" x={x(i)} y={h - 6} textAnchor={points.length < 2 ? "middle" : i === 0 ? "start" : i === last ? "end" : "middle"}>
                    {dayLabel(p)}
                  </text>
                ) : null,
              )}
              {series.map((s, si) =>
                points.length < 2 ? (
                  <circle key={s.name} className={`dot s${si + 1}`} cx={x(0)} cy={y(s.values[0] ?? 0)} r={4} />
                ) : (
                  <path key={s.name} className={`line s${si + 1}`} d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")} />
                ),
              )}
              {hover !== null && (
                <g>
                  <line className="crosshair" x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} />
                  {series.map((s, si) => (
                    <circle key={s.name} className={`dot s${si + 1}`} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r={4} />
                  ))}
                </g>
              )}
              <rect
                className="hit"
                x={m.l}
                y={m.t}
                width={Math.max(0, iw)}
                height={ih}
                onPointerMove={(e) => pick(e.clientX, e.currentTarget.ownerSVGElement.getBoundingClientRect())}
                onPointerDown={(e) => pick(e.clientX, e.currentTarget.ownerSVGElement.getBoundingClientRect())}
                onPointerLeave={() => H(null)}
              />
            </svg>
            {hover !== null && (
              <div className="chart-tip" style={{ left: x(hover), transform: x(hover) > w / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)" }}>
                <strong>{dayLabel(points[hover])}</strong>
                {series.map((s, si) => (
                  <span key={s.name}>
                    <i className={`swatch s${si + 1}`} aria-hidden="true" />
                    {s.name}: {format(s.values[hover] ?? 0)}
                  </span>
                ))}
              </div>
            )}
          </div>
          <p className="chart-summary">
            {has ? series.map((s) => `${s.name}: ${format(total(s))} in ${points.length} days`).join(" · ") : "All zero so far."}
          </p>
        </>
      )}
    </section>
  );
}

function Bars({ title, rows, slot = 1, share, empty, note }) {
  const [ref, w] = useWidth();
  const row = 40,
    bar = 12,
    valueRoom = share ? 104 : 64,
    max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      {!rows.length ? (
        <Empty>{empty}</Empty>
      ) : (
        <div className="chart-plot" ref={ref}>
          <svg width={w} height={rows.length * row} role="img" aria-label={`${title}. ${rows.map((r) => `${r.label}: ${whole(r.value)}`).join(", ")}`}>
            {rows.map((r, i) => {
              const bw = Math.max(r.value ? 2 : 0, ((w - valueRoom) * Math.max(0, r.value)) / max);
              return (
                <g key={r.label + i} transform={`translate(0 ${i * row})`}>
                  <text className="bar-label" x={0} y={14}>
                    {r.label}
                  </text>
                  <rect className={`bar s${slot}`} x={0} y={20} width={bw} height={bar} rx={2} />
                  <text className="bar-value" x={bw + 6} y={20 + bar / 2} dy="0.32em">
                    {whole(r.value)}
                    {share && <tspan className="funnel-pct">{`  ${share(r, i)}`}</tspan>}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
      {note && rows.length > 0 && <p className="chart-summary">{note}</p>}
    </section>
  );
}

/** A table card. `cols`: [{ label, num, render(row) }]. */
function TableCard({ title, detail, rows, cols, empty, scroll, rowKey, rowClass, className = "" }) {
  return (
    <section className={"chart-card flush " + className}>
      <div className="card-head">
        <h3>{title}</h3>
        {detail && <small>{detail}</small>}
      </div>
      {!rows.length ? (
        <Empty>{empty}</Empty>
      ) : (
        <div className={"table-wrap" + (scroll ? " scroll" : "")}>
          <table>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.label} className={c.num ? "num" : undefined}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={rowKey ? rowKey(r, i) : i} className={rowClass?.(r, i)}>
                  {cols.map((c) => (
                    <td key={c.label} className={c.num ? "num" : c.className}>
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const Player = ({ code, player }) => (
  <span className="who" title={text(player)}>
    {code ? <strong className="code">{String(code)}</strong> : null}
    {code ? <small>{shortId(player)}</small> : <span className="code">{shortId(player)}</span>}
  </span>
);

// ---------------------------------------------------------------- sections
const SECTIONS = [
  { id: "overview", label: "Overview", icon: I.Gauge },
  { id: "trends", label: "14-day trends", icon: I.Chart },
  { id: "funnel", label: "Funnel", icon: I.Funnel },
  { id: "feed", label: "Live feed", icon: I.Activity },
  { id: "money", label: "Purchases & flags", icon: I.Shield },
  { id: "economy", label: "Economy", icon: I.Coins },
  { id: "play", label: "Maps & guns", icon: I.MapIcon },
  { id: "ui", label: "Buttons & screens", icon: I.Pointer },
];

const KPIS = [
  ["online_now", "Online now", whole],
  ["players_today", "Players today", whole],
  ["players_7d", "Players, 7 days", whole],
  ["installs_total", "Installs", whole],
  ["new_today", "New today", whole],
  ["sessions_today", "Sessions today", whole],
  ["avg_session_sec", "Avg session", mss],
  ["runs_today", "Runs today", whole],
  ["online_accounts", "Online accounts", whole],
  ["signed_in_accounts", "Signed-in accounts", whole],
  ["purchases_today", "Purchases today", whole],
  ["revenue_today", "Revenue today", usd],
  ["revenue_total", "Revenue total", usd],
  ["flagged_players", "Flagged players", whole],
  ["crystals_held", "Crystals held", whole],
  ["cash_held", "Cash held", whole],
];

const FUNNEL = [
  ["opened", "Opened the game"],
  ["started_run", "Started a run"],
  ["finished_run", "Finished a run"],
  ["wave_5", "Reached wave 5"],
  ["opened_bank", "Opened the bank"],
  ["tried_gun", "Tried a gun"],
  ["started_purchase", "Started a purchase"],
  ["purchased", "Purchased"],
  ["watched_ad", "Watched an ad"],
];

function feedKeys(feed) {
  const seen = new Map();
  return feed.map((e) => {
    const base = `${e?.at}|${e?.name}|${e?.device}|${fullProps(e?.props)}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return base + "#" + n;
  });
}

function Dashboard({ data, skew }) {
  const kpi = data.kpi && typeof data.kpi === "object" ? data.kpi : {};
  const days = list(data.days)
    .filter((d) => d && d.day != null)
    .slice()
    .sort((a, b) => String(a.day).localeCompare(String(b.day)));
  const funnel = data.funnel && typeof data.funnel === "object" ? data.funnel : {};
  const funnelRows = FUNNEL.filter(([k]) => num(funnel[k]) !== null).map(([k, label]) => ({ label, value: num(funnel[k]) }));
  const first = funnelRows[0]?.value ?? 0;
  const feed = list(data.feed)
    .filter((e) => e && typeof e === "object")
    .slice()
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
  const keys = feedKeys(feed);

  // Briefly highlight feed rows and KPI tiles that changed since the previous refresh.
  const seenFeed = useRef(null),
    prevKpi = useRef(null);
  const [fresh, F] = useState(() => new Set()),
    [changed, C] = useState(() => new Set());
  const keySig = keys.join("\n");
  useEffect(() => {
    if (seenFeed.current) {
      const add = new Set(keys.filter((k) => !seenFeed.current.has(k)));
      if (add.size) {
        F(add);
        const t = setTimeout(() => F(new Set()), 2700);
        seenFeed.current = new Set(keys);
        return () => clearTimeout(t);
      }
    }
    seenFeed.current = new Set(keys);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySig]);
  const kpiSig = JSON.stringify(KPIS.map(([k]) => kpi[k] ?? null));
  useEffect(() => {
    const before = prevKpi.current;
    prevKpi.current = KPIS.map(([k]) => kpi[k] ?? null);
    if (!before) return;
    const diff = new Set(KPIS.filter(([k], i) => String(before[i]) !== String(kpi[k] ?? null)).map(([k]) => k));
    if (!diff.size) return;
    C(diff);
    const t = setTimeout(() => C(new Set()), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kpiSig]);

  const byNum = (k) => (a, b) => (num(a[k]) ?? 0) - (num(b[k]) ?? 0);
  const downs = list(data.downs).filter(Boolean).slice().sort(byNum("wave"));
  const levels = list(data.levels).filter(Boolean).slice().sort(byNum("level"));
  const economy = list(data.economy).filter(Boolean);
  const rejected = economy.reduce((a, r) => a + (num(r.rejected) ?? 0), 0);
  const flagged = list(data.flagged).filter(Boolean);

  return (
    <>
      <section id="overview" aria-label="Overview">
        <div className="kpi-row">
          {KPIS.map(([k, label, f]) => (
            <div key={k} className={"kpi" + (changed.has(k) ? " changed" : "") + (k === "flagged_players" && num(kpi[k]) > 0 ? " alert" : "")}>
              <span>{label}</span>
              <strong>{f(kpi[k])}</strong>
            </div>
          ))}
        </div>
      </section>

      <section id="trends" aria-labelledby="trends-title">
        <h2 id="trends-title" className="section-title">
          Last 14 days <small className="muted">UTC days</small>
        </h2>
        <div className="dash-grid three">
          <LineChart
            title="Players per day"
            points={days.map((d) => d.day)}
            series={[
              { name: "Players", values: days.map((d) => num(d.players) ?? 0) },
              { name: "New players", values: days.map((d) => num(d.new) ?? 0) },
            ]}
            empty="No days recorded yet."
          />
          <LineChart title="Runs per day" points={days.map((d) => d.day)} series={[{ name: "Runs", values: days.map((d) => num(d.runs) ?? 0) }]} empty="No days recorded yet." />
          <LineChart
            title="Revenue per day"
            points={days.map((d) => d.day)}
            series={[{ name: "Revenue", values: days.map((d) => num(d.revenue) ?? 0) }]}
            format={(v) => (v >= 1000 ? "$" + whole(v) : usd(v))}
            empty="No days recorded yet."
          />
        </div>
      </section>

      <section id="funnel" aria-labelledby="funnel-title">
        <h2 id="funnel-title" className="section-title">
          Funnel <small className="muted">distinct players, 14 days</small>
        </h2>
        <Bars
          title="From opening the game to purchasing"
          rows={first > 0 ? funnelRows : []}
          slot={1}
          share={(r) => (first > 0 ? `${dec((r.value / first) * 100, 1)}%` : "")}
          note="Percentages are of players who opened the game."
          empty="No players have opened the game yet."
        />
      </section>

      <section id="feed" aria-labelledby="feed-title">
        <h2 id="feed-title" className="section-title">
          Live feed <small className="muted">latest {feed.length || 80} events, newest first</small>
        </h2>
        <TableCard
          title="Events"
          className="feed"
          scroll
          rows={feed}
          rowKey={(_, i) => keys[i]}
          rowClass={(_, i) => (fresh.has(keys[i]) ? "fresh" : undefined)}
          empty="No events yet. They appear here within seconds of happening."
          cols={[
            { label: "Event", render: (e) => <strong>{text(e.name)}</strong> },
            { label: "When", className: "nowrap", render: (e) => <span title={time(e.at)}><Ago at={e.at} skew={skew} /></span> },
            { label: "Player", render: (e) => <span className="code" title={text(e.device)}>{shortId(e.device)}</span> },
            { label: "Level", num: true, render: (e) => whole(e.level) },
            { label: "Details", render: (e) => <span className="props" title={fullProps(e.props)}>{compactProps(e.props) || "—"}</span> },
            { label: "Build", className: "nowrap", render: (e) => <small>{[e.platform, e.version].filter(Boolean).join(" ") || "—"}</small> },
          ]}
        />
      </section>

      <section id="money" aria-labelledby="money-title">
        <h2 id="money-title" className="section-title">
          Purchases and anti-cheat
        </h2>
        <div className="dash-grid">
          <TableCard
            title="Purchases"
            detail="latest 30"
            scroll
            rows={list(data.purchases).filter(Boolean)}
            empty="No purchases yet."
            cols={[
              { label: "When", className: "nowrap", render: (p) => <span title={time(p.at)}><Ago at={p.at} skew={skew} /></span> },
              { label: "Player", render: (p) => <Player code={p.code} player={p.player} /> },
              { label: "Product", render: (p) => text(p.product) },
              { label: "Env", render: (p) => <span className={"status" + (p.env === "Production" ? "" : " quiet")}>{text(p.env)}</span> },
              { label: "USD", num: true, render: (p) => usd(p.usd) },
            ]}
          />
          <TableCard
            title="Anti-cheat flags"
            detail={flagged.length ? `${flagged.length} flagged` : undefined}
            scroll
            rows={flagged}
            empty="No players flagged."
            cols={[
              { label: "Player", render: (p) => <Player code={p.code} player={p.player} /> },
              { label: "Level", num: true, render: (p) => whole(p.level) },
              { label: "Flags", num: true, render: (p) => <span className={num(p.flags) > 0 ? "bad-text" : undefined}>{whole(p.flags)}</span> },
              {
                label: "Notes",
                render: (p) =>
                  list(p.notes).length ? (
                    <ul className="notes">
                      {list(p.notes).map((n, i) => (
                        <li key={i}>{typeof n === "string" ? n : fullProps(n)}</li>
                      ))}
                    </ul>
                  ) : (
                    "—"
                  ),
              },
              { label: "Cash", num: true, render: (p) => whole(p.cash) },
              { label: "Crystals", num: true, render: (p) => whole(p.crystals) },
              { label: "Seen", className: "nowrap", render: (p) => <span title={time(p.seen)}><Ago at={p.seen} skew={skew} /></span> },
            ]}
          />
          <TableCard
            title="Richest players"
            rows={list(data.richest).filter(Boolean)}
            empty="No balances yet."
            cols={[
              { label: "Player", render: (p) => <Player code={p.code} player={p.player} /> },
              { label: "Level", num: true, render: (p) => whole(p.level) },
              { label: "Cash", num: true, render: (p) => whole(p.cash) },
              { label: "Crystals", num: true, render: (p) => whole(p.crystals) },
              { label: "Flags", num: true, render: (p) => <span className={num(p.flags) > 0 ? "bad-text" : undefined}>{whole(p.flags)}</span> },
            ]}
          />
        </div>
      </section>

      <section id="economy" aria-labelledby="economy-title">
        <h2 id="economy-title" className="section-title">
          Economy <small className="muted">server ledger, 7 days{rejected > 0 ? ` · ${whole(rejected)} rejected` : ""}</small>
        </h2>
        <TableCard
          title="By reason"
          rows={economy}
          empty="No ledger entries yet."
          rowClass={(r) => (num(r.rejected) > 0 ? "rejected" : undefined)}
          cols={[
            { label: "Reason", render: (r) => <span className="code">{text(r.reason)}</span> },
            { label: "Ops", num: true, render: (r) => whole(r.ops) },
            { label: "Cash in", num: true, render: (r) => whole(r.cash_in) },
            { label: "Cash out", num: true, render: (r) => whole(r.cash_out) },
            { label: "Crystals in", num: true, render: (r) => whole(r.crystals_in) },
            { label: "Crystals out", num: true, render: (r) => whole(r.crystals_out) },
            { label: "Rejected", num: true, render: (r) => (num(r.rejected) > 0 ? <span className="status bad">{whole(r.rejected)}</span> : whole(r.rejected)) },
          ]}
        />
      </section>

      <section id="play" aria-labelledby="play-title">
        <h2 id="play-title" className="section-title">
          Maps, guns and progress
        </h2>
        <div className="dash-grid">
          <TableCard
            title="Maps"
            rows={list(data.arenas).filter(Boolean)}
            empty="No runs yet."
            cols={[
              { label: "Map", render: (a) => text(a.arena) },
              { label: "Mode", render: (a) => <span className="status quiet">{text(a.mode)}</span> },
              { label: "Runs", num: true, render: (a) => whole(a.runs) },
              { label: "Avg wave", num: true, render: (a) => dec(a.avg_wave) },
              { label: "Avg min", num: true, render: (a) => dec(a.avg_min) },
              { label: "Won", num: true, render: (a) => pct(a.won_pct) },
              { label: "Extracted", num: true, render: (a) => pct(a.extract_pct) },
            ]}
          />
          <TableCard
            title="Guns"
            rows={list(data.guns).filter(Boolean)}
            empty="No runs yet."
            cols={[
              { label: "Gun", render: (g) => text(g.gun) },
              { label: "Runs", num: true, render: (g) => whole(g.runs) },
              { label: "Avg wave", num: true, render: (g) => dec(g.avg_wave) },
              { label: "Avg kills", num: true, render: (g) => dec(g.avg_kills) },
            ]}
          />
          <Bars title="Wave players go down on" slot={2} rows={downs.map((d) => ({ label: `Wave ${text(d.wave)}`, value: num(d.count) ?? 0 }))} empty="Nobody has gone down yet." />
          <Bars title="Level distribution" slot={3} rows={levels.map((l) => ({ label: `Level ${text(l.level)}`, value: num(l.players) ?? 0 }))} empty="No player levels yet." />
        </div>
      </section>

      <section id="ui" aria-labelledby="ui-title">
        <h2 id="ui-title" className="section-title">
          Buttons and screens
        </h2>
        <div className="dash-grid">
          <TableCard
            title="Most-pressed buttons"
            detail="top 40, 7 days"
            scroll
            rows={list(data.taps).filter(Boolean)}
            empty="No taps recorded yet."
            cols={[
              { label: "Button", render: (t) => text(t.button) },
              { label: "Screen", render: (t) => <small>{text(t.at)}</small> },
              { label: "Presses", num: true, render: (t) => whole(t.count) },
              { label: "Players", num: true, render: (t) => whole(t.players) },
            ]}
          />
          <TableCard
            title="Screen time"
            scroll
            rows={list(data.screens).filter(Boolean)}
            empty="No screen views yet."
            cols={[
              { label: "Screen", render: (s) => text(s.screen) },
              { label: "Views", num: true, render: (s) => whole(s.views) },
              { label: "Avg time", num: true, render: (s) => mss(s.avg_sec) },
              { label: "Total min", num: true, render: (s) => dec(s.total_min) },
            ]}
          />
        </div>
      </section>
    </>
  );
}

// ---------------------------------------------------------------- shell
function Login({ checking, user, error, onSignIn, onSignOut }) {
  const [busy, B] = useState(false);
  const start = async () => {
    B(true);
    try {
      await onSignIn();
    } finally {
      B(false);
    }
  };
  return (
    <main className="login">
      <div className="login-brand">
        <I.Crosshair size={40} />
        <span>Outbreak</span>
      </div>
      <div className="login-panel">
        <I.Lock size={24} />
        <h1>Your developer workspace</h1>
        <p>Live players, runs and money for Twin Trigger Outbreak.</p>
        {checking ? (
          <div className="loading" role="status">
            <I.Loader className="spin" size={18} /> Checking your session
          </div>
        ) : (
          <button className="button" type="button" onClick={start} disabled={busy}>
            {busy ? <I.Loader className="spin" size={16} /> : null}
            {busy ? "Waiting for Google…" : "Sign in with Google"}
          </button>
        )}
        {error && (
          <div className="error" role="alert">
            <I.Alert size={18} />
            <span>{error}</span>
          </div>
        )}
        <small>Owner access only</small>
        {user && <p className="muted">Signed in as {user.email}.</p>}
        {user && (
          <button className="button secondary" type="button" onClick={onSignOut}>
            Use another account
          </button>
        )}
      </div>
      <p className="login-switch">
        Looking for PawRise? <a href={PAWRISE_CONSOLE}>Open the PawRise console</a>
      </p>
    </main>
  );
}

function LiveStatus({ paused, error, updated, compact }) {
  const state = paused ? "paused" : error ? "offline" : updated ? "live" : "";
  const label = paused ? "Paused" : error ? "Offline" : updated ? "Live" : "Connecting";
  return (
    <span className={"live-status " + state} role="status" aria-live="off">
      <i aria-hidden="true" />
      <span className={compact ? "live-text" : undefined}>
        {label}
        {updated ? (
          <>
            {error ? " · last updated " : " · updated "}
            <Ago at={updated} />
          </>
        ) : null}
      </span>
    </span>
  );
}

function useActiveSection() {
  const [active, A] = useState(SECTIONS[0].id);
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) A(top.target.id);
      },
      { rootMargin: "-60px 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
  return active;
}

function Console({ initial, onSignOut, onAuthError }) {
  const [data, D] = useState(initial),
    [updated, U] = useState(initial ? Date.now() : 0),
    [skew, S] = useState(() => (initial ? (Date.parse(initial.now) || Date.now()) - Date.now() : 0)),
    [error, E] = useState(""),
    [paused, P] = useState(false),
    [menu, M] = useState(false);
  const busy = useRef(false),
    alive = useRef(true),
    reuseInitial = useRef(!!initial);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const ctl = new AbortController(),
      timer = setTimeout(() => ctl.abort(), TIMEOUT);
    try {
      const d = await fetchConsole(ctl.signal);
      if (!alive.current) return;
      const at = Date.now();
      D(d);
      U(at);
      const server = Date.parse(d.now);
      S(Number.isFinite(server) ? server - at : 0);
      E("");
    } catch (err) {
      if (!alive.current) return;
      if (err instanceof Unauthorised || err instanceof Forbidden) onAuthError(err);
      else E(err?.name === "AbortError" ? "The console did not respond in time." : err?.message || "The console could not be reached.");
    } finally {
      clearTimeout(timer);
      busy.current = false;
    }
  }, [onAuthError]);
  useEffect(() => {
    if (paused) return;
    if (reuseInitial.current) reuseInitial.current = false;
    else void load();
    const t = setInterval(() => {
      if (!document.hidden) void load();
    }, REFRESH_EVERY);
    const visible = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", visible);
    };
    // Resuming re-reads at once; the first mount reuses the sign-in response.
  }, [paused, load]);
  const active = useActiveSection();
  const installs = num(data?.kpi?.installs_total);
  return (
    <div className="app">
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <a className="brand" href="#overview" onClick={() => M(false)}>
          <I.Crosshair size={24} />
          <span>
            Outbreak<small>Developer console</small>
          </span>
        </a>
        <button className="mobile-close icon-button" onClick={() => M(false)} aria-label="Close navigation">
          <I.Close />
        </button>
        <nav aria-label="Console">
          <div className="nav-group">
            <span className="nav-label">Consoles</span>
            <a className="selected" href="#overview" aria-current="page" onClick={() => M(false)}>
              <I.Crosshair />
              Outbreak
            </a>
            <a href={PAWRISE_CONSOLE}>
              <I.Paw />
              PawRise
              <I.External size={13} className="external" />
            </a>
          </div>
          <div className="nav-group">
            <span className="nav-label">Outbreak</span>
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <a key={id} href={"#" + id} onClick={() => M(false)} className={active === id ? "current" : undefined} aria-current={active === id ? "location" : undefined}>
                <Icon />
                {label}
              </a>
            ))}
          </div>
        </nav>
        <div className="sidebar-bottom">
          <I.Lock size={14} />
          Private workspace
        </div>
      </aside>
      {menu && <button className="nav-scrim" aria-label="Close navigation" onClick={() => M(false)} />}
      <div className="workspace">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => M(true)}>
            <I.Menu />
          </button>
          <span className="breadcrumb">
            Outbreak <span>/</span> <strong>Console</strong>
          </span>
          <div className="topbar-actions">
            <LiveStatus paused={paused} error={error} updated={updated} compact />
            <button className="icon-button" aria-label={paused ? "Resume live updates" : "Pause live updates"} title={paused ? "Resume" : "Pause"} onClick={() => P(!paused)}>
              {paused ? <I.Play size={16} /> : <I.Pause size={16} />}
            </button>
            <button className="icon-button" aria-label="Sign out" title="Sign out" onClick={onSignOut}>
              <I.LogOut size={17} />
            </button>
          </div>
        </header>
        <main className="main">
          <header className="heading">
            <div>
              <h1>Twin Trigger Outbreak</h1>
              <p>
                Refreshes every 5 seconds while this tab is open
                {data?.now ? ` · server time ${time(data.now)}` : ""}
                {installs === 0 ? " · not released yet, sections fill in as players arrive" : ""}
              </p>
            </div>
            <div className="topbar-actions">
              <LiveStatus paused={paused} error={error} updated={updated} />
              <button className="button secondary" onClick={() => P(!paused)}>
                {paused ? <I.Play size={14} /> : <I.Pause size={14} />}
                {paused ? "Resume" : "Pause"}
              </button>
            </div>
          </header>
          {error && (
            <div className="error" role="alert">
              <I.Alert size={18} />
              <span>
                {error}
                {data ? " Showing the last data received; retrying every 5 seconds." : " Retrying every 5 seconds."}
              </span>
            </div>
          )}
          {data ? (
            <Dashboard data={data} skew={skew} />
          ) : (
            !error && (
              <div className="loading" role="status">
                <I.Loader className="spin" size={22} /> Loading the console
              </div>
            )
          )}
        </main>
      </div>
    </div>
  );
}

const MOCK_USER = { uid: "mock-owner", email: "owner@example.test" };

export default function OutbreakConsole() {
  // user: undefined until Firebase answers, then the signed-in user or null. session: set once the
  // console has accepted that user (data may still be null if the first read failed for another reason).
  const [user, U] = useState(undefined),
    [session, S] = useState(null),
    [checking, C] = useState(true),
    [error, E] = useState("");
  const onUser = useRef(() => {}),
    current = useRef(undefined),
    mockAuth = useRef(null);

  useEffect(() => {
    clearLegacyToken();
    let generation = 0,
      alive = true,
      unsubscribe = () => {};
    // Like the PawRise console: every sign-in is checked against the server before the workspace opens.
    onUser.current = (u) => {
      const mine = ++generation;
      current.current = u;
      U(u);
      S(null);
      if (!u) return C(false);
      C(true);
      E("");
      const ctl = new AbortController(),
        timer = setTimeout(() => ctl.abort(), TIMEOUT);
      fetchConsole(ctl.signal)
        .then((data) => {
          if (alive && mine === generation) S({ uid: u.uid, data });
        })
        .catch((err) => {
          if (!alive || mine !== generation) return;
          if (err instanceof Forbidden) E(err.message);
          else if (err instanceof Unauthorised) {
            E(err.message);
            void (MOCK ? mockAuth.current(null) : signOutUser());
          }
          // Anything else (network, timeout, 5xx): open the workspace, which shows the error and retries.
          else S({ uid: u.uid, data: null });
        })
        .finally(() => {
          clearTimeout(timer);
          if (alive && mine === generation) C(false);
        });
    };
    if (MOCK) {
      mockAuth.current = (u) => onUser.current(u);
      onUser.current(null);
    } else
      bootAuth((u) => onUser.current(u))
        .then((stop) => {
          if (alive) unsubscribe = stop;
          else stop();
        })
        .catch((err) => {
          if (!alive) return;
          E(err?.message || "Google sign-in could not start.");
          C(false);
        });
    return () => {
      alive = false;
      generation++;
      unsubscribe();
    };
  }, []);

  const startSignIn = useCallback(async () => {
    E("");
    if (MOCK) return mockAuth.current(MOCK_USER);
    try {
      const { user: u } = await signIn();
      // Choosing the account that is already signed in fires no auth change, so check it again here.
      if (u && u.uid === current.current?.uid) onUser.current(u);
    } catch (err) {
      E(signInError(err));
    }
  }, []);
  const signOut = useCallback(() => {
    E("");
    void (MOCK ? mockAuth.current(null) : signOutUser());
  }, []);
  const authError = useCallback((err) => {
    S(null);
    E(err.message);
    if (err instanceof Unauthorised) void (MOCK ? mockAuth.current(null) : signOutUser());
  }, []);

  if (!session) return <Login checking={checking} user={user} error={error} onSignIn={startSignIn} onSignOut={signOut} />;
  return <Console key={session.uid} initial={session.data} onSignOut={signOut} onAuthError={authError} />;
}
