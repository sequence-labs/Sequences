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
