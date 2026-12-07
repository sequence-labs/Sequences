import { useEffect, useRef, useState } from "react";
import sandalphonIcon from "./assets/apps/sandalphon.png";
import { CompanyFooter, CompanyHeader } from "./Company.jsx";
import "./company.css";
import "./sandalphon.css";
import { typists } from "./sandalphonTypists.js";

const repo = "https://github.com/IftatBhuiyan/sandalphon";
const releases = `${repo}/releases/latest`;
const latestApi =
  "https://api.github.com/repos/IftatBhuiyan/sandalphon/releases/latest";

const handles = [
  ["Slipped fingers", "jumsp over teh fence", "jumps over the fence"],
  ["Spelling", "definately tommorow", "definitely tomorrow"],
  ["Apostrophes and capitals", "i dont know. its fine", "I don't know. It's fine"],
  ["Names and places", "london last wendesday", "London last Wednesday"],
  ["Small grammar slips", "this is an test of a apple", "This is a test of an apple"],
  ["Real words in the wrong place", "put it over their by the door", "put it over there by the door"],
  ["Long words typed fast", "new tehnolpogy from the gvpoernment", "New technology from the government"],
  ["Words it should leave alone", "the api is async", "The API is async"],
];

const numbers = [
  ["79%", "of the mistakes real people leave in their typing that are not words are fixed (72% in the last version), and 18% of the ones that are real words (7% before)."],
  ["70%", "of real human misspellings are fixed with no surrounding context, and the right word is offered 90% of the time."],
  ["1 in 900", "words typed is changed wrongly, a third fewer than in the last version."],
  ["0.05 ms", "of work per key press, so typing never waits for it."],
];

