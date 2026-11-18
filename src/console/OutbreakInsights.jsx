// Insights: deep analytics for Twin Trigger Outbreak, modelled on the PawRise console's Insights.
// Data: tto-console-insights (public.tto_console_insights), read on open, on range change and every
// minute while the tab is visible. Players are installations, not guaranteed unique people; days are UTC.
import { useCallback, useEffect, useRef, useState } from "react";
import * as I from "./icons.jsx";
import { fetchInsights, Forbidden, TIMEOUT, Unauthorised } from "./consoleApi.js";
import { Ago, Bars, dayLabel, dec, Empty, LineChart, list, mss, num, TableCard, text, useWidth, usd, whole } from "./consoleKit.jsx";

export const INSIGHT_TABS = [
  { id: "retention", label: "Retention", icon: I.Chart },
  { id: "engagement", label: "Engagement", icon: I.Activity },
  { id: "progression", label: "Progression", icon: I.Funnel },
  { id: "gameplay", label: "Gameplay & balance", icon: I.MapIcon },
  { id: "economy", label: "Economy", icon: I.Coins },
  { id: "money", label: "Money & ads", icon: I.Shield },
  { id: "features", label: "Live events & co-op", icon: I.Pointer },
  { id: "reliability", label: "Reliability", icon: I.Gauge },
];
const ENVS = [
  ["live", "Live"],
  ["testflight", "TestFlight"],
  ["debug", "Debug"],
  ["all", "All environments"],
];
const ENV_NAMES = { live: "live", testflight: "TestFlight", debug: "debug", all: "all environments" };
const RANGES = [
  ["7", "7 days"],
  ["30", "30 days"],
  ["90", "90 days"],
  ["all", "All time"],
];
const REFRESH = 60_000;
// Under this many active players a percentage change is noise: no arrows, and rates read "n of m".
const FEW = 50;
// A plain-English finding needs at least this many observations behind it.
const ENOUGH = 20;

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const n0 = (v) => num(v) ?? 0;
const share = (part, whole_) => (n0(whole_) > 0 ? (n0(part) / n0(whole_)) * 100 : null);
const pctText = (v, d = 0) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : `${dec(v, d)}%`);
const nOfM = (a, b) => `${whole(a)} of ${whole(b)}`;
const rate = (a, b, few) => (n0(b) === 0 ? "—" : few ? nOfM(a, b) : pctText(share(a, b)));
const label = (s) => text(s).replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const money = (v) => (n0(v) >= 1000 ? "$" + whole(v) : usd(v));

// ---------------------------------------------------------------- time buckets
/** Daily rows → day, week (Monday) or month buckets, so long ranges stay readable. */
function bucket(daily) {
  const unit = daily.length > 180 ? "month" : daily.length > 45 ? "week" : "day";
  if (unit === "day") return { unit, rows: daily.map((d) => ({ ...d, days: 1 })) };
  const map = new Map();
  for (const d of daily) {
    const t = new Date(d.day + "T00:00:00Z");
    if (unit === "week") t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
    else t.setUTCDate(1);
    const key = t.toISOString().slice(0, 10);
    const b = map.get(key) ?? { day: key, days: 0, _sess: 0, _sessSec: 0 };
    b.days++;
    for (const [k, v] of Object.entries(d)) if (k !== "day" && k !== "avg_session_sec" && typeof v === "number") b[k] = (b[k] ?? 0) + v;
    if (num(d.avg_session_sec) !== null && n0(d.sessions)) {
      b._sess += n0(d.sessions);
      b._sessSec += n0(d.avg_session_sec) * n0(d.sessions);
    }
    map.set(key, b);
  }
  const rows = [...map.values()].map((b) => ({ ...b, avg_session_sec: b._sess ? b._sessSec / b._sess : null, active: b.active / b.days }));
  return { unit, rows };
}

// ---------------------------------------------------------------- small pieces
function Tile({ title, value, lines = [], now, was, points, few, info }) {
  let change = "";
  if (!few && now !== null && now !== undefined && Number.isFinite(now) && was !== null && was !== undefined && Number.isFinite(was)) {
    if (points) {
      const p = Math.round(now - was);
      change = p === 0 ? "No change vs previous period" : `${p > 0 ? "▲" : "▼"} ${Math.abs(p)} pts vs previous period`;
    } else if (was === 0) change = now === 0 ? "" : "No earlier data to compare";
    else {
      const p = Math.round(((now - was) / was) * 100);
      change = p === 0 ? "No change vs previous period" : `${p > 0 ? "▲" : "▼"} ${Math.abs(p)}% vs previous period`;
    }
  }
  return (
    <div className="kpi" title={info}>
      <span>{title}</span>
      <strong>{value}</strong>
      {[...lines, change].filter(Boolean).map((l, i) => (
        <small key={i} className={i === lines.length && change ? (change.startsWith("▲") ? "delta up" : change.startsWith("▼") ? "delta down" : "delta") : undefined}>
          {l}
        </small>
      ))}
    </div>
  );
}

