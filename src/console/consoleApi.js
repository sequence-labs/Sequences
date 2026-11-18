// Signed-in reads for the Outbreak console. Both feeds take the owner's Firebase ID token
// (`Authorization: Bearer` + `x-auth-kind: firebase`) and answer 401 (no or expired sign-in) or
// 403 (another Google account). Requests go only to these two URLs.
import { idToken } from "./outbreakAuth.js";

const BASE = "https://zmllsgdciwwbflsottbg.supabase.co/functions/v1/";
/** The live feed, polled every 5 seconds. */
const LIVE_API = BASE + "tto-console";
/** Deep analytics over a date range (Insights). */
const INSIGHTS_API = BASE + "tto-console-insights";
export const TIMEOUT = 15_000;
// Where the retired console token used to be kept; cleared on every load.
const LEGACY_TOKEN_KEY = "outbreak-console-token";

/** 401: no session, or it expired and could not be renewed. */
export class Unauthorised extends Error {}
/** 403: signed in, but not with the owner's account. */
export class Forbidden extends Error {}

async function fetchLive(url, token, signal) {
  const r = await fetch(url, {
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
// unreleased game, `?mock=sparse` a handful of players, `?mock=forbidden` the wrong-account screen,
// `?mock=expired` the 401 path). `import.meta.env.DEV` is false in production builds, so the
// minifier drops these branches and the mock module is never bundled.
export const MOCK = import.meta.env.DEV && new URLSearchParams(location.search).has("mock");
const MOCK_MODE = MOCK ? new URLSearchParams(location.search).get("mock") : "";

async function signedGet(url, signal, mock) {
  if (MOCK) {
    const m = await import("./outbreakMock.js");
    await new Promise((r) => setTimeout(r, 250));
    if (MOCK_MODE === "forbidden") throw new Forbidden("This account does not have access to the Outbreak console.");
    if (MOCK_MODE === "expired") throw new Unauthorised("Your session expired. Sign in again.");
    return mock(m, MOCK_MODE);
  }
  try {
    return await fetchLive(url, await idToken(), signal);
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
  return fetchLive(url, fresh, signal);
}

export const fetchConsole = (signal) => signedGet(LIVE_API, signal, (m, mode) => m.mockConsole(mode === "empty"));

/** `days`: "7", "30", "90" or "all"; `env`: "live", "testflight", "debug" or "all". */
export const fetchInsights = (days, env, signal) =>
  signedGet(`${INSIGHTS_API}?days=${encodeURIComponent(days)}&env=${encodeURIComponent(env)}`, signal, (m, mode) => m.mockInsights(days, mode, env));

export function clearLegacyToken() {
  for (const store of [() => localStorage, () => sessionStorage]) {
    try {
      store().removeItem(LEGACY_TOKEN_KEY);
    } catch {
      /* Storage blocked: nothing was saved there either. */
    }
  }
}
