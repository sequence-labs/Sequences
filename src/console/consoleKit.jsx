// Shared formatting, charts and tables for the Outbreak console's live view and Insights.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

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

/** `label` formats an x point (a UTC day by default); `unit` names the points in the summary. */
function LineChart({ title, points, series, format = whole, empty, label = dayLabel, unit = "days", note }) {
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
            <svg width={w} height={h} role="img" aria-label={`${title}. ${series.map((s) => `${s.name}: ${format(total(s))} over ${points.length} ${unit}`).join(". ")}`}>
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
                    {label(p)}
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
                <strong>{label(points[hover])}</strong>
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
            {note ?? (has ? series.map((s) => `${s.name}: ${format(total(s))} in ${points.length} ${unit}`).join(" · ") : "All zero so far.")}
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

export { list, num, whole, dec, usd, pct, mss, text, shortId, time, dayLabel, compactProps, fullProps, useNow, agoText, Ago, useWidth, niceMax, Empty, LineChart, Bars, TableCard, Player };