/** Vertical bars for a fixed set of slots (hours of the day, weekdays). */
function Columns({ title, labels, values, empty, note, format = whole, every = 1 }) {
  const [ref, w] = useWidth();
  const h = 150,
    m = { l: 4, r: 4, t: 14, b: 22 },
    iw = w - m.l - m.r,
    ih = h - m.t - m.b,
    max = Math.max(1, ...values),
    slot = iw / Math.max(1, values.length),
    bw = Math.max(2, slot * 0.7);
  const has = values.some((v) => v > 0);
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      {!has ? (
        <Empty>{empty}</Empty>
      ) : (
        <>
          <div className="chart-plot" ref={ref}>
            <svg width={w} height={h} role="img" aria-label={`${title}. ${labels.map((l, i) => `${l}: ${format(values[i])}`).join(", ")}`}>
              {values.map((v, i) => {
                const bh = (v / max) * ih,
                  x = m.l + i * slot + (slot - bw) / 2;
                return (
                  <g key={i}>
                    <title>{`${labels[i]}: ${format(v)}`}</title>
                    <rect className="bar s1" x={x} y={m.t + ih - bh} width={bw} height={Math.max(v ? 1 : 0, bh)} rx={2} />
                    {i % every === 0 && (
                      <text className="tick" x={x + bw / 2} y={h - 6} textAnchor="middle">
                        {labels[i]}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          {note && <p className="chart-summary">{note}</p>}
        </>
      )}
    </section>
  );
}

function Stats({ title, rows, note }) {
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      <dl className="stat-list">
        {rows.map(([k, v, hint]) => (
          <div key={k} title={hint}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="chart-summary">{note}</p>}
    </section>
  );
}

const heat = (p) => (p === null ? undefined : { background: `color-mix(in srgb, var(--accent) ${Math.round(Math.min(100, p) * 0.55)}%, transparent)` });

// ---------------------------------------------------------------- plain English
function digest(d, few) {
  const k = obj(d.kpi),
    eng = obj(d.engagement),
    prog = obj(d.progression),
    fs = obj(prog.first_session),
    game = obj(d.gameplay),
    rel = obj(d.reliability);
  const rows = [];
  const active = n0(k.active);
  rows.push({
    title: "Players",
    tab: "retention",
    text: active
      ? `${whole(active)} ${active === 1 ? "player was" : "players were"} active, ${whole(k.new)} of them new. They played ${whole(k.sessions)} sessions and ${whole(k.play_min)} minutes in total.`
      : "Nobody has played in this period yet.",
  });
  const size = n0(k.cohort_size);
  rows.push({
    title: "Coming back",
    tab: "retention",
    text: !size
      ? "Too early to tell: no new player has had a full next day yet."
      : size < ENOUGH
        ? `${nOfM(k.cohort_back_d1, size)} new players came back the next day. Too few to call a rate yet.`
        : `${pctText(share(k.cohort_back_d1, size))} of new players came back the next day (${nOfM(k.cohort_back_d1, size)}).`,
  });
  if (n0(k.sessions_ended))
    rows.push({
      title: "Sessions",
      tab: "engagement",
      text: `A session lasts ${mss(k.avg_session_sec)} on average${active ? `, and each player played ${dec(n0(k.sessions) / active, 1)} sessions` : ""}.${
        n0(eng.unended_sessions) ? ` ${whole(eng.unended_sessions)} sessions never sent an end (closed or crashed).` : ""
      }`,
    });
  const ended = n0(k.runs_ended),
    started = n0(k.runs);
  if (started) {
    const ends = list(prog.run_ends);
    const worst = ends.filter((r) => n0(r.lost) > 0).sort((a, b) => n0(b.lost) - n0(a.lost))[0];
    rows.push({
      title: "Runs",
      tab: "progression",
      text: `${whole(started)} runs started and ${whole(ended)} sent an end${n0(k.runs_quit) ? ` (${whole(k.runs_quit)} quit from the pause menu)` : ""}${
        n0(k.run_abandons) ? `; ${whole(k.run_abandons)} were abandoned when the app closed or crashed` : started > ended ? `; ${whole(started - ended)} never sent an end` : ""
      }. Finished runs reach wave ${dec(k.avg_wave, 1)} on average; ${pctText(share(k.runs_won, ended))} won, ${pctText(share(n0(k.runs_extracted), ended))} extracted${
        n0(k.runs_died) ? `, ${pctText(share(k.runs_died, ended))} died` : ""
      }.${worst && n0(worst.lost) >= 3 ? ` Most losses happen at wave ${whole(worst.wave)}.` : ""}`,
    });
  }
  const nfs = n0(fs.new_players);
  if (nfs) {
    const steps = [
      ["started a run", fs.started_run],
      ["cleared wave 1", fs.cleared_wave_1],
      ["cleared wave 3", fs.cleared_wave_3],
      ["finished a run", fs.finished_run],
    ];
    let drop = null,
      prev = nfs,
      prevName = "opened the game";
    for (const [name, v] of steps) {
      const lose = prev - n0(v);
      if (!drop || lose > drop.lose) drop = { lose, from: prevName, to: name };
      prev = n0(v);
      prevName = name;
    }
    rows.push({
      title: "First session",
      tab: "progression",
      text:
        (nfs < ENOUGH
          ? `${whole(nfs)} new ${nfs === 1 ? "player" : "players"} so far: ${nOfM(fs.started_run, nfs)} started a run, ${nOfM(fs.finished_run, nfs)} finished one.`
          : `The biggest first-session drop is between "${drop.from}" and "${drop.to}": ${whole(drop.lose)} of ${whole(nfs)} new players (${pctText(share(drop.lose, nfs))}).`) +
        (n0(fs.saw_hint) ? ` ${nOfM(fs.tutorial_done, fs.saw_hint)} who saw the controls hint finished it.` : ""),
    });
  }
  const killers = list(game.killed_by).filter((x) => n0(x.player_downs) + n0(x.run_deaths) > 0);
  const bosses = list(game.bosses);
  if (killers.length || bosses.length) {
    const top = killers[0];
    const fights = bosses.reduce((a, b) => a + n0(b.fights), 0),
      wins = bosses.reduce((a, b) => a + n0(b.killed), 0);
    rows.push({
      title: "Deaths and bosses",
      tab: "gameplay",
      text: `${top ? `${label(top.enemy)} downs players most (${whole(n0(top.player_downs))} downs, ${whole(n0(top.run_deaths))} run deaths).` : ""}${
        fights ? ` Bosses were beaten in ${fights < ENOUGH ? nOfM(wins, fights) : `${pctText(share(wins, fights))} of`} fights.` : ""
      }`.trim(),
    });
  }
  const arenas = list(game.arenas).filter((a) => n0(a.runs) >= ENOUGH);
  if (arenas.length > 1) {
    const hard = arenas.slice().sort((a, b) => n0(a.won_pct) + n0(a.extract_pct) - (n0(b.won_pct) + n0(b.extract_pct)))[0];
    rows.push({ title: "Hardest arena", tab: "gameplay", text: `${label(hard.arena)} (${text(hard.mode)}): ${pctText(n0(hard.won_pct))} won, ${pctText(n0(hard.extract_pct))} extracted, average wave ${dec(hard.avg_wave)}.` });
  }
  const guns = list(game.guns);
  if (guns.length) {
    const top = guns[0];
    const strong = guns.filter((g) => n0(g.runs_ended) >= ENOUGH).sort((a, b) => n0(b.avg_wave) - n0(a.avg_wave))[0];
    rows.push({
      title: "Guns",
      tab: "gameplay",
      text: `${label(top.gun)} is the most picked gun (${whole(top.picks)} runs).${strong ? ` ${label(strong.gun)} goes deepest: wave ${dec(strong.avg_wave)} on average.` : ""}`,
    });
  }
  const rev = n0(k.revenue_usd),
    sand = n0(k.sandbox_usd);
  rows.push({
    title: "Money",
    tab: "money",
    text:
      (rev ? `${usd(rev)} from ${whole(k.purchases)} App Store purchases by ${whole(k.payers)} ${n0(k.payers) === 1 ? "player" : "players"}.` : "No real (Production) purchases yet.") +
      (sand ? ` ${usd(sand)} more in Sandbox test purchases, not counted.` : "") +
      (n0(k.buy_starts) ? ` ${whole(k.buy_starts)} purchases started, ${whole(k.buy_fails)} failed or were cancelled.` : ""),
  });
  const models = list(rel.models).filter((m) => n0(m.runs) >= ENOUGH && num(m.avg_fps) !== null);
  const slow = models.sort((a, b) => n0(a.avg_fps) - n0(b.avg_fps))[0];
  if (num(k.avg_fps) !== null || n0(k.abnormal_exits) || n0(k.errors))
    rows.push({
      title: "Stability",
      tab: "reliability",
      text: `${num(k.avg_fps) !== null ? `Runs average ${whole(k.avg_fps)} fps.` : ""}${slow && n0(slow.avg_fps) < 45 ? ` ${text(slow.model)} is slowest at ${whole(slow.avg_fps)} fps.` : ""}${
        n0(k.sessions) ? ` ${whole(k.abnormal_exits)} sessions ended in a crash or force-quit (${pctText(100 - (share(k.abnormal_exits, k.sessions) ?? 0), 1)} crash-free).` : ""
      }${n0(k.errors) ? ` ${whole(k.errors)} errors reported.` : ""}${n0(k.wallet_corrections) ? ` The server corrected ${whole(k.wallet_corrections)} wallets.` : ""}`.trim(),
    });
  if (few && active) rows.push({ title: "Note", text: `With under ${FEW} players, changes against the previous period aren't shown; rates read as "n of m".` });
  return rows;
}

// ---------------------------------------------------------------- tabs
function Retention({ d, series }) {
  const cohorts = list(d.cohorts).filter(Boolean);
  const curve = [];
  // Day 0 is everyone by definition, so the curve starts at day 1.
  for (let k = 1; k <= 30; k++) {
    const ripe = cohorts.filter((c) => n0(c.age) > k);
    const size = ripe.reduce((a, c) => a + n0(c.size), 0);
    if (!size) break;
    curve.push((ripe.reduce((a, c) => a + n0(list(c.returns)[k]), 0) / size) * 100);
  }
  const DAYS = [1, 2, 3, 7, 14, 30];
  return (
    <>
      <div className="dash-grid">
        <LineChart
          title="Players"
          points={series.points}
          series={[
            { name: series.unit === "day" ? "Active" : "Active per day (avg)", values: series.rows.map((r) => Math.round(n0(r.active) * 10) / 10) },
            { name: "New", values: series.rows.map((r) => n0(r.new)) },
          ]}
          unit={series.unit + "s"}
          note={series.unit === "day" ? undefined : `Each point is one ${series.unit}: active is the average per day, new is the ${series.unit}'s total.`}
          empty="No days in this range."
        />
        <LineChart
          title="Retention curve"
          points={curve.map((_, i) => i + 1)}
          label={(p) => "Day " + p}
          unit="days after install"
          series={[{ name: "Still playing", values: curve }]}
          format={(v) => pctText(v)}
          note={curve.length ? `Share of new players active on each day after their first. Only days that have fully passed count. Day 1: ${pctText(curve[0])}${curve.length >= 7 ? `, day 7: ${pctText(curve[6])}` : ""}.` : "Fills in once new players have had a full day."}
          empty="No new players in this range."
        />
      </div>
      <section className="chart-card flush">
        <div className="card-head">
          <h3>Cohorts</h3>
          <small>new players by first day, and the share active again on day N</small>
        </div>
        {!cohorts.length ? (
          <Empty>No new players in this range.</Empty>
        ) : (
          <div className="table-wrap scroll">
            <table className="cohorts">
              <thead>
                <tr>
                  <th>First day</th>
                  <th className="num">Players</th>
                  {DAYS.map((k) => (
                    <th key={k} className="num">
                      Day {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts
                  .slice()
                  .reverse()
                  .map((c) => (
                    <tr key={c.day}>
                      <td>{dayLabel(c.day)}</td>
                      <td className="num">{whole(c.size)}</td>
                      {DAYS.map((k) => {
                        const ripe = n0(c.age) > k;
                        const p = ripe ? share(list(c.returns)[k], c.size) : null;
                        return (
                          <td key={k} className="num heat" style={heat(p)} title={ripe ? nOfM(list(c.returns)[k], c.size) : "Not reached yet"}>
                            {ripe ? pctText(p) : ""}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

function Engagement({ d, series }) {
  const e = obj(d.engagement);
  const seen = n0(e.players_seen);
  const hours = list(e.hours).map(n0);
  const week = list(e.weekdays).map(n0);
  return (
    <>
      <div className="dash-grid three">
        <LineChart title="Sessions" points={series.points} unit={series.unit + "s"} series={[{ name: "Sessions", values: series.rows.map((r) => n0(r.sessions)) }]} empty="No days in this range." />
        <LineChart title="Minutes played" points={series.points} unit={series.unit + "s"} series={[{ name: "Minutes", values: series.rows.map((r) => n0(r.play_min)) }]} empty="No days in this range." />
        <LineChart
          title="Average session"
          points={series.points}
          unit={series.unit + "s"}
          format={mss}
          series={[{ name: "Length", values: series.rows.map((r) => n0(r.avg_session_sec)) }]}
          note="Average length of sessions that sent an end."
          empty="No days in this range."
        />
      </div>
      <div className="dash-grid three">
        <Bars title="Session length" rows={list(e.session_length).map((r) => ({ label: r.bucket, value: n0(r.sessions) }))} empty="No finished sessions yet." />
        <Bars title="Sessions per player" rows={list(e.sessions_per_player).map((r) => ({ label: r.bucket, value: n0(r.players) }))} slot={2} empty="No sessions yet." />
        <Bars title="Time between sessions" rows={list(e.gaps).map((r) => ({ label: r.bucket, value: n0(r.count) }))} slot={3} empty="Nobody has come back for a second session yet." />
      </div>
      <div className="dash-grid three">
        <Bars title="How they play" rows={list(e.inputs).map((r) => ({ label: label(r.name), value: n0(r.players) }))} note="Players by input on their latest session (build 12+)." empty="Recorded from build 12." />
        <Bars title="Device" slot={2} rows={list(e.device_classes).map((r) => ({ label: label(r.name), value: n0(r.players) }))} empty="Recorded from build 12." />
        <Bars title="Operating system" slot={3} rows={list(e.os).map((r) => ({ label: text(r.name), value: n0(r.players) }))} empty="Recorded from build 12." />
      </div>
      <div className="dash-grid">
        <Columns title="Sessions by hour (UTC)" labels={hours.map((_, i) => String(i))} values={hours} every={3} empty="No sessions yet." />
        <Columns title="Sessions by weekday (UTC)" labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]} values={week} empty="No sessions yet." />
      </div>
      <div className="dash-grid">
        <Stats
          title="Session detail"
          rows={[
            ["Events per session", whole(e.avg_events_per_session)],
            ["Taps per session", whole(e.avg_taps_per_session)],
            ["Sessions with no end", whole(e.unended_sessions), "Started but never sent session_end: closed from the app switcher, or crashed."],
            ["Sessions that ended mid-run", whole(e.ended_in_run)],
            ["Resumes from background", whole(e.resumes)],
            ...list(e.end_reasons).map((r) => [`Ended by ${text(r.name)}`, whole(r.sessions)]),
            ["Signed in with Apple", seen ? `${nOfM(e.signed_in, seen)} players` : "—"],
            ["Supporters", seen ? `${nOfM(e.supporters, seen)} players` : "—"],
          ]}
          note="Signed-in and supporter shares use each player's latest session in the range."
        />
        <TableCard
          title="Languages and regions"
          rows={list(e.locales)}
          empty="No sessions yet."
          cols={[
            { label: "Locale", render: (r) => <span className="code">{text(r.locale)}</span> },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Share", num: true, render: (r) => pctText(share(r.players, seen)) },
          ]}
        />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Screens"
          detail="by total time"
          scroll
          rows={list(e.screens)}
          empty="No screen time recorded."
          cols={[
            { label: "Screen", render: (r) => <span className="code">{text(r.screen)}</span> },
            { label: "Views", num: true, render: (r) => whole(r.views) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Avg", num: true, render: (r) => mss(r.avg_sec) },
            { label: "Total min", num: true, render: (r) => dec(r.total_min) },
          ]}
        />
        <TableCard
          title="Buttons"
          detail="most tapped"
          scroll
          rows={list(e.taps)}
          empty="No taps recorded."
          cols={[
            { label: "Button", render: (r) => <strong>{text(r.button)}</strong> },
            { label: "Where", render: (r) => <small>{text(r.at)}</small> },
            { label: "Taps", num: true, render: (r) => whole(r.count) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
          ]}
        />
      </div>
    </>
  );
}

function Progression({ d }) {
  const p = obj(d.progression),
    fs = obj(p.first_session),
    nfs = n0(fs.new_players);
  const steps = [
    ["Opened the game", nfs],
    ["Saw the controls hint", fs.saw_hint],
    ["Finished the controls hint", fs.tutorial_done],
    ["Started a run", fs.started_run],
    ["Cleared wave 1", fs.cleared_wave_1],
    ["Cleared wave 3", fs.cleared_wave_3],
    ["Finished a run", fs.finished_run],
    ["Played 3+ runs", fs.three_runs],
    ["Came back for a 2nd session", fs.second_session],
  ].map(([l, v]) => ({ label: l, value: n0(v) }));
  const ends = list(p.run_ends);
  const endTotal = ends.reduce((a, r) => a + n0(r.runs), 0);
  return (
    <>
      <div className="dash-grid">
        <Bars
          title="First session: new players reaching each step"
          rows={nfs ? steps : []}
          share={(r) => (nfs ? pctText(share(r.value, nfs)) : "")}
          note={`Steps inside each new player's first session.${n0(fs.next_day_eligible) ? ` Came back the next day: ${nOfM(fs.next_day, fs.next_day_eligible)}.` : ""}`}
          empty="No new players in this range."
        />
        <Bars
          title="Highest level reached"
          slot={2}
          rows={list(p.levels).map((r) => ({ label: "Level " + whole(r.level), value: n0(r.players) }))}
          note="Players by the highest level seen on their events in this range."
          empty="No levels recorded."
        />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Where runs end"
          detail={endTotal ? `${whole(endTotal)} finished runs` : undefined}
          scroll
          rows={ends}
          empty="No finished runs yet."
          cols={[
            { label: "Wave", render: (r) => (n0(r.wave) >= 40 ? "40 +" : whole(r.wave)) },
            { label: "Runs", num: true, render: (r) => whole(r.runs) },
            { label: "Won", num: true, render: (r) => whole(r.won) },
            { label: "Extracted", num: true, render: (r) => whole(r.extracted) },
            { label: "Quit", num: true, render: (r) => whole(r.quit) },
            { label: "Lost", num: true, render: (r) => <span className={n0(r.lost) ? "bad-text" : undefined}>{whole(r.lost)}</span> },
            { label: "Share", num: true, render: (r) => pctText(share(r.runs, endTotal)) },
          ]}
        />
        <TableCard
          title="Wave clears"
          scroll
          rows={list(p.wave_clears)}
          empty="No waves cleared yet."
          cols={[
            { label: "Wave", render: (r) => whole(r.wave) },
            { label: "Clears", num: true, render: (r) => whole(r.clears) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Avg time", num: true, render: (r) => mss(r.avg_sec) },
            { label: "Avg HP left", num: true, render: (r) => whole(r.avg_hp) },
            { label: "Damage", num: true, render: (r) => whole(r.avg_damage) },
            { label: "Grenades", num: true, render: (r) => dec(r.avg_grenades, 2) },
            { label: "Perfect", num: true, render: (r) => pctText(num(r.perfect_pct)) },
          ]}
        />
      </div>
      <TableCard
        title="Level-ups"
        detail="how long players take to reach each level"
        rows={list(p.level_ups)}
        empty="No level-ups in this range."
        cols={[
          { label: "Level", render: (r) => whole(r.level) },
          { label: "Players", num: true, render: (r) => whole(r.players) },
          { label: "Median hours since install", num: true, render: (r) => dec(r.median_hours) },
          { label: "Median minutes played", num: true, render: (r) => dec(r.median_play_min) },
          { label: "Median runs", num: true, render: (r) => dec(r.median_runs) },
          { label: "Median wave", num: true, render: (r) => dec(r.median_wave) },
        ]}
      />
      <Campaign rows={list(p.campaign)} />
      <div className="dash-grid">
        <TableCard
          title="Unlocks"
          scroll
          rows={list(p.unlocks)}
          empty="No unlocks in this range (recorded from build 12)."
          cols={[
            { label: "Unlocked", render: (r) => <strong>{label(r.id)}</strong> },
            { label: "Kind", render: (r) => <small>{text(r.kind)}</small> },
            { label: "Via", render: (r) => <small>{text(r.via)}</small> },
            { label: "Times", num: true, render: (r) => whole(r.count) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
          ]}
        />
        <TableCard
          title="Achievements"
          scroll
          rows={list(p.achievements)}
          empty="No achievements in this range (recorded from build 12)."
          cols={[
            { label: "Achievement", render: (r) => <strong>{label(r.id)}</strong> },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Crystals paid", num: true, render: (r) => whole(r.crystals) },
          ]}
        />
      </div>
    </>
  );
}

/** Campaign nights: one row per night and arena, results side by side. */
function Campaign({ rows }) {
  const results = [...new Set(rows.map((r) => text(r.result)))].sort();
  const byKey = new Map();
  for (const r of rows) {
    const key = `${r.night}|${r.arena}`;
    const row = byKey.get(key) ?? { night: r.night, arena: r.arena, total: 0, players: 0, waves: [], counts: {} };
    row.counts[text(r.result)] = n0(r.count);
    row.total += n0(r.count);
    row.players = Math.max(row.players, n0(r.players));
    if (num(r.avg_wave) !== null) row.waves.push([n0(r.avg_wave), n0(r.count)]);
    byKey.set(key, row);
  }
  const table = [...byKey.values()].sort((a, b) => n0(a.night) - n0(b.night));
  return (
    <TableCard
      title="Campaign nights"
      detail="attempts and how they ended"
      scroll
      rows={table}
      empty="No campaign nights in this range (recorded from build 12)."
      cols={[
        { label: "Night", render: (r) => whole(r.night) },
        { label: "Arena", render: (r) => label(r.arena) },
        { label: "Attempts", num: true, render: (r) => whole(r.total) },
        { label: "Players", num: true, render: (r) => whole(r.players) },
        ...results.map((res) => ({ label: label(res), num: true, render: (r) => (r.counts[res] ? `${whole(r.counts[res])} (${pctText(share(r.counts[res], r.total))})` : "—") })),
        {
          label: "Avg wave",
          num: true,
          render: (r) => {
            const n = r.waves.reduce((a, [, c]) => a + c, 0);
            return n ? dec(r.waves.reduce((a, [w, c]) => a + w * c, 0) / n) : "—";
          },
        },
      ]}
    />
  );
}

function Gameplay({ d }) {
  const g = obj(d.gameplay);
  const named = (rows, key = "name", value = "runs") => list(rows).map((r) => ({ label: label(r[key]), value: n0(r[value]) }));
  return (
    <>
      <TableCard
        title="Arenas and modes"
        scroll
        rows={list(g.arenas)}
        empty="No finished runs yet."
        cols={[
          { label: "Arena", render: (r) => <strong>{label(r.arena)}</strong> },
          { label: "Mode", render: (r) => <small>{text(r.mode)}</small> },
          { label: "Runs", num: true, render: (r) => whole(r.runs) },
          { label: "Players", num: true, render: (r) => whole(r.players) },
          { label: "Won", num: true, render: (r) => pctText(num(r.won_pct)) },
          { label: "Extracted", num: true, render: (r) => pctText(num(r.extract_pct)) },
          { label: "Quit", num: true, render: (r) => pctText(num(r.quit_pct)) },
          { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          { label: "Best", num: true, render: (r) => whole(r.max_wave) },
          { label: "Avg min", num: true, render: (r) => dec(r.avg_min) },
          { label: "Kills", num: true, render: (r) => whole(r.avg_kills) },
          { label: "Downs", num: true, render: (r) => dec(r.avg_downs, 2) },
          { label: "Bosses", num: true, render: (r) => dec(r.avg_bosses, 2) },
          { label: "Damage taken", num: true, render: (r) => whole(r.avg_damage) },
          { label: "Revives", num: true, render: (r) => dec(r.avg_revives, 2) },
          { label: "Medkits", num: true, render: (r) => dec(r.avg_medkits, 2) },
          { label: "Grenades", num: true, render: (r) => dec(r.avg_grenades, 2) },
          { label: "Accuracy", num: true, render: (r) => pctText(num(r.accuracy)) },
          { label: "Cash", num: true, render: (r) => whole(r.avg_cash) },
          { label: "XP", num: true, render: (r) => whole(r.avg_xp) },
        ]}
      />
      <div className="dash-grid three">
        <Bars title="How runs end" rows={list(g.end_reasons).map((r) => ({ label: label(r.reason), value: n0(r.runs) }))} note="Builds before 12 don't send a reason; those runs are classed from won/extracted." empty="No finished runs yet." />
        <Bars title="Modes" slot={2} rows={named(g.modes)} empty="No runs yet." />
        <Bars title="Who goes down" slot={3} rows={list(g.downs).map((r) => ({ label: label(r.who), value: n0(r.downs) }))} empty="Nobody went down." />
      </div>
      <div className="dash-grid">
        <TableCard
          title="What kills players"
          scroll
          rows={list(g.killed_by)}
          empty="No deaths with a cause yet (recorded from build 12)."
          cols={[
            { label: "Enemy", render: (r) => <strong>{label(r.enemy)}</strong> },
            { label: "Player downs", num: true, render: (r) => whole(r.player_downs) },
            { label: "Buddy downs", num: true, render: (r) => whole(r.buddy_downs) },
            { label: "Run deaths", num: true, render: (r) => <span className={n0(r.run_deaths) ? "bad-text" : undefined}>{whole(r.run_deaths)}</span> },
          ]}
        />
        <TableCard
          title="Boss fights"
          rows={list(g.bosses)}
          empty="No boss fights yet (recorded from build 12)."
          cols={[
            { label: "Boss", render: (r) => <strong>{label(r.boss)}</strong> },
            { label: "Fights", num: true, render: (r) => whole(r.fights) },
            { label: "Beaten", num: true, render: (r) => pctText(share(r.killed, r.fights)) },
            { label: "Lost", num: true, render: (r) => whole(r.lost) },
            { label: "Other", num: true, render: (r) => whole(r.other) },
            { label: "Avg time", num: true, render: (r) => mss(r.avg_sec) },
            { label: "Damage", num: true, render: (r) => whole(r.avg_damage) },
            { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          ]}
        />
        <Bars title="Kills by enemy" slot={2} rows={list(g.enemy_kills).map((r) => ({ label: label(r.enemy), value: n0(r.kills) }))} note="From finished runs; the squad's kills." empty="Recorded from build 12." />
        <TableCard
          title="Abandoned runs"
          detail="the app closed or crashed mid-night"
          rows={list(g.abandons)}
          empty="No abandoned runs (recorded from build 12)."
          cols={[
            { label: "Why", render: (r) => <strong>{label(r.reason)}</strong> },
            { label: "Runs", num: true, render: (r) => whole(r.runs) },
            { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          ]}
        />
      </div>
      <TableCard
        title="Guns"
        detail="picks from run starts; results from finished runs"
        scroll
        rows={list(g.guns)}
        empty="No runs yet."
        cols={[
          { label: "Gun", render: (r) => <strong>{label(r.gun)}</strong> },
          { label: "Picks", num: true, render: (r) => whole(r.picks) },
          { label: "Players", num: true, render: (r) => whole(r.players) },
          { label: "As 2nd gun", num: true, render: (r) => whole(r.as_second) },
          { label: "Finished", num: true, render: (r) => whole(r.runs_ended) },
          { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          { label: "Kills", num: true, render: (r) => whole(r.avg_kills) },
          { label: "Won", num: true, render: (r) => pctText(num(r.won_pct)) },
          { label: "Extracted", num: true, render: (r) => pctText(num(r.extract_pct)) },
          { label: "Accuracy", num: true, render: (r) => pctText(num(r.accuracy)) },
          { label: "Damage taken", num: true, render: (r) => whole(r.avg_damage) },
        ]}
      />
      <div className="dash-grid three">
        <Bars title="Buddies" rows={named(g.buddies)} empty="No runs yet." />
        <Bars title="Outfits" rows={named(g.outfits)} slot={2} empty="No runs yet." />
        <Bars title="Squad size" rows={list(g.squad).map((r) => ({ label: n0(r.players) === 1 ? "Solo" : `${whole(r.players)} players`, value: n0(r.runs) }))} slot={3} empty="No runs yet." />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Power-ups"
          rows={list(g.power_ups)}
          empty="No power-ups picked."
          cols={[
            { label: "Power-up", render: (r) => <strong>{label(r.id)}</strong> },
            { label: "Picks", num: true, render: (r) => whole(r.picks) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          ]}
        />
        <TableCard
          title="Items used"
          rows={list(g.items)}
          empty="No items used."
          cols={[
            { label: "Item", render: (r) => <strong>{label(r.kind)}</strong> },
            { label: "Uses", num: true, render: (r) => whole(r.uses) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
          ]}
        />
        <TableCard
          title="Gun trials"
          detail="did the player buy it afterwards?"
          rows={list(g.trials)}
          empty="No trials."
          cols={[
            { label: "Gun", render: (r) => <strong>{label(r.gun)}</strong> },
            { label: "Trials", num: true, render: (r) => whole(r.trials) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Bought after", num: true, render: (r) => `${whole(r.bought_after)} (${pctText(share(r.bought_after, r.players))})` },
          ]}
        />
        <TableCard
          title="Guns and gear bought"
          rows={list(g.gun_buys)}
          empty="Nothing bought."
          cols={[
            { label: "Item", render: (r) => <strong>{label(r.id)}</strong> },
            { label: "Kind", render: (r) => <small>{text(r.kind)}</small> },
            { label: "Buys", num: true, render: (r) => whole(r.buys) },
            { label: "Cash", num: true, render: (r) => whole(r.cash) },
            { label: "Crystals", num: true, render: (r) => whole(r.crystals) },
          ]}
        />
        <TableCard
          title="Training"
          rows={list(g.training)}
          empty="No training."
          cols={[
            { label: "Skill", render: (r) => <strong>{label(r.id)}</strong> },
            { label: "Upgrades", num: true, render: (r) => whole(r.upgrades) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Top rank", num: true, render: (r) => whole(r.max_rank) },
            { label: "Cash spent", num: true, render: (r) => whole(r.cash) },
          ]}
        />
        <TableCard
          title="Night"
          rows={list(g.night)}
          empty="No finished runs."
          cols={[
            { label: "Night", render: (r) => (n0(r.night) < 0 ? "Free play" : whole(r.night)) },
            { label: "Runs", num: true, render: (r) => whole(r.runs) },
            { label: "Avg wave", num: true, render: (r) => dec(r.avg_wave) },
            { label: "Won", num: true, render: (r) => pctText(num(r.won_pct)) },
          ]}
        />
      </div>
    </>
  );
}

function Economy({ d, series }) {
  const e = obj(d.economy),
    w = obj(e.wallets),
    c = obj(e.corrections);
  const reasons = list(e.reasons);
  const flow = (key) => reasons.filter((r) => n0(r[key]) > 0).map((r) => ({ label: label(r.reason), value: n0(r[key]) })).sort((a, b) => b.value - a.value);
  return (
    <>
      <div className="dash-grid">
        <LineChart
          title="Cash"
          points={series.points}
          unit={series.unit + "s"}
          series={[
            { name: "Earned", values: series.rows.map((r) => n0(r.cash_in)) },
            { name: "Spent", values: series.rows.map((r) => n0(r.cash_out)) },
          ]}
          empty="No days in this range."
        />
        <LineChart
          title="Crystals"
          points={series.points}
          unit={series.unit + "s"}
          series={[
            { name: "Earned", values: series.rows.map((r) => n0(r.crystals_in)) },
            { name: "Spent", values: series.rows.map((r) => n0(r.crystals_out)) },
          ]}
          empty="No days in this range."
        />
      </div>
      <div className="dash-grid">
        <Bars title="Cash earned from" rows={flow("cash_in")} empty="No cash earned." />
        <Bars title="Cash spent on" rows={flow("cash_out")} slot={2} empty="No cash spent." />
        <Bars title="Crystals earned from" rows={flow("crystals_in")} slot={3} empty="No crystals earned." />
        <Bars title="Crystals spent on" rows={flow("crystals_out")} slot={2} empty="No crystals spent." />
      </div>
      <TableCard
        title="Server ledger by reason"
        rows={reasons}
        rowClass={(r) => (n0(r.rejected) ? "rejected" : undefined)}
        empty="No ledger entries in this range."
        cols={[
          { label: "Reason", render: (r) => <span className="code">{text(r.reason)}</span> },
          { label: "Ops", num: true, render: (r) => whole(r.ops) },
          { label: "Players", num: true, render: (r) => whole(r.players) },
          { label: "Cash in", num: true, render: (r) => whole(r.cash_in) },
          { label: "Cash out", num: true, render: (r) => whole(r.cash_out) },
          { label: "Net cash", num: true, render: (r) => whole(n0(r.cash_in) - n0(r.cash_out)) },
          { label: "Crystals in", num: true, render: (r) => whole(r.crystals_in) },
          { label: "Crystals out", num: true, render: (r) => whole(r.crystals_out) },
          { label: "Rejected", num: true, render: (r) => <span className={n0(r.rejected) ? "bad-text" : undefined}>{whole(r.rejected)}</span> },
        ]}
      />
      <div className="dash-grid">
        <Stats
          title="Wallets now"
          rows={[
            ["Players with a wallet", whole(w.players)],
            ["Cash: median / p90 / p99", `${whole(w.cash_p50)} / ${whole(w.cash_p90)} / ${whole(w.cash_p99)}`],
            ["Cash: largest / total", `${whole(w.cash_max)} / ${whole(w.cash_total)}`],
            ["Crystals: median / p90 / p99", `${whole(w.crystals_p50)} / ${whole(w.crystals_p90)} / ${whole(w.crystals_p99)}`],
            ["Crystals: largest / total", `${whole(w.crystals_max)} / ${whole(w.crystals_total)}`],
            ["Flagged wallets", whole(w.flagged)],
          ]}
          note="Balances right now for this environment's players (not limited to the range)."
        />
        <Stats
          title="Corrections and rejections"
          rows={[
            ["Wallets corrected by the server", whole(c.count)],
            ["Players corrected", whole(c.players)],
            ["Cash change from corrections", whole(c.cash_delta)],
            ["Crystal change from corrections", whole(c.crystals_delta)],
            ...list(e.rejections).map((r) => [`Rejected ${text(r.reason)}`, `${whole(r.count)}×`, text(r.note)]),
          ]}
        />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Spending by item"
          detail="server ledger, build 12+"
          scroll
          rows={list(e.sinks)}
          empty="No itemised spending yet (builds before 12 sent spends without the item)."
          cols={[
            { label: "Item", render: (r) => <strong>{label(r.item)}</strong> },
            { label: "On", render: (r) => <small>{text(r.reason)}</small> },
            { label: "Buys", num: true, render: (r) => whole(r.ops) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Cash", num: true, render: (r) => whole(r.cash) },
            { label: "Crystals", num: true, render: (r) => whole(r.crystals) },
          ]}
        />
        <TableCard
          title="Earnings outside runs"
          detail="earn events: daily, crates, events, achievements"
          scroll
          rows={list(e.earn_sources)}
          empty="No earn events yet (recorded from build 12)."
          cols={[
            { label: "Source", render: (r) => <strong>{label(r.source)}</strong> },
            { label: "Id", render: (r) => <small>{text(r.id)}</small> },
            { label: "Times", num: true, render: (r) => whole(r.count) },
            { label: "Cash", num: true, render: (r) => whole(r.cash) },
            { label: "Crystals", num: true, render: (r) => whole(r.crystals) },
          ]}
        />
      </div>
    </>
  );
}

function Money({ d, series }) {
  const k = obj(d.kpi),
    m = obj(d.money);
  const activeDays = series.rows.reduce((a, r) => a + n0(r.active) * n0(r.days), 0);
  const products = list(m.products);
  return (
    <>
      <div className="dash-grid">
        <LineChart
          title="Revenue"
          points={series.points}
          unit={series.unit + "s"}
          format={money}
          series={[
            { name: "Production", values: series.rows.map((r) => n0(r.revenue)) },
            { name: "Sandbox (test)", values: series.rows.map((r) => n0(r.sandbox)) },
          ]}
          note="App Store list prices in USD, before Apple's commission. Sandbox purchases are tests and never count as revenue."
          empty="No days in this range."
        />
        <Stats
          title="Paying players"
          rows={[
            ["Revenue", usd(k.revenue_usd)],
            ["Purchases", whole(k.purchases)],
            ["Paying players", whole(k.payers)],
            ["Paying share of active players", rate(k.payers, k.active, n0(k.active) < FEW)],
            ["Revenue per daily active player", activeDays ? usd(n0(k.revenue_usd) / activeDays) : "—"],
            ["Revenue per paying player", n0(k.payers) ? usd(n0(k.revenue_usd) / n0(k.payers)) : "—"],
            ["First-time buyers", whole(m.first_purchases)],
            ["Restored purchases", whole(m.restored)],
            ["Receipts Apple rejected", whole(m.iap_rejected)],
            ["Store visits", whole(k.store_views)],
            ["All time: revenue / paying players", `${usd(m.revenue_all_time)} / ${whole(m.payers_all_time)}`],
          ]}
        />
      </div>
      <TableCard
        title="Products"
        detail="purchase sheet opened → bought"
        scroll
        rows={products}
        empty="No purchases started in this range."
        cols={[
          { label: "Product", render: (r) => <span className="code">{text(r.product)}</span> },
          { label: "Price", num: true, render: (r) => usd(r.usd) },
          { label: "Shown", num: true, render: (r) => whole(r.shown) },
          { label: "Started", num: true, render: (r) => whole(r.started) },
          { label: "Players", num: true, render: (r) => whole(r.start_players) },
          { label: "Bought", num: true, render: (r) => whole(r.purchases) },
          { label: "Sandbox", num: true, render: (r) => whole(r.sandbox) },
          { label: "Completion", num: true, render: (r) => pctText(share(n0(r.purchases) + n0(r.sandbox), r.started)) },
          { label: "Revenue", num: true, render: (r) => usd(r.revenue) },
        ]}
      />
      <div className="dash-grid">
        <TableCard
          title="Where players buy"
          detail="offer shown → purchase sheet → bought (build 12+)"
          rows={list(m.placements)}
          empty="No placements recorded yet."
          cols={[
            { label: "Placement", render: (r) => <span className="code">{text(r.placement)}</span> },
            { label: "Shown", num: true, render: (r) => whole(r.shown) },
            { label: "Started", num: true, render: (r) => whole(r.started) },
            { label: "Bought", num: true, render: (r) => whole(r.bought) },
            { label: "Shown → bought", num: true, render: (r) => pctText(share(r.bought, r.shown), 1) },
          ]}
        />
        <TableCard
          title="Offers shown"
          scroll
          rows={list(m.offers)}
          empty="No offers shown yet (recorded from build 12)."
          cols={[
            { label: "Offer", render: (r) => <span className="code">{text(r.id)}</span> },
            { label: "Where", render: (r) => <small>{text(r.placement)}</small> },
            { label: "Shown", num: true, render: (r) => whole(r.shown) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
            { label: "Already owned", num: true, render: (r) => whole(r.owned) },
          ]}
        />
      </div>
      <div className="dash-grid three">
        <Bars title="Store visits by tab" rows={list(m.store_views).map((r) => ({ label: text(r.placement), value: n0(r.views) }))} empty="No store visits yet (recorded from build 12)." />
        <Bars title="Failed purchases by type" slot={3} rows={list(m.fail_codes).map((r) => ({ label: label(r.code), value: n0(r.count) }))} empty="No failed purchases." />
        <Bars title="Why purchases failed" rows={list(m.fail_reasons).map((r) => ({ label: text(r.reason), value: n0(r.count) }))} slot={2} empty="No failed purchases." />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Rewarded ads"
          rows={list(m.ads)}
          empty="No ads shown."
          cols={[
            { label: "Placement", render: (r) => <strong>{label(r.placement)}</strong> },
            { label: "Shown", num: true, render: (r) => whole(r.shown) },
            { label: "Filled", num: true, render: (r) => whole(r.filled) },
            { label: "Rewarded", num: true, render: (r) => whole(r.rewarded) },
            { label: "Completion", num: true, render: (r) => pctText(share(r.rewarded, r.shown)) },
            { label: "Players", num: true, render: (r) => whole(r.players) },
          ]}
        />
      </div>
    </>
  );
}

function Features({ d }) {
  const f = obj(d.features),
    soc = obj(f.social),
    up = obj(f.updates),
    e = obj(d.engagement);
  return (
    <>
      <TableCard
        title="Live events"
        detail="seen → contributed → reached the goal → claimed"
        scroll
        rows={list(f.live_events)}
        empty="No live-event activity in this range (recorded from build 12; builds 9–11 only sent claims)."
        cols={[
          { label: "Event", render: (r) => <strong>{label(r.id)}</strong> },
          { label: "Saw it", num: true, render: (r) => whole(r.viewers) },
          { label: "Views", num: true, render: (r) => whole(r.views) },
          { label: "Contributed", num: true, render: (r) => whole(r.contributors) },
          { label: "Reached goal", num: true, render: (r) => whole(r.reached_goal) },
          { label: "Claimed", num: true, render: (r) => whole(r.claimers) },
          { label: "Goal", num: true, render: (r) => whole(r.goal) },
          { label: "Saw → claimed", num: true, render: (r) => pctText(share(r.claimers, r.viewers)) },
        ]}
      />
      <div className="dash-grid">
        <Stats
          title="Co-op and friends"
          rows={[
            ["Players who used social features", whole(soc.social_players)],
            ["Co-op runs", whole(soc.coop_runs)],
            ["Players in co-op", whole(soc.coop_players)],
            ["Lobbies opened (online)", `${whole(soc.lobbies_opened)} (${whole(soc.lobbies_online)})`],
            ["Lobby joins", whole(soc.lobby_joins)],
            ["Invites sent", whole(soc.invites_sent)],
            ["Friends added", whole(soc.friends_added)],
            ["Update prompts → accepted", `${whole(up.prompts)} → ${whole(up.accepted)}`],
          ]}
          note="Recorded from build 12, except update prompts."
        />
        <TableCard
          title="Co-op disconnects"
          rows={list(f.disconnects)}
          empty="No co-op disconnects."
          cols={[
            { label: "Reason", render: (r) => <strong>{label(r.reason)}</strong> },
            { label: "As host", num: true, render: (r) => whole(r.as_host) },
            { label: "As guest", num: true, render: (r) => whole(r.as_guest) },
          ]}
        />
      </div>
      <TableCard
        title="Settings changed"
        scroll
        rows={list(e.settings)}
        empty="No settings changed in this range (recorded from build 12)."
        cols={[
          { label: "Setting", render: (r) => <strong>{label(r.key)}</strong> },
          { label: "Changed to", render: (r) => <span className="code">{text(r.value)}</span> },
          { label: "Times", num: true, render: (r) => whole(r.changes) },
          { label: "Players", num: true, render: (r) => whole(r.players) },
        ]}
      />
    </>
  );
}

function Reliability({ d, series }) {
  const r = obj(d.reliability),
    k = obj(d.kpi),
    e = obj(d.engagement);
  return (
    <>
      <div className="dash-grid">
        <LineChart
          title="Runs started vs finished"
          points={series.points}
          unit={series.unit + "s"}
          series={[
            { name: "Started", values: series.rows.map((x) => n0(x.runs)) },
            { name: "Finished", values: series.rows.map((x) => n0(x.ended)) },
          ]}
          note="From build 12, quitting from the pause menu sends an end; a remaining gap is the app being closed or crashing mid-run."
          empty="No days in this range."
        />
        <LineChart
          title="Crashes and errors"
          points={series.points}
          unit={series.unit + "s"}
          series={[
            { name: "Crash or force-quit", values: series.rows.map((x) => n0(x.abnormal)) },
            { name: "Abandoned runs", values: series.rows.map((x) => n0(x.abandoned)) },
            { name: "Errors", values: series.rows.map((x) => n0(x.errors)) },
          ]}
          note="Reported on the next launch after a session or run never ended (build 12+)."
          empty="No days in this range."
        />
      </div>
      <div className="dash-grid">
        <Bars title="Average frame rate per run" rows={list(r.fps).map((x) => ({ label: x.bucket + " fps", value: n0(x.runs) }))} slot={3} empty="No frame rates recorded." />
        <Bars title="Worst 5% frame rate per run" rows={list(r.fps_low).map((x) => ({ label: x.bucket + " fps", value: n0(x.runs) }))} slot={2} note="The slowest moments of each run (build 12+)." empty="Recorded from build 12." />
      </div>
      <div className="dash-grid">
        <Stats
          title="Health"
          rows={[
            ["Average fps", whole(k.avg_fps)],
            ["Crash-free sessions", n0(k.sessions) ? pctText(100 - (share(k.abnormal_exits, k.sessions) ?? 0), 1) : "—", "Sessions not followed by an abnormal_exit report (build 12+)."],
            ["Crashes or force-quits", whole(k.abnormal_exits)],
            ["Runs abandoned", whole(k.run_abandons)],
            ["Runs quit from the pause menu", whole(k.runs_quit)],
            ["Runs with no end", whole(Math.max(0, n0(k.runs) - n0(k.runs_ended)))],
            ["Sessions with no end", whole(e.unended_sessions)],
            ["Errors reported", whole(k.errors)],
            ["Rejected server operations", whole(k.rejected_ops)],
            ["Wallets corrected", whole(k.wallet_corrections)],
          ]}
        />
        <TableCard
          title="App versions"
          rows={list(r.versions)}
          empty="No events in this range."
          cols={[
            { label: "Version", render: (x) => <strong>{text(x.version)}{x.app_build ? ` (${x.app_build})` : ""}</strong> },
            { label: "Where", render: (x) => <small>{[ENV_NAMES[x.env] ?? x.env, x.platform].filter(Boolean).join(" · ")}</small> },
            { label: "Players", num: true, render: (x) => whole(x.players) },
            { label: "Sessions", num: true, render: (x) => whole(x.sessions) },
            { label: "Ended", num: true, render: (x) => pctText(share(x.ended, x.sessions)) },
            { label: "Crashes", num: true, render: (x) => <span className={n0(x.abnormal) ? "bad-text" : undefined}>{whole(x.abnormal)}</span> },
            { label: "Errors", num: true, render: (x) => whole(x.errors) },
            { label: "Runs", num: true, render: (x) => whole(x.runs) },
            { label: "Avg fps", num: true, render: (x) => whole(x.avg_fps) },
          ]}
        />
      </div>
      <div className="dash-grid">
        <TableCard
          title="Devices"
          scroll
          rows={list(r.models)}
          empty="No events in this range."
          cols={[
            { label: "Model", render: (x) => <span className="code">{text(x.model)}</span> },
            { label: "Players", num: true, render: (x) => whole(x.players) },
            { label: "Runs", num: true, render: (x) => whole(x.runs) },
            { label: "Avg fps", num: true, render: (x) => whole(x.avg_fps) },
            { label: "Worst 10% of runs", num: true, render: (x) => whole(x.p10_fps) },
            { label: "Avg 5% low", num: true, render: (x) => whole(x.avg_fps_p5) },
            { label: "Memory MB", num: true, render: (x) => whole(x.avg_mem_mb) },
            { label: "Crashes", num: true, render: (x) => whole(x.abnormal) },
            { label: "Slow runs", num: true, render: (x) => <span className={n0(x.slow_runs) ? "bad-text" : undefined}>{whole(x.slow_runs)}</span> },
          ]}
        />
        <TableCard
          title="Where crashes happen"
          detail="last screen before a crash or force-quit"
          rows={list(r.abnormal)}
          empty="No crashes reported (recorded from build 12)."
          cols={[
            { label: "Screen", render: (x) => <span className="code">{text(x.screen)}</span> },
            { label: "In a run", render: (x) => (x.in_run ? "Yes" : "No") },
            { label: "Times", num: true, render: (x) => whole(x.count) },
            { label: "Players", num: true, render: (x) => whole(x.players) },
            { label: "Last event", render: (x) => <small>{text(x.last_event)}</small> },
          ]}
        />
        <TableCard
          title="Errors"
          scroll
          rows={list(r.errors)}
          empty="No errors reported (recorded from build 12)."
          cols={[
            { label: "Where", render: (x) => <strong>{text(x.where)}</strong> },
            { label: "Code", render: (x) => <span className="code">{text(x.code)}</span> },
            { label: "Times", num: true, render: (x) => whole(x.count) },
            { label: "Players", num: true, render: (x) => whole(x.players) },
            { label: "Example", render: (x) => <small title={text(x.message)}>{text(x.message)}</small> },
          ]}
        />
        <TableCard
          title="Load times"
          rows={list(r.load_times)}
          empty="No load times yet (recorded from build 12)."
          cols={[
            { label: "Loading", render: (x) => <strong>{x.what === "cold" ? "App start" : x.what === "arena" ? "Arena" : label(x.what)}</strong> },
            { label: "Loads", num: true, render: (x) => whole(x.count) },
            { label: "Median", num: true, render: (x) => `${dec(n0(x.p50_ms) / 1000, 2)} s` },
            { label: "Slowest 10%", num: true, render: (x) => `${dec(n0(x.p90_ms) / 1000, 2)} s` },
            { label: "Worst", num: true, render: (x) => `${dec(n0(x.max_ms) / 1000, 2)} s` },
          ]}
        />
        <TableCard
          title="Events received"
          scroll
          rows={list(r.event_volume)}
          empty="No events in this range."
          cols={[
            { label: "Event", render: (x) => <span className="code">{text(x.name)}</span> },
            { label: "Count", num: true, render: (x) => whole(x.count) },
            { label: "Players", num: true, render: (x) => whole(x.players) },
          ]}
        />
      </div>
    </>
  );
}

// ---------------------------------------------------------------- view
export default function Insights({ tab, onAuthError }) {
  const [range, R] = useState(() => {
    try {
      return sessionStorage.getItem("outbreak-insights-range") || "30";
    } catch {
      return "30";
    }
  });
  const [env, V] = useState(() => {
    try {
      return sessionStorage.getItem("outbreak-insights-env") || "live";
    } catch {
      return "live";
    }
  });
  const [data, D] = useState(null),
    [error, E] = useState(""),
    [loading, L] = useState(true),
    [updated, U] = useState(0);
  const generation = useRef(0);
  const load = useCallback(
    async (r, v) => {
      const mine = ++generation.current;
      L(true);
      const ctl = new AbortController(),
        timer = setTimeout(() => ctl.abort(), TIMEOUT * 2);
      try {
        const d = await fetchInsights(r, v, ctl.signal);
        if (mine !== generation.current) return;
        D(d);
        U(Date.now());
        E("");
      } catch (err) {
        if (mine !== generation.current) return;
        if (err instanceof Unauthorised || err instanceof Forbidden) onAuthError(err);
        else E(err?.name === "AbortError" ? "Insights did not respond in time." : err?.message || "Insights could not be reached.");
      } finally {
        clearTimeout(timer);
        if (mine === generation.current) L(false);
      }
    },
    [onAuthError],
  );
  useEffect(() => {
    try {
      sessionStorage.setItem("outbreak-insights-range", range);
      sessionStorage.setItem("outbreak-insights-env", env);
    } catch {
      /* not needed */
    }
    void load(range, env);
    const t = setInterval(() => {
      if (!document.hidden) void load(range, env);
    }, REFRESH);
    return () => {
      clearInterval(t);
      generation.current++;
    };
  }, [range, env, load]);

  const k = obj(data?.kpi),
    prev = data?.prev ? obj(data.prev) : null;
  const few = n0(k.active) < FEW;
  const daily = list(data?.daily).filter((x) => x && x.day);
  const b = bucket(daily);
  const series = { ...b, points: b.rows.map((x) => x.day) };
  const d1 = (p) => (n0(p?.cohort_size) ? share(p.cohort_back_d1, p.cohort_size) : null);
  const perPlayer = (p) => (n0(p?.active) ? n0(p.runs) / n0(p.active) : null);
  const winRate = (p) => share(p?.runs_won, p?.runs_ended);
  const crashFree = (p) => (n0(p?.sessions) ? 100 - (share(p.abnormal_exits, p.sessions) ?? 0) : null);
  // Where the data is when the chosen environment has none in this range.
  const envCounts = obj(data?.envs);
  const elsewhere = Object.entries(envCounts).filter(([e_, n]) => e_ !== env && n0(n) > 0);
  const emptyHere = data && env !== "all" && !n0(envCounts[env]) && elsewhere.length > 0;
  const rangeName = range === "all" ? "All time" : `Last ${range} days`;
  const tiles = data
    ? [
        { title: "Active players", value: whole(k.active), now: n0(k.active), was: prev?.active, lines: [rangeName] },
        { title: "New players", value: whole(k.new), now: n0(k.new), was: prev?.new, lines: [`${whole(Math.max(0, n0(k.active) - n0(k.new)))} returning`] },
        {
          title: "Came back the next day",
          value: !n0(k.cohort_size) ? "—" : n0(k.cohort_size) < ENOUGH ? nOfM(k.cohort_back_d1, k.cohort_size) : pctText(d1(k)),
          now: d1(k),
          was: d1(prev),
          points: true,
          lines: [!n0(k.cohort_size) ? "Too early to tell" : n0(k.cohort_size) < ENOUGH ? "New players, early data" : `${nOfM(k.cohort_back_d1, k.cohort_size)} new players`],
        },
        { title: "Average session", value: mss(k.avg_session_sec), now: num(k.avg_session_sec), was: num(prev?.avg_session_sec), lines: [`${whole(k.sessions)} sessions`] },
        {
          title: "Runs won",
          value: n0(k.runs_ended) ? (few ? nOfM(k.runs_won, k.runs_ended) : pctText(winRate(k))) : "—",
          now: winRate(k),
          was: winRate(prev),
          points: true,
          lines: [`${perPlayer(k) === null ? "—" : dec(perPlayer(k), 1)} runs per player · average wave ${dec(k.avg_wave)}`],
        },
        {
          title: "Revenue",
          value: usd(k.revenue_usd),
          now: n0(k.revenue_usd),
          was: num(prev?.revenue_usd),
          lines: [n0(k.sandbox_usd) ? `+ ${usd(k.sandbox_usd)} Sandbox (not counted)` : `${whole(k.purchases)} purchases`],
        },
        { title: "Paying players", value: n0(k.active) ? rate(k.payers, k.active, few) : "—", now: share(k.payers, k.active), was: share(prev?.payers, prev?.active), points: true, lines: [`${whole(k.payers)} paid`] },
        {
          title: "Crash-free sessions",
          value: n0(k.sessions) ? pctText(crashFree(k), 1) : "—",
          now: crashFree(k),
          was: crashFree(prev),
          points: true,
          lines: [`${whole(k.abnormal_exits)} crashes or force-quits`],
          info: "Sessions not followed by an abnormal_exit report on the next launch. Builds before 12 don't report, so older data reads as crash-free.",
        },
      ]
    : [];
  const glance = data ? digest(data, few) : [];
  const Tab = { retention: Retention, engagement: Engagement, progression: Progression, gameplay: Gameplay, economy: Economy, money: Money, features: Features, reliability: Reliability }[tab] ?? Retention;
  const r_ = obj(data?.range);

  return (
    <>
      <header className="heading">
        <div>
          <h1>Insights</h1>
          <p>
            How players play, come back, progress and spend · {ENV_NAMES[env]}
            {r_.from ? ` · ${dayLabel(r_.from)} – ${dayLabel(r_.to)} UTC` : ""}
          </p>
        </div>
        <div className="topbar-actions insights-tools">
          <label className="range">
            <span>Players</span>
            <select value={env} onChange={(e) => V(e.target.value)}>
              {ENVS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="range">
            <span>Range</span>
            <select value={range} onChange={(e) => R(e.target.value)}>
              {RANGES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <span className={"live-status " + (error ? "offline" : updated ? "live" : "")} role="status" aria-live="off">
            <i aria-hidden="true" />
            <span>{loading && !updated ? "Loading" : updated ? <>Updated <Ago at={updated} /></> : "—"}</span>
          </span>
          <button className="button secondary" onClick={() => void load(range, env)} disabled={loading}>
            {loading ? <I.Loader className="spin" size={14} /> : null}
            Refresh
          </button>
        </div>
      </header>
      {error && (
        <div className="error" role="alert">
          <I.Alert size={18} />
          <span>
            {error}
            {data ? " Showing the last data received." : ""}
          </span>
        </div>
      )}
      {!data ? (
        !error && (
          <div className="loading" role="status">
            <I.Loader className="spin" size={22} /> Loading insights
          </div>
        )
      ) : (
        <>
          {emptyHere && (
            <div className="notice" role="status">
              <I.Alert size={18} />
              <span>
                No {ENV_NAMES[env]} players in this range yet. The data so far is{" "}
                {elsewhere.map(([e_, n], i) => (
                  <span key={e_}>
                    {i ? (i === elsewhere.length - 1 ? " and " : ", ") : ""}
                    <button type="button" className="text-button" onClick={() => V(e_)}>
                      {ENV_NAMES[e_] ?? e_}
                    </button>{" "}
                    ({whole(n)} events)
                  </span>
                ))}
                . TestFlight includes builds 11 and earlier, which didn't record their environment.
              </span>
            </div>
          )}
          <div className="kpi-row insights-kpis">
            {tiles.map((t) => (
              <Tile key={t.title} {...t} few={few} />
            ))}
          </div>
          <section className="glance" aria-label="In plain English">
            {glance.map((g) => (
              <div className="glance-row" key={g.title}>
                <strong>{g.title}</strong>
                <span>{g.text}</span>
                {g.tab && g.tab !== tab && (
                  <a className="glance-go" href={"#insights/" + g.tab}>
                    {INSIGHT_TABS.find((t) => t.id === g.tab)?.label} →
                  </a>
                )}
              </div>
            ))}
          </section>
          <nav className="subtabs" aria-label="Insights">
            <div role="tablist">
              {INSIGHT_TABS.map((t) => (
                <a key={t.id} role="tab" href={"#insights/" + t.id} aria-selected={t.id === tab}>
                  {t.label}
                </a>
              ))}
            </div>
          </nav>
          <div className="insights-tab">
            <Tab d={data} series={series} />
          </div>
          <p className="muted insights-foot">
            Players are app installations, not guaranteed unique people. Days are UTC. Findings need at least {ENOUGH} observations; with under {FEW} active players, changes against the previous period are hidden.
          </p>
        </>
      )}
    </>
  );
}
