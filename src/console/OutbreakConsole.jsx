import { useCallback, useEffect, useRef, useState } from "react";
import * as I from "./icons.jsx";
import { bootAuth, signIn, signInError, signOutUser } from "./outbreakAuth.js";
import { clearLegacyToken, fetchConsole, Forbidden, MOCK, TIMEOUT, Unauthorised } from "./consoleApi.js";
import { Ago, Bars, compactProps, dec, fullProps, LineChart, list, mss, num, pct, Player, shortId, TableCard, text, time, usd, whole } from "./consoleKit.jsx";
import Insights, { INSIGHT_TABS } from "./OutbreakInsights.jsx";

// Read-only Twin Trigger Outbreak telemetry. The owner signs in with Google (Firebase Auth, as in the
// PawRise console); every read carries the Firebase ID token (see consoleApi.js).
const REFRESH_EVERY = 5_000;
export const PAWRISE_CONSOLE = "https://admin.eclipsestudios.io/";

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

/** "#insights" or "#insights/<tab>" opens Insights; any other hash is a section of the live view. */
const insightTabFromHash = () => {
  const m = /^#insights(?:\/([a-z-]+))?$/.exec(location.hash);
  if (!m) return null;
  return INSIGHT_TABS.find((t) => t.id === m[1])?.id ?? INSIGHT_TABS[0].id;
};
function useInsightTab() {
  const [tab, T] = useState(insightTabFromHash);
  useEffect(() => {
    const f = () => T(insightTabFromHash());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return tab;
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
  const insightTab = useInsightTab();
  const inInsights = insightTab !== null;
  // Switching views: Insights opens at the top; the live view scrolls to the section in the hash.
  useEffect(() => {
    if (inInsights) window.scrollTo(0, 0);
    else if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [inInsights]);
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
              <a key={id} href={"#" + id} onClick={() => M(false)} className={!inInsights && active === id ? "current" : undefined} aria-current={!inInsights && active === id ? "location" : undefined}>
                <Icon />
                {label}
              </a>
            ))}
          </div>
          <div className="nav-group">
            <span className="nav-label">Insights</span>
            {INSIGHT_TABS.map(({ id, label, icon: Icon }) => (
              <a key={id} href={"#insights/" + id} onClick={() => M(false)} className={insightTab === id ? "current" : undefined} aria-current={insightTab === id ? "page" : undefined}>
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
            Outbreak <span>/</span> <strong>{inInsights ? "Insights" : "Console"}</strong>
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
          {inInsights ? (
            <Insights tab={insightTab} onAuthError={onAuthError} />
          ) : (
          <>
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
          </>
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
