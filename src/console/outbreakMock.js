// Development-only sample data for the Outbreak console (`npm run dev`, then /console/outbreak/?mock).
// Never imported by production builds. Each call adds a few new feed events so the live highlight shows.
let feed = [];
let tick = 0;
const names = ["run_start", "run_end", "wave_reached", "tap", "screen_view", "purchase_start", "ad_watched", "gun_equipped"];
const devices = ["a1b2c3d4e5f6", "9f8e7d6c5b4a", "0c0ffee12345", "deadbeef0001", "<script>x</script>"];

function event(at) {
  const name = names[Math.floor(Math.random() * names.length)];
  return {
    at: new Date(at).toISOString(),
    name,
    props: name === "wave_reached" ? { wave: 1 + Math.floor(Math.random() * 12), arena: "Harbor", mode: "campaign" } : name === "tap" ? { button: "play", at: "home" } : { note: "<b>not html</b>", long: "x".repeat(90) },
    device: devices[Math.floor(Math.random() * devices.length)],
    level: 1 + Math.floor(Math.random() * 20),
    platform: "iOS",
    version: "1.0.0 (42)",
  };
}

export function mockConsole(empty = false) {
  const now = Date.now();
  if (empty)
    return {
      now: new Date(now).toISOString(),
      kpi: Object.fromEntries(
        ["online_now", "players_today", "players_7d", "installs_total", "new_today", "sessions_today", "avg_session_sec", "runs_today", "online_accounts", "signed_in_accounts", "purchases_today", "revenue_today", "revenue_total", "flagged_players", "crystals_held", "cash_held"].map((k) => [k, 0]),
      ),
      days: [],
      funnel: { opened: 0, started_run: 0, finished_run: 0, wave_5: 0, opened_bank: 0, tried_gun: 0, started_purchase: 0, purchased: 0, watched_ad: 0 },
      taps: [],
      screens: [],
      arenas: [],
      guns: [],
      downs: [],
      levels: [],
      economy: [],
      purchases: [],
      flagged: [],
      richest: [],
      feed: [],
    };
  tick++;
  if (!feed.length) for (let i = 0; i < 40; i++) feed.push(event(now - i * 47_000));
  const fresh = tick > 1 ? 1 + Math.floor(Math.random() * 3) : 0;
  for (let i = 0; i < fresh; i++) feed.unshift(event(now - i * 300));
  feed = feed.slice(0, 80);
  const day = 86_400_000;
  return {
    now: new Date(now).toISOString(),
    kpi: {
      online_now: 3 + (tick % 4),
      players_today: 41 + tick,
      players_7d: 212,
      installs_total: 388,
      new_today: 12,
      sessions_today: 96 + tick,
      avg_session_sec: 431,
      runs_today: 154 + tick * 2,
      online_accounts: 2,
      signed_in_accounts: 61,
      purchases_today: 3,
      revenue_today: 8.97,
      revenue_total: 312.4,
      flagged_players: 2,
      crystals_held: 18450,
      cash_held: 1204330,
    },
    days: Array.from({ length: 14 }, (_, i) => {
      const d = new Date(now - (13 - i) * day).toISOString().slice(0, 10);
      return { day: d, players: 20 + i * 3 + (i % 3) * 4, new: 4 + (i % 5), runs: 60 + i * 7, revenue: i % 4 ? +(i * 1.99).toFixed(2) : 0 };
    }),
    funnel: { opened: 388, started_run: 351, finished_run: 290, wave_5: 201, opened_bank: 140, tried_gun: 122, started_purchase: 31, purchased: 17, watched_ad: 96 },
    taps: Array.from({ length: 12 }, (_, i) => ({ button: ["play", "bank", "gunsmith", "co-op", "settings", "outfits"][i % 6], at: ["home", "lobby", "shop"][i % 3], count: 900 - i * 61, players: 200 - i * 12 })),
    screens: [
      { screen: "home", views: 1200, avg_sec: 22, total_min: 440 },
      { screen: "run", views: 980, avg_sec: 412, total_min: 6729.3 },
      { screen: "bank", views: 211, avg_sec: 35, total_min: 123 },
    ],
    arenas: [
      { arena: "Harbor", mode: "campaign", runs: 420, avg_wave: 7.4, avg_min: 9.2, won_pct: 31.5, extract_pct: 22 },
      { arena: "Downtown", mode: "free", runs: 180, avg_wave: 9.1, avg_min: 12.8, won_pct: 0, extract_pct: 40.2 },
      { arena: "Rail yard", mode: "coop", runs: 64, avg_wave: 11.3, avg_min: 15.1, won_pct: 44, extract_pct: 51 },
    ],
    guns: [
      { gun: "Twin pistols", runs: 300, avg_wave: 6.2, avg_kills: 88 },
      { gun: "Pump shotgun", runs: 140, avg_wave: 8.9, avg_kills: 131.5 },
    ],
    downs: [3, 1, 5, 2, 4, 7, 6].map((w) => ({ wave: w, count: 100 / w })),
    levels: [1, 2, 3, 5, 8, 12].map((l) => ({ level: l, players: 120 / l })),
    economy: [
      { reason: "run_reward", ops: 1500, cash_in: 450000, cash_out: 0, crystals_in: 300, crystals_out: 0, rejected: 0 },
      { reason: "gun_upgrade", ops: 300, cash_in: 0, cash_out: 210000, crystals_in: 0, crystals_out: 120, rejected: 4 },
      { reason: "iap", ops: 17, cash_in: 0, cash_out: 0, crystals_in: 2500, crystals_out: 0, rejected: 0 },
    ],
    purchases: [
      { at: new Date(now - 120_000).toISOString(), player: "a1b2c3d4-e5f6-7890", code: "ZK4P", product: "crystals_500", env: "Production", usd: 4.99 },
      { at: new Date(now - 3_600_000).toISOString(), player: "9f8e7d6c-5b4a", code: "MX2Q", product: "starter_pack", env: "Sandbox", usd: 1.99 },
    ],
    flagged: [
      {
        player: "deadbeef-0001",
        code: "H4CK",
        level: 44,
        flags: 3,
        notes: ["Cash jumped by 2,000,000 in one sync without a ledger entry", "Wave 30 reached in 41 seconds", "<img src=x onerror=alert(1)> stays text"],
        cash: 9_999_999,
        crystals: 50_000,
        seen: new Date(now - 600_000).toISOString(),
      },
    ],
    richest: [{ player: "deadbeef-0001", code: "H4CK", level: 44, cash: 9_999_999, crystals: 50_000, flags: 3 }],
    feed: feed.slice(),
  };
}