function useLatestRelease() {
  const [release, setRelease] = useState(null);
  useEffect(() => {
    let live = true;
    fetch(latestApi, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!live || !data) return;
        const dmg = (data.assets || []).find((a) => a.name.endsWith(".dmg"));
        if (!dmg) return;
        setRelease({
          version: String(data.tag_name || "").replace(/^v/, ""),
          url: dmg.browser_download_url,
          size: Math.round(dmg.size / 1048576),
        });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return release;
}

function useStars() {
  const [stars, setStars] = useState(null);
  useEffect(() => {
    let live = true;
    fetch("https://api.github.com/repos/IftatBhuiyan/sandalphon")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (live && data && Number.isFinite(data.stargazers_count)) {
          setStars(data.stargazers_count);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return stars;
}

const finalWords = (passage) => {
  const words = passage.map(([, to]) => to);
  for (const [, , extra] of passage) for (const [i, to] of extra?.back ?? []) words[i] = to;
  return words;
};

function TypingSheet() {
  const reduced = useRef(
    typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  ).current;
  const [who, setWho] = useState(typists[0].id);
  const typist = typists.find((t) => t.id === who);
  const [playing, setPlaying] = useState(!reduced);
  const still = (passage) => ({
    passage,
    words: finalWords(typist.passages[passage]).map((text) => ({ text })),
    partial: "",
    keys: typist.passages[passage].map(([t]) => t).join(" "),
  });
  const [view, setView] = useState(() => (reduced ? still(0) : { passage: 0, words: [], partial: "", keys: "" }));
  const cursor = useRef({ passage: 0, word: 0, char: 0 });

  const choose = (id) => {
    if (id === who) return;
    cursor.current = { passage: 0, word: 0, char: 0 };
    setWho(id);
    const t = typists.find((x) => x.id === id);
    setView(
      reduced
        ? { passage: 0, words: finalWords(t.passages[0]).map((text) => ({ text })), partial: "", keys: t.passages[0].map(([w]) => w).join(" ") }
        : { passage: 0, words: [], partial: "", keys: "" },
    );
    if (!reduced) setPlaying(true);
  };

  useEffect(() => {
    if (!playing) return undefined;
    const { passages, keyDelay: [lo, hi] } = typist;
    // A beat after each fix, so it can be seen; shorter for quicker typists.
    const fixPause = Math.round(hi * 3.6);
    let timer;
    const step = () => {
      const c = cursor.current;
      const passage = passages[c.passage];
      if (c.word >= passage.length) {
        timer = setTimeout(() => {
          cursor.current = { passage: (c.passage + 1) % passages.length, word: 0, char: 0 };
          setView({ passage: cursor.current.passage, words: [], partial: "", keys: "" });
          timer = setTimeout(step, 450);
        }, 2800);
        return;
      }
      const [typed, final, extra] = passage[c.word];
      if (c.char < typed.length) {
        c.char += 1;
        const partial = typed.slice(0, c.char);
        setView((v) => ({ ...v, partial, keys: v.keys + typed[c.char - 1] }));
        const pause = lo + Math.random() * (hi - lo) + (/[.,?!:]/.test(typed[c.char - 1]) ? hi * 2 : 0);
        timer = setTimeout(step, pause);
        return;
      }
      // Space pressed: the word is committed and, if needed, corrected.
      setView((v) => {
        const words = v.words.map((w) => ({ ...w, fresh: false }));
        words.push({ text: final, fresh: typed !== final });
        for (const [index, to] of extra?.back ?? []) words[index] = { text: to, fresh: true, back: true };
        return { ...v, words, partial: "", keys: v.keys + " " };
      });
      c.word += 1;
      c.char = 0;
      timer = setTimeout(step, typed !== final || extra?.back ? fixPause : lo + Math.random() * (hi - lo));
    };
    timer = setTimeout(step, 500);
    return () => clearTimeout(timer);
  }, [playing, typist]);

  const passage = typist.passages[view.passage];
  return (
    <div className="sdp-demo">
      <div className="sdp-who" role="group" aria-label="Who is typing">
        <span className="sdp-who-label" aria-hidden="true">Typing as</span>
        <div className="sdp-who-options">
          {typists.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === who} onClick={() => choose(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <figure className="sdp-sheet" aria-label="Typing demonstration">
        <div className="sdp-keys" aria-hidden="true">
          <span>Keys pressed</span>
          <code>{view.keys || " "}</code>
        </div>
        <p className="sdp-typed" aria-hidden="true">
          {view.words.map((w, i) => (
            <span
              key={`${who}-${view.passage}-${i}-${w.text}`}
              className={w.fresh ? (w.back ? "sdp-word fixed back" : "sdp-word fixed") : "sdp-word"}
            >
              {w.text}{" "}
            </span>
          ))}
          <span className="sdp-word">{view.partial}</span>
          <i className="sdp-caret" />
        </p>
        <p className="sdp-sr">
          Example ({typist.label}): typing “{passage.map(([t]) => t).join(" ")}” gives “{finalWords(passage).join(" ")}”.
        </p>
        <figcaption>
          <span>Real output from the app, replayed. {typist.pace}.</span>
          {!reduced && (
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
              {playing ? "Pause" : "Play"}
            </button>
          )}
        </figcaption>
      </figure>
    </div>
  );
}

const demoBase = "/sandalphon-demo/";

/* Word-level difference between what was typed and what the engine returned, for the "fixed" line. */
function changedWords(expected, actual) {
  const a = expected.split(/(\s+)/), b = actual.split(/(\s+)/);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const bare = (w) => w.join("").trim().replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
  const from = bare(a.slice(i, a.length - j)), to = bare(b.slice(i, b.length - j));
  return from && to && from !== to ? [from, to] : null;
}

function TryIt() {
  const [phase, setPhase] = useState("idle"); // idle | loading | ready | error
  const [size, setSize] = useState(null);
  const [got, setGot] = useState(0);
  const [fixes, setFixes] = useState([]);
  const [error, setError] = useState("");
  const box = useRef(null);
  const engine = useRef(null);

  useEffect(() => {
    // Only the tiny file list is read up front, to say how big the download is.
    fetch(`${demoBase}manifest.json`).then((r) => (r.ok ? r.json() : null))
      .then((m) => m && setSize(m.bytes)).catch(() => {});
    return () => engine.current?.worker.terminate();
  }, []);

  function start() {
    setPhase("loading");
    const worker = new Worker(`${demoBase}worker.js`, { type: "module" });
    const waiting = new Map();
    let seq = 0;
    const call = (msg) => new Promise((resolve) => {
      const id = ++seq;
      waiting.set(id, resolve);
      worker.postMessage({ ...msg, id });
    });
    worker.onmessage = ({ data: m }) => {
      if (m.type === "progress") { setGot(m.received); if (m.total) setSize(m.total); }
      else if (m.type === "ready") setPhase("ready");
      else if (m.type === "error") { setError(m.message); setPhase("error"); }
      else if (m.type === "text") { waiting.get(m.id)?.(m); waiting.delete(m.id); }
    };
    worker.onerror = () => { setError("The demo could not start in this browser."); setPhase("error"); };
    engine.current = { worker, call, known: "", queue: Promise.resolve(), settle: 0 };
    worker.postMessage({ type: "load", base: demoBase });
  }

  // Keys are handled one at a time, in order, against the text as it stands when their turn comes.
  useEffect(() => {
    const el = box.current;
    if (phase !== "ready" || !el) return undefined;
    el.focus();
    const e = engine.current;
    const show = (text, after) => {
      el.value = text + after;
      el.setSelectionRange(text.length, text.length);
      e.known = text;
    };
    const note = (expected, text) => {
      const c = changedWords(expected, text);
      if (c) setFixes((f) => [c, ...f].slice(0, 4));
    };
    const settleSoon = () => {
      clearTimeout(e.settle);
      // The app revises an earlier word just before your next key; here it is shown after a short pause.
      e.settle = setTimeout(() => {
        e.queue = e.queue.then(async () => {
          if (el.value.slice(0, el.selectionStart) !== e.known || el.selectionStart !== el.selectionEnd) return;
          const before = e.known, after = el.value.slice(el.selectionEnd);
          const whole = el.value;
          const r = await e.call({ type: "settle" });
          if (el.value !== whole) { e.known = null; return; }
          if (r.changed) { note(before, r.text); show(r.text, after); }
        });
      }, 350);
    };
    const onBeforeInput = (ev) => {
      let keys = null;
      if (ev.inputType === "insertText" && ev.data) keys = ev.data;
      else if (ev.inputType === "insertLineBreak" || ev.inputType === "insertParagraph") keys = "\n";
      else if (ev.inputType === "deleteContentBackward") keys = "\u0008";
      if (keys === null || ev.isComposing) return; // paste, dictation, IME: let the browser do it
      ev.preventDefault();
      e.queue = e.queue.then(async () => {
        let start = el.selectionStart;
        const end = el.selectionEnd;
        if (start !== end) {
          // Typing over a selection replaces it; Backspace just removes it.
          el.value = el.value.slice(0, start) + el.value.slice(end);
          el.setSelectionRange(start, start);
          if (keys === "\u0008") { e.known = null; return; }
        }
        const before = el.value.slice(0, start), after = el.value.slice(start);
        const whole = el.value;
        if (before !== e.known) await e.call({ type: "seed", text: before });
        const expected = keys === "\u0008" ? before.slice(0, -1) : before + keys;
        const r = await e.call({ type: "type", keys });
        // Something else changed the box while the engine was working (a paste, a drop): keep that, and
        // start afresh from it on the next key.
        if (el.value !== whole || el.selectionStart !== start) { e.known = null; return; }
        if (keys !== "\u0008") note(expected, r.text);
        show(r.text, after);
        settleSoon();
      }).catch(() => {});
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => el.removeEventListener("beforeinput", onBeforeInput);
  }, [phase]);

  const mb = (n) => (n / 1e6).toFixed(1);
  return (
    <section className="sdp-try" aria-labelledby="sdp-try-title">
      <div className="wrap sdp-split">
        <div className="sdp-aside">
          <h2 id="sdp-try-title">Try it here</h2>
          <p>
            This is the real Sandalphon engine, compiled to run in your
            browser. What you type stays on this page: nothing is sent
            anywhere or saved.
          </p>
        </div>
        <div className="sdp-try-body">
          {phase === "ready" ? (
            <>
              <textarea
                ref={box}
                className="sdp-try-box"
                rows={5}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="Type here to try Sandalphon"
                placeholder="Type with a few slips, for example: i got it form teh store yestreday"
              />
              <p className="sdp-try-fixes" aria-live="polite">
                {fixes.length ? (
                  fixes.map(([from, to], i) => (
                    <span key={`${i}-${from}`}><s>{from}</s> {to}</span>
                  ))
                ) : (
                  <span className="hint">Corrections show up here as they happen.</span>
                )}
              </p>
            </>
          ) : (
            <div className="sdp-try-start">
              <button type="button" onClick={start} disabled={phase === "loading"}>
                {phase === "loading"
                  ? size ? `Loading ${mb(got)} of ${mb(size)} MB` : "Loading"
                  : "Start the demo"}
              </button>
              <p>
                {phase === "error"
                  ? `It did not load: ${error}`
                  : `Downloads the engine and its word lists${size ? `, ${mb(size)} MB` : ""}, only when you start it.`}
              </p>
              {phase === "loading" && size ? (
                <div className="sdp-try-bar" role="progressbar" aria-valuemin={0} aria-valuemax={size} aria-valuenow={got}>
                  <i style={{ width: `${Math.min(100, (100 * got) / size)}%` }} />
                </div>
              ) : null}
            </div>
          )}
          <p className="sdp-try-note">
            On your Mac the app does the same in every app you type in.{" "}
            <a href={`${demoBase}data/README.md`}>Word data sources and licences</a>.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function SandalphonPage() {
  const release = useLatestRelease();
  const stars = useStars();
  const starLabel =
    stars > 0
      ? `Star it on GitHub (${stars.toLocaleString("en-US")} so far)`
      : "Star it on GitHub";
  // A fixed name that every release also uploads, so the button works even if the version lookup fails.
  const downloadHref = release ? release.url : `${releases}/download/Sandalphon.dmg`;
  return (
    <div className="company sdp">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <CompanyHeader />
      <main id="main">
        <section className="sdp-hero" aria-labelledby="sdp-title">
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Eclipse Studios</a>
              <span aria-hidden="true">/</span>
              <a href="/#products">Our work</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Sandalphon</span>
            </nav>
            <div className="sdp-hero-head">
              <img
                className="sdp-icon"
                src={sandalphonIcon}
                alt="Sandalphon app icon"
                width="112"
                height="112"
              />
              <div>
                <h1 id="sdp-title">Sandalphon</h1>
                <p className="sdp-lede">
                  Autocorrect for everything you type on your Mac. You type,
                  it fixes the slips, and nothing appears on screen apart from
                  a brief shimmer when it goes back to fix a word.
                </p>
              </div>
            </div>

            <TypingSheet />

            <div className="sdp-actions">
              <a className="sdp-download" href={downloadHref}>
                <strong>Download for Mac</strong>
                <span>
                  {release
                    ? `Version ${release.version}, ${release.size} MB`
                    : "Latest release on GitHub"}
                </span>
              </a>
              <a className="sdp-source" href={repo}>
                Read the source on GitHub
              </a>
              <a className="sdp-source" href={repo}>
                {starLabel}
              </a>
              <p className="sdp-req">
                Free and open source. macOS 14 or later, on Apple silicon and
                Intel. Signed and notarized by Apple.
              </p>
            </div>
          </div>
        </section>

        <TryIt />

        <section className="sdp-band" aria-labelledby="sdp-handles">
          <div className="wrap sdp-split">
            <div className="sdp-aside">
              <h2 id="sdp-handles">What it fixes</h2>
              <p>
                It changes a word only when it is confident. Press Backspace
                straight after a correction and your word comes back, and
                Sandalphon never touches that word again.
              </p>
            </div>
            <ul className="sdp-pairs">
              {handles.map(([label, from, to]) => (
                <li key={label}>
                  <h3>{label}</h3>
                  <p className="from">{from}</p>
                  <p className="to">{to}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sdp-fold" aria-labelledby="sdp-back">
          <div className="wrap sdp-split">
            <div className="sdp-aside">
              <h2 id="sdp-back">It goes back for the ones you missed</h2>
            </div>
            <div className="sdp-prose">
              <p>
                “Form” is a real word, so it is left alone. Then you type “the
                store”, and it is clear you meant “from”. Sandalphon repairs
                it behind you while you keep typing, without walking the caret
                back to it, and light shimmers through the word so you can see
                what changed.
              </p>
              <p>
                Suggestions stay hidden until you ask. Press{" "}
                <kbd>⌥</kbd> <kbd>Esc</kbd> for completions of the word you
                are on, or select a passage, right-click and choose Fix Typos
                with Sandalphon.
              </p>
              <p>
                Changed your mind later? Press <kbd>⌃</kbd> <kbd>⌥</kbd>{" "}
                <kbd>Z</kbd> to put back the latest correction, even after you
                have kept typing, or pick one from Recent Corrections in the
                menu bar. That list lives in memory and is gone when you quit.
              </p>
              <p>
                Text shortcuts save the typing you repeat: set{" "}
                <code>;addr</code> once and it becomes your address wherever
                you type it. They are kept in one file on your Mac.
              </p>
              <p>
                It stays out of terminals, code editors and password managers,
                skips password fields, search boxes and address bars, and
                leaves links, email addresses and file paths as you typed
                them.
              </p>
            </div>
          </div>
        </section>

        <section className="sdp-band" aria-labelledby="sdp-private">
          <div className="wrap sdp-split">
            <div className="sdp-aside">
              <h2 id="sdp-private">It sees every key, so it keeps almost nothing</h2>
            </div>
            <div className="sdp-prose">
              <p>
                Everything runs on your Mac. What you type never leaves the
                machine, and no record of your typing is kept: no transcript, no
                keystroke log. There is no account, no analytics, no usage
                counting and no crash reporting.
              </p>
              <p>
                To fit corrections to how you write, it keeps one file of words
                and short phrases you have used more than once, words whose
                correction you undid, repairs you made by hand twice the same
                way, and the names from your Mac account. Apart from a word
                whose correction you undid, something typed only once is not
                saved, and nothing with a digit or a symbol in it ever is. That
                file stays on your Mac, readable only by your account and out
                of Time Machine, and you can read or erase it.
              </p>
              <p>
                It only goes online to check for and download updates from
                GitHub, and you can switch automatic checks off.
              </p>
              <p>
                You do not have to take that on trust: the{" "}
                <a href={repo}>whole app is open source</a>.
              </p>
            </div>
          </div>
        </section>

        <section className="sdp-fold" aria-labelledby="sdp-numbers">
          <div className="wrap">
            <h2 id="sdp-numbers">How good is it, honestly</h2>
            <dl className="sdp-numbers">
              {numbers.map(([figure, text]) => (
                <div key={figure}>
                  <dt>{figure}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <p className="sdp-weak">
              Where it is weak: a slip in a word of one to three letters is
              fixed only when the word before makes it clear, so about a
              quarter of those are still left as typed; uncommon first names
              typed in lowercase are sometimes changed; and it only knows
              English. The
              tests that produce these numbers are{" "}
              <a href={`${repo}#how-good-is-it`}>in the repository</a>.
            </p>
          </div>
        </section>

        <section className="sdp-band" aria-labelledby="sdp-install">
          <div className="wrap sdp-split">
            <div className="sdp-aside">
              <h2 id="sdp-install">Install</h2>
              <a className="sdp-download small" href={downloadHref}>
                <strong>Download for Mac</strong>
                <span>
                  {release ? `Version ${release.version}` : "Latest release"}
                </span>
              </a>
            </div>
            <ol className="sdp-steps">
              <li>
                Open the download and drag Sandalphon to Applications, or
                install it with Homebrew:
                <code className="sdp-brew">brew install --cask iftatbhuiyan/tap/sandalphon</code>
              </li>
              <li>
                Open it and allow Accessibility access. macOS requires this
                for any app that reads and corrects typing.
              </li>
              <li>
                Let it switch off the built-in autocorrect, so the two do not
                fight over the same word.
              </li>
              <li>Type anywhere. Updates arrive inside the app.</li>
            </ol>
          </div>
        </section>

        <section className="sdp-open" aria-labelledby="sdp-open-title">
          <div className="wrap sdp-split">
            <div className="sdp-aside">
              <h2 id="sdp-open-title">Open source, MIT licensed</h2>
            </div>
            <div className="sdp-prose">
              <p>
                The engine, the app and the tests are all public. The most
                useful thing you can send is a wrong correction: what you
                typed, what you got, and which app you were in.
              </p>
              <ul className="sdp-links">
                <li>
                  <a href={repo}>Source code</a>
                </li>
                <li>
                  <a href={`${repo}/issues/new/choose`}>
                    Report a wrong correction
                  </a>
                </li>
                <li>
                  <a href={`${repo}/blob/main/CONTRIBUTING.md`}>
                    Contribute a fix
                  </a>
                </li>
                <li>
                  <a href={`${repo}/releases`}>All releases</a>
                </li>
                <li>
                  <a href={repo}>{starLabel}</a>
                </li>
                <li>
                  <a href={`${repo}/discussions`}>Ideas and questions</a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <CompanyFooter />
    </div>
  );
}