// ---------------------------------------------------------------- Insights (tto_console_insights shape)
// `mode`: "" a busy game, "sparse" a handful of players, "empty" nobody yet. Seeded so reloads match.
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
export function mockInsights(days = "30", mode = "") {
  const rnd = seeded(days === "all" ? 999 : Number(days) * 7 + (mode === "sparse" ? 1 : 0));
  const scale = mode === "empty" ? 0 : mode === "sparse" ? 0.04 : 1;
  const span = days === "all" ? 160 : Number(days);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const day = (i) => new Date(today.getTime() - (span - 1 - i) * 86400000).toISOString().slice(0, 10);
  const r = (a, b) => Math.round(a + rnd() * (b - a));
  const s = (v) => Math.round(v * scale);
  const daily = Array.from({ length: span }, (_, i) => {
    const grow = 0.6 + (i / span) * 0.8;
    const active = s(r(420, 560) * grow),
      sessions = Math.round(active * (2.1 + rnd() * 0.6)),
      runs = Math.round(sessions * 1.7),
      ended = Math.round(runs * 0.86);
    const won = Math.round(ended * 0.18),
      extracted = Math.round(ended * 0.41);
    return {
      day: day(i), active, new: s(r(60, 140) * grow), sessions, avg_session_sec: active ? r(380, 720) : null, play_min: Math.round(sessions * 9.2),
      runs, ended, won, extracted, revenue: s(r(0, 9) * 9.99) * (rnd() > 0.2 ? 1 : 0), sandbox: scale && rnd() > 0.85 ? 9.99 : 0,
      cash_in: s(r(900000, 1400000)), cash_out: s(r(800000, 1300000)), crystals_in: s(r(9000, 15000)), crystals_out: s(r(7000, 14000)), rejected: s(r(0, 6)),
    };
  });
  const sum = (k, rows = daily) => rows.reduce((a, d) => a + (d[k] || 0), 0);
  const period = (rows) => {
    const active = Math.round(sum("active", rows) * 0.42),
      ended = sum("ended", rows);
    return {
      active, new: sum("new", rows), sessions: sum("sessions", rows), sessions_ended: Math.round(sum("sessions", rows) * 0.93), avg_session_sec: active ? 512 : null,
      play_min: sum("play_min", rows), runs: sum("runs", rows), runs_ended: ended, runs_won: sum("won", rows), runs_extracted: sum("extracted", rows),
      avg_wave: ended ? 7.4 : null, avg_fps: ended ? 57 : null, level_ups: Math.round(active * 0.8), cohort_size: Math.max(0, sum("new", rows) - (rows.at(-1)?.new || 0)),
      cohort_back_d1: Math.round(Math.max(0, sum("new", rows) - (rows.at(-1)?.new || 0)) * 0.37), revenue_usd: Math.round(sum("revenue", rows) * 100) / 100,
      sandbox_usd: Math.round(sum("sandbox", rows) * 100) / 100, purchases: Math.round(sum("revenue", rows) / 9.99), sandbox_purchases: Math.round(sum("sandbox", rows) / 9.99),
      payers: Math.round(sum("revenue", rows) / 9.99 / 1.6), buy_starts: Math.round(sum("revenue", rows) / 9.99 * 2.4), buy_fails: Math.round(sum("revenue", rows) / 9.99 * 1.1),
      ads_rewarded: Math.round(active * 1.3), rejected_ops: sum("rejected", rows), wallet_corrections: Math.round(active * 0.01),
    };
  };
  const half = Math.floor(span / 2);
  const kpi = period(daily),
    prev = days === "all" ? null : period(daily.slice(0, half).map((d) => ({ ...d, active: Math.round(d.active * 0.85) })));
  const curve = [1, 0.37, 0.28, 0.23, 0.2, 0.18, 0.16, 0.15];
  const cohorts = daily.map((d, i) => {
    const age = span - 1 - i;
    return { day: d.day, size: d.new, age, returns: Array.from({ length: 31 }, (_, k) => (k > age ? 0 : Math.round(d.new * (curve[k] ?? Math.max(0.05, 0.15 - k * 0.003)) * (0.9 + rnd() * 0.2)))) };
  });
  const list = (names, f) => names.map((n, i) => f(n, i)).filter(() => scale > 0);
  return {
    now: new Date().toISOString(),
    range: { days: days === "all" ? 0 : Number(days), from: daily[0].day, to: daily.at(-1).day, prev_from: days === "all" ? null : day(-span) },
    kpi, prev, daily, cohorts: scale ? cohorts : [],
    engagement: {
      session_length: list(["Under 1 min", "1–3 min", "3–5 min", "5–10 min", "10–20 min", "20–40 min", "40 min +"], (b, i) => ({ bucket: b, sessions: s([900, 2100, 2600, 4100, 2900, 1200, 300][i]) })),
      sessions_per_player: list(["1", "2", "3–5", "6–10", "11–25", "26 +"], (b, i) => ({ bucket: b, players: s([2100, 900, 1300, 700, 420, 90][i]) })),
      gaps: list(["Under 1 hour", "1–6 hours", "6–24 hours", "1–3 days", "3–7 days", "7 days +"], (b, i) => ({ bucket: b, count: s([3100, 2800, 5200, 2100, 700, 300][i]) })),
      hours: Array.from({ length: 24 }, (_, h) => s(200 + 600 * Math.max(0, Math.sin(((h - 9) / 24) * Math.PI * 2)) + r(0, 80))),
      weekdays: [1, 2, 3, 4, 5, 6, 7].map((w) => s(1800 + (w >= 6 ? 900 : 0) + r(0, 300))),
      unended_sessions: s(820), resumes: s(3400), avg_events_per_session: scale ? 214 : null, avg_taps_per_session: scale ? 38 : null,
      signed_in: s(610), supporters: s(140), players_seen: s(5200),
      locales: list(["en_US", "en_GB", "de_DE", "fr_FR", "ja_JP", "pt_BR", "es_MX"], (l, i) => ({ locale: l, players: s([2400, 700, 520, 410, 380, 300, 210][i]) })),
      screens: list(["run", "hub/deploy", "armory", "armory/bank", "squad", "records", "settings"], (n, i) => ({ screen: n, views: s([9000, 8000, 3000, 1200, 900, 400, 300][i]), players: s([5000, 5100, 3000, 1500, 1100, 500, 600][i]), avg_sec: [210, 14, 42, 18, 25, 11, 9][i], total_min: s([31000, 1800, 2100, 360, 370, 70, 45][i]) })),
      taps: list(["DEPLOY  >", "NEXT WAVE  >", "EXTRACT", "ARMORY", "SHOP", "BUY   $9.99", "<b>CLOSE</b>"], (n, i) => ({ button: n, at: ["hub", "run", "run", "hub", "hub", "armory/bank", "armory"][i], count: s([14000, 9000, 4000, 3000, 2600, 400, 2000][i]), players: s([5000, 4000, 2600, 2500, 2100, 300, 1800][i]) })),
    },
    progression: {
      levels: list(Array.from({ length: 15 }, (_, i) => i + 1), (l) => ({ level: l, players: s(Math.round(1400 * Math.exp(-l / 4)) + 20) })),
      level_ups: list(Array.from({ length: 12 }, (_, i) => i + 2), (l) => ({ level: l, players: s(Math.round(3000 * Math.exp(-l / 4))), median_hours: Math.round(l * l * 0.6 * 10) / 10, median_wave: 3 + l })),
      first_session: { new_players: s(2400), started_run: s(2210), cleared_wave_1: s(2050), cleared_wave_3: s(1500), finished_run: s(1390), three_runs: s(880), second_session: s(1300), next_day_eligible: s(2300), next_day: s(850) },
      wave_clears: list(Array.from({ length: 20 }, (_, i) => i + 1), (w) => ({ wave: w, clears: s(Math.round(9000 * Math.exp(-w / 6))), players: s(Math.round(4000 * Math.exp(-w / 7))), avg_sec: 20 + w * 3, avg_hp: Math.max(15, 95 - w * 4), perfect_pct: Math.max(2, 60 - w * 3) })),
      run_ends: list(Array.from({ length: 22 }, (_, i) => i + 1), (w) => ({ wave: w, runs: s(Math.round(1600 * Math.exp(-w / 5)) + 10), won: w === 10 || w === 20 ? s(300) : 0, extracted: s(Math.round(500 * Math.exp(-w / 5))), lost: s(Math.round(1000 * Math.exp(-w / 5))) })),
    },
    gameplay: {
      arenas: list([["harborside", "campaign"], ["harborside", "free"], ["house", "free"], ["rooftops", "campaign"], ["mall", "night"]], ([a, m], i) => ({ arena: a, mode: m, runs: s([5200, 2100, 1600, 900, 400][i]), players: s([3000, 1500, 1200, 700, 300][i]), won_pct: [22, 0, 0, 9, 31][i], extract_pct: [40, 61, 70, 38, 20][i], avg_wave: [8.1, 6.2, 4.9, 9.7, 12.3][i], max_wave: [31, 24, 18, 27, 40][i], avg_min: [6.2, 4.1, 3.0, 7.7, 9.9][i], avg_kills: [140, 90, 60, 170, 260][i], avg_downs: [0.6, 0.4, 0.2, 0.9, 1.4][i], avg_bosses: [0.9, 0.4, 0.1, 1.2, 2.1][i], avg_cash: [520, 300, 190, 610, 900][i], avg_xp: [180, 120, 80, 220, 330][i] })),
      guns: list(["vipers", "hornets", "breachers", "arc_lances", "wormholes", "partypoppers", "tickers"], (g, i) => ({ gun: g, picks: s([4000, 2600, 2100, 1600, 900, 600, 300][i]), players: s([3200, 1900, 1500, 1100, 600, 400, 250][i]), as_second: s([200, 900, 700, 500, 300, 100, 80][i]), runs_ended: s([3400, 2200, 1800, 1400, 800, 500, 260][i]), avg_wave: [5.1, 7.4, 7.9, 9.2, 10.4, 6.6, 8.0][i], avg_kills: [70, 120, 130, 160, 210, 90, 140][i], won_pct: [6, 14, 17, 22, 29, 11, 15][i], extract_pct: [35, 41, 40, 43, 39, 44, 40][i] })),
      buddies: list(["mags", "doc", "none"], (n, i) => ({ name: n, runs: s([6000, 3200, 900][i]), players: s([3500, 2000, 700][i]) })),
      outfits: list(["dockworker", "firefighter", "mechanic", "paramedic"], (n, i) => ({ name: n, runs: s([5000, 2500, 1600, 1100][i]), players: s([3200, 1600, 1000, 800][i]) })),
      squad: list([1, 2, 3, 4], (n, i) => ({ players: n, runs: s([8400, 1200, 300, 120][i]) })),
      night: list([-1, 1, 2, 3, 4], (n, i) => ({ night: n, runs: s([3700, 2600, 1600, 900, 400][i]), avg_wave: [5.0, 6.2, 8.1, 9.9, 12.0][i], won_pct: [0, 34, 22, 15, 9][i] })),
      power_ups: list(["overcharge", "ricochet", "vampire", "frost", "chain"], (n, i) => ({ id: n, picks: s([2400, 2000, 1500, 900, 600][i]), players: s([1800, 1500, 1200, 700, 500][i]), avg_wave: [4.1, 5.0, 6.3, 7.7, 8.0][i] })),
      items: list(["medkit", "grenade", "turret"], (n, i) => ({ kind: n, uses: s([5000, 4200, 900][i]), players: s([2800, 2600, 600][i]), avg_wave: [6.2, 5.1, 9.0][i] })),
      trials: list(["tickers", "wormholes", "arc_lances"], (n, i) => ({ gun: n, trials: s([900, 700, 500][i]), players: s([800, 650, 450][i]), bought_after: s([140, 210, 90][i]) })),
      gun_buys: list(["hornets", "breachers", "arc_lances", "wormholes", "partypoppers"], (n, i) => ({ id: n, buys: s([1500, 1200, 800, 300, 200][i]), cash: s([1500, 1200, 800, 0, 0][i]) * 1200, crystals: s([0, 0, 0, 300, 200][i]) * 500 })),
      training: list(["vitality", "reload", "speed", "aim"], (n, i) => ({ id: n, upgrades: s([2400, 1800, 1500, 900][i]), players: s([1600, 1200, 1100, 700][i]), max_rank: [12, 10, 9, 7][i], cash: s([2400, 1800, 1500, 900][i]) * 800 })),
    },
    economy: {
      reasons: list(["pickup", "level", "ach", "iap", "train", "spend", "adjust"], (n, i) => ({ reason: n, ops: s([90000, 4000, 1200, 120, 7000, 3100, 3][i]), players: s([5000, 3000, 900, 70, 1600, 1400, 2][i]), cash_in: s([21000000, 1200000, 0, 3000000, 0, 0, 450][i]), cash_out: s([0, 0, 0, 0, 5600000, 9000000, 0][i]), crystals_in: s([90000, 4000, 2400, 0, 0, 0, 13][i]), crystals_out: s([0, 0, 0, 0, 0, 85000, 0][i]), rejected: s([60, 0, 0, 0, 2, 4, 0][i]) })),
      rejections: list([["pickup", "pickup over limit (cash #/#, crystals #/#)"], ["spend", "insufficient crystals"]], ([reason, note], i) => ({ reason, note, count: s([60, 4][i]) })),
      wallets: { players: s(5200), cash_p50: s(4200), cash_p90: s(38000), cash_p99: s(410000), cash_max: s(2400000), cash_total: s(61000000), crystals_p50: s(40), crystals_p90: s(420), crystals_p99: s(3100), crystals_max: s(22000), crystals_total: s(900000), flagged: s(7) },
      corrections: { count: s(48), players: s(40), cash_delta: s(-3100), crystals_delta: s(-60) },
    },
    money: {
      products: list([["tto.cash.mega", 99.99], ["tto.bundle.domino", 9.99], ["tto.crystals.small", 1.99], ["tto.supporter", 4.99]], ([p, usd], i) => ({ product: p, usd, started: s([90, 900, 1300, 600][i]), start_players: s([70, 700, 1000, 520][i]), purchases: s([6, 210, 420, 230][i]), sandbox: [1, 2, 0, 1][i], revenue: s([6, 210, 420, 230][i]) * usd })),
      fail_reasons: list(["Purchase cancelled.", "Network error", "Not allowed"], (n, i) => ({ reason: n, count: s([1100, 120, 30][i]) })),
      restored: s(80),
      ads: list(["crate", "revive", "double_cash"], (n, i) => ({ placement: n, shown: s([4000, 2600, 1800][i]), rewarded: s([3600, 2300, 1500][i]), players: s([2100, 1500, 1100][i]) })),
      payers_all_time: s(900), revenue_all_time: s(14000),
    },
    reliability: {
      versions: list([["0.3.0", "iOS"], ["0.2.9", "iOS"], ["0.3.0", "iPadOS"]], ([v, p], i) => ({ version: v, platform: p, players: s([4200, 600, 400][i]), sessions: s([16000, 1900, 1200][i]), ended: s([15000, 1700, 1100][i]), runs: s([24000, 2600, 1800][i]), avg_fps: [58, 52, 60][i], last_seen: new Date().toISOString() })),
      models: list(["iPhone19,4", "iPhone16,2", "iPhone14,7", "iPad14,1", "iPhone12,8"], (m, i) => ({ model: m, players: s([1900, 1500, 900, 400, 300][i]), runs: s([9000, 7000, 4000, 1800, 1200][i]), avg_fps: [88, 60, 52, 60, 31][i], p10_fps: [70, 52, 40, 54, 22][i], slow_runs: s([0, 20, 160, 4, 500][i]) })),
      fps: list(["Under 20", "20–29", "30–44", "45–59", "60–89", "90 +"], (b, i) => ({ bucket: b, runs: s([120, 600, 1900, 8000, 9000, 4000][i]) })),
      event_volume: list(["wave_clear", "tap", "screen_time", "run_start", "run_end", "session_start", "session_end"], (n, i) => ({ name: n, count: s([90000, 40000, 30000, 26000, 22000, 17000, 16000][i]), players: s(5000) })),
    },
  };
}
