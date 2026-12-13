import { useEffect, useRef } from "react";
import eclipseSun from "./assets/eclipse-sun.png";
import stillmarkIcon from "./assets/apps/stillmark.png";
import pawriseIcon from "./assets/apps/pawrise.png";
import kleioIcon from "./assets/apps/kleio.png";
import arcadeIcon from "./assets/apps/arcade.png";
import sandalphonIcon from "./assets/apps/sandalphon.png";
import altLimoIcon from "./assets/apps/alt-limo.png";
import spyIcon from "./assets/apps/spy.png";
import { supportEmail } from "./content/legalDocs.js";
import "./company.css";

const source = "https://github.com/IftatBhuiyan/Stillmark";
const kleioSource = "https://github.com/IftatBhuiyan/Kleio";
const kleioRelease = `${kleioSource}/releases/tag/v1.0.0-preview.1`;
const kleioDownload = `${kleioSource}/releases/download/v1.0.0-preview.1/Kleio-1.0.0-macOS-arm64.zip`;

const altSite = "https://www.altflorida.com/";
const altPrivacy = "https://www.altflorida.com/privecy-policy";
const pawriseAppStore = "https://apps.apple.com/us/app/pawrise-pet-hotel/id6811468717";
const spyAppStore = "https://apps.apple.com/us/app/spy-imposters/id6754261418";

const products = {
  stillmark: {
    name: "Stillmark",
    icon: stillmarkIcon,
    category: "Screen capture",
    platform: "Windows · macOS preview",
    status: "Free · GPLv3",
    blurb: "Screenshots, recordings and annotations. Free and open source.",
    summary: "A clearer way to capture your screen.",
    description:
      "Stillmark takes screenshots, records your screen and lets you annotate what you capture. It is a free app for Windows, with a native Mac version taking shape in the open.",
    theme: "capture",
    facts: [
      ["Price", "Free"],
      ["License", "GPLv3"],
      ["Source", "Public on GitHub"],
      ["Platforms", "Windows · macOS preview"],
    ],
  },
  pawrise: {
    name: "PawRise",
    icon: pawriseIcon,
    category: "Pet hotel game",
    platform: "iPhone & iPad",
    status: "On the App Store",
    blurb: "Build and decorate a cozy pet hotel, welcome animal families, and visit other players’ hotels.",
    summary: "A small hotel. A lot of personality.",
    description:
      "Start with a little lobby and build a hotel for animal guests. Design habitats, make room for families in the Nursery, and expand upstairs as your hotel grows.",
    theme: "play",
    facts: [
      ["Platforms", "iPhone & iPad"],
      ["Price", "Free with optional in-app purchases"],
      ["Play", "Landscape"],
    ],
  },
  spy: {
    name: "Spy",
    icon: spyIcon,
    category: "Party games",
    platform: "iPhone & iPad",
    status: "On the App Store",
    blurb: "Find the spy, act out clues and debate impossible choices. 19 party games on one phone.",
    summary: "One phone. A whole game night.",
    description:
      "Spy brings 19 party games and variants together in one collection. Gather your people, pick a game, and pass the phone. No account needed, and it plays in 12 languages.",
    theme: "party",
    facts: [
      ["Platforms", "iPhone & iPad"],
      ["Price", "Free with optional in-app purchases"],
      ["Games", "19 games and variants"],
      ["Languages", "12"],
    ],
  },
  kleio: {
    name: "Kleio",
    icon: kleioIcon,
    category: "Dictation",
    platform: "macOS 15.6+ · Apple Silicon",
    status: "Open-source preview",
    blurb: "Turn spoken thoughts into text, built for the Mac desktop.",
    summary: "Your thoughts, in your own words.",
    description:
      "Free, open-source dictation for Mac. Turn spoken thoughts into text using your own compatible provider. The first Apple Silicon preview is available on GitHub.",
    theme: "voice",
    facts: [
      ["Platform", "macOS 15.6+ · Apple Silicon"],
      ["Status", "Preview 1"],
      ["License", "GPL-3.0-only"],
      ["Signing", "Developer ID · Not notarized"],
    ],
  },
  "alt-limo": {
    name: "ALT Limo",
    icon: altLimoIcon,
    category: "Limo dispatch",
    platform: "iPhone",
    status: "Invite only",
    blurb: "Dispatch and driver app for a chauffeured car service in Florida.",
    summary: "Every ride, from booking to drop-off.",
    description:
      "ALT Limo is an iPhone app we built for ALT, a chauffeured limousine and car service in Florida. Owners and dispatchers manage reservations, drivers and the fleet. Drivers run each trip from the same app.",
    theme: "dispatch",
    facts: [
      ["Platform", "iPhone"],
      ["Access", "Invite only"],
      ["Roles", "Owner · Driver"],
      ["Built for", "ALT, Florida"],
    ],
  },
};

const sandalphon = {
  name: "Sandalphon",
  icon: sandalphonIcon,
  theme: "type",
  platform: "macOS 14+",
  status: "Free · Open source",
  blurb:
    "Autocorrect for everything you type on your Mac. Quiet, fast and entirely on your machine.",
};

const arcade = {
  name: "Arcade",
  icon: arcadeIcon,
  theme: "arcade",
  platform: "Browser",
  status: "Play now",
  blurb:
    "Sequences, Gridlock and Tile Tangles. Word games that run in your browser.",
};

function useReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");
    if (typeof IntersectionObserver === "undefined") {
      elements.forEach((element) => element.classList.add("visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function Header({ current }) {
  const menu = useRef(null);
  useEffect(() => {
    const close = (event) => {
      const el = menu.current;
      if (!el || !el.open) return;
      if (event.type === "keydown") {
        if (event.key !== "Escape") return;
        el.open = false;
        el.querySelector("summary")?.focus();
      } else if (!el.contains(event.target)) {
        el.open = false;
      }
    };
    document.addEventListener("keydown", close);
    document.addEventListener("click", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("click", close);
    };
  }, []);
  const page = (id) => (current === id ? "page" : undefined);
  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };
  return (
    <header className="studio-nav">
      <div className="nav-inner">
        <a href="/" className="studio-brand">
          <span className="eclipse-symbol" aria-hidden="true" />
          Eclipse Studios
        </a>
        <nav aria-label="Company navigation">
          <details className="apps-menu" ref={menu}>
            <summary>
              Apps <i className="chevron" aria-hidden="true" />
            </summary>
            <ul className="apps-menu-links" onClick={closeMenu}>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/stillmark.html"
                  aria-current={page("stillmark")}
                >
                  <img
                    className="nav-app-icon"
                    src={stillmarkIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  Stillmark<span>Screen capture</span>
                </a>
              </li>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/pawrise.html"
                  aria-current={page("pawrise")}
                >
                  <img
                    className="nav-app-icon"
                    src={pawriseIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  PawRise<span>Pet hotel game</span>
                </a>
              </li>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/spy.html"
                  aria-current={page("spy")}
                >
                  <img
                    className="nav-app-icon"
                    src={spyIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  Spy<span>Party games</span>
                </a>
              </li>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/kleio.html"
                  aria-current={page("kleio")}
                >
                  <img
                    className="nav-app-icon"
                    src={kleioIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  Kleio<span>Mac dictation</span>
                </a>
              </li>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/alt-limo.html"
                  aria-current={page("alt-limo")}
                >
                  <img
                    className="nav-app-icon"
                    src={altLimoIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  ALT Limo<span>Limo dispatch</span>
                </a>
              </li>
              <li>
                <a
                  className="app-menu-item"
                  href="/apps/sandalphon.html"
                  aria-current={page("sandalphon")}
                >
                  <img
                    className="nav-app-icon"
                    src={sandalphonIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  Sandalphon<span>Mac autocorrect</span>
                </a>
              </li>
              <li>
                <a className="app-menu-item" href="/games/index.html">
                  <img
                    className="nav-app-icon"
                    src={arcadeIcon}
                    alt=""
                    width="32"
                    height="32"
                  />
                  Arcade<span>Word games in your browser</span>
                </a>
              </li>
              <li className="menu-studio">
                <a href="/#studio">The studio</a>
              </li>
              <li className="menu-rule">
                <a href="/#products">All our work</a>
              </li>
            </ul>
          </details>
          <a className="studio-about-link" href="/#studio">
            Studio
          </a>
          <a href="/docs/support.html">Support</a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="studio-footer">
      <div className="footer-inner">
        <div className="footer-id">
          <a className="studio-brand" href="/">
            <span className="eclipse-symbol" aria-hidden="true" />
            Eclipse Studios
          </a>
          <p>Independent software, made with care.</p>
        </div>
        <nav aria-label="Footer navigation">
          <div>
            <p className="micro">Apps</p>
            <a href="/apps/stillmark.html">Stillmark</a>
            <a href="/apps/pawrise.html">PawRise</a>
            <a href="/apps/spy.html">Spy</a>
            <a href="/apps/kleio.html">Kleio</a>
            <a href="/apps/alt-limo.html">ALT Limo</a>
            <a href="/apps/sandalphon.html">Sandalphon</a>
            <a href="/games/index.html">Arcade</a>
          </div>
          <div>
            <p className="micro">Studio</p>
            <a href="/docs/support.html">App support</a>
            <a href="/docs/index.html">Privacy &amp; terms</a>
            <a href={`mailto:${supportEmail}`}>Get in touch</a>
          </div>
        </nav>
        <small>© {new Date().getFullYear()} Eclipse Studios</small>
      </div>
    </footer>
  );
}

function WorkRow({ href, index, item }) {
  return (
    <a className={`work-row theme-${item.theme}`} href={href}>
      <span className="work-index" aria-hidden="true">
        {String(index).padStart(2, "0")}
      </span>
      <span className="work-mark" aria-hidden="true">
        <img
          className="actual-app-icon"
          src={item.icon}
          alt=""
          loading="lazy"
          width="56"
          height="56"
        />
      </span>
      <div className="work-body">
        <h3>{item.name}</h3>
        <span>{item.blurb}</span>
      </div>
      <div className="work-status">
        <strong>{item.status}</strong>
        <span>{item.platform}</span>
      </div>
      <span className="work-arrow" aria-hidden="true" />
    </a>
  );
}

export function CompanyHome() {
  useReveal();
  const quick = [
    ["/apps/stillmark.html", "Stillmark", "Free · Open source"],
    ["/apps/pawrise.html", "PawRise", products.pawrise.status],
    ["/apps/spy.html", "Spy", "Party games · iPhone"],
    ["/apps/kleio.html", "Kleio", "Open-source preview"],
    ["/apps/alt-limo.html", "ALT Limo", "iPhone · Invite only"],
    ["/apps/sandalphon.html", "Sandalphon", "Free · Open source"],
    ["/games/index.html", "Arcade", "Play in your browser"],
  ];
  return (
    <div className="company">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <section className="studio-hero" aria-labelledby="hero-title">
          <div className="hero-orbit" aria-hidden="true">
            <img src={eclipseSun} alt="" />
          </div>
          <div className="wrap hero-main">
            <div className="hero-copy">
              <p className="micro hero-kicker">
                Eclipse Studios · Independent software studio
              </p>
              <h1 id="hero-title">
                Useful tools.
                <br />
                Playful worlds.
              </h1>
              <p className="hero-lede">
                We make native tools for everyday work, and small games that
                make room for play. Independent, and built by Iftat Bhuiyan.
              </p>
              <div className="hero-actions">
                <a className="studio-button light" href="#products">
                  See our work
                </a>
                <a className="text-link" href="/games/index.html">
                  Play the arcade
                </a>
              </div>
            </div>
          </div>
          <div className="wrap">
            <ul className="hero-strip" aria-label="Jump to an app">
              {quick.map(([href, name, note]) => (
                <li key={name}>
                  <a href={href}>
                    <strong>{name}</strong>
                    <span>{note}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          className="studio-work"
          id="products"
          aria-labelledby="work-title"
        >
          <div className="wrap">
            <div className="section-head reveal">
              <p className="micro">Our work</p>
              <div>
                <h2 id="work-title">A few good ideas, made into software.</h2>
                <p>
                  From a better screenshot to a hotel full of pets. Different
                  ideas from one independent studio.
                </p>
              </div>
            </div>
            <div className="work-list reveal">
              {Object.keys(products).map((id, i) => (
                <WorkRow
                  key={id}
                  href={`/apps/${id}.html`}
                  index={i + 1}
                  item={products[id]}
                />
              ))}
              <WorkRow
                href="/apps/sandalphon.html"
                index={Object.keys(products).length + 1}
                item={sandalphon}
              />
              <WorkRow
                href="/games/index.html"
                index={Object.keys(products).length + 2}
                item={arcade}
              />
            </div>
          </div>
        </section>

        <section
          className="studio-story"
          id="studio"
          aria-labelledby="studio-title"
        >
          <div className="wrap section-head reveal">
            <p className="micro">The studio</p>
            <div>
              <h2 id="studio-title">A small studio with room for big ideas.</h2>
              <p>
                Eclipse Studios is the independent home for software by Iftat
                Bhuiyan: tools that help with everyday work, and games that make
                a little space for play.
              </p>
              <p>
                Stillmark is our open-source capture app, free under GPLv3. The
                source is public on GitHub. Preview downloads are being verified
                and will appear in GitHub Releases.
              </p>
              <div className="story-actions">
                <a className="studio-button dark" href="/apps/stillmark.html">
                  About Stillmark
                </a>
                <a className="text-link" href={source}>
                  Source on GitHub ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="studio-contact" aria-labelledby="contact-title">
          <div className="wrap reveal">
            <div>
              <p className="micro">Get in touch</p>
              <h2 id="contact-title">A question, a bug, or a good idea?</h2>
            </div>
            <div className="contact-links">
              <a className="studio-button dark" href={`mailto:${supportEmail}`}>
                Write to the studio
              </a>
              <a className="text-link" href="/docs/support.html">
                App support
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function MoreFromStudio({ current }) {
  const others = Object.keys(products).filter((id) => id !== current);
  return (
    <section className="more-work" aria-labelledby="more-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="micro">More from the studio</p>
          <h2 id="more-title">Also from Eclipse Studios</h2>
        </div>
        <div className="work-list reveal">
          {others.map((id, i) => (
            <WorkRow
              key={id}
              href={`/apps/${id}.html`}
              index={i + 1}
              item={products[id]}
            />
          ))}
          <WorkRow
            href="/apps/sandalphon.html"
            index={others.length + 1}
            item={sandalphon}
          />
          <WorkRow
            href="/games/index.html"
            index={others.length + 2}
            item={arcade}
          />
        </div>
      </div>
    </section>
  );
}

export function ProductPage({ productId }) {
  useReveal();
  const id = products[productId] ? productId : "stillmark";
  const p = products[id];
  const isStillmark = id === "stillmark";
  const isKleio = id === "kleio";
  const isAlt = id === "alt-limo";
  const isPawrise = id === "pawrise";
  const isSpy = id === "spy";
  return (
    <div className="company">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header current={id} />
      <main id="main">
        <section
          className={`product-hero theme-${p.theme}`}
          aria-labelledby="product-title"
        >
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Eclipse Studios</a>
              <span aria-hidden="true">/</span>
              <a href="/#products">Our work</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{p.name}</span>
            </nav>
            <div className="product-hero-grid">
              <div className="product-copy">
                <p className="micro">{p.category}</p>
                <h1 id="product-title">{p.name}</h1>
                <p className="product-lede">{p.summary}</p>
                <p className="product-desc">{p.description}</p>
                <div className="product-actions">
                  {isStillmark ? (
                    <>
                      <a className="studio-button dark" href={source}>
                        View source ↗
                      </a>
                      <a className="text-link" href={`${source}/releases`}>
                        GitHub Releases ↗
                      </a>
                    </>
                  ) : isKleio ? (
                    <>
                      <a className="studio-button dark" href={kleioDownload}>
                        Download Mac preview ↓
                      </a>
                      <a className="text-link" href={kleioRelease}>
                        Release notes &amp; checksums ↗
                      </a>
                    </>
                  ) : isAlt ? (
                    <>
                      <a className="studio-button dark" href={altSite}>
                        ALT website ↗
                      </a>
                      <a className="text-link" href={altPrivacy}>
                        ALT privacy policy ↗
                      </a>
                    </>
                  ) : isSpy ? (
                    <>
                      <a className="studio-button dark" href={spyAppStore}>
                        Download on the App Store ↗
                      </a>
                      <a className="text-link" href="/docs/support.html">
                        Get support ↗
                      </a>
                    </>
                  ) : isPawrise ? (
                    <>
                      <a className="studio-button dark" href={pawriseAppStore}>
                        Download on the App Store ↗
                      </a>
                      <a className="text-link" href="/docs/support.html">
                        Get support ↗
                      </a>
                    </>
                  ) : (
                    <a
                      className="studio-button dark"
                      href={`mailto:${supportEmail}?subject=${encodeURIComponent(p.name + " enquiry")}`}
                    >
                      Ask about {p.name}
                    </a>
                  )}
                </div>
                <p className="release-note">
                  {isStillmark
                    ? "No release is published yet. Preview downloads are being verified and will appear in GitHub Releases."
                    : isKleio
                      ? "Apple Silicon · macOS 15.6+. Developer ID signed, not notarized. Gatekeeper may block the downloaded app; read the release notes before installing."
                      : isAlt
                        ? "Invite only. Owners add the drivers who can sign in with their phone number."
                        : isPawrise
                          ? "Requires iOS 18.6 or iPadOS 18.6 or later. Play without signing in."
                          : isSpy
                            ? "Requires iOS 18.6 or iPadOS 18.6 or later. No account needed, and core games play offline."
                          : `${p.name} is in development. Release details will be posted on this site once they are confirmed.`}
                </p>
              </div>
              <div className="product-art actual-app-art">
                <img
                  className="actual-app-icon"
                  src={p.icon}
                  alt={`${p.name} app icon`}
                  width="256"
                  height="256"
                />
              </div>
            </div>
            <dl className="spec-bar">
              {p.facts.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {isStillmark ? (
          <>
            <section className="product-section" aria-labelledby="where-title">
              <div className="wrap section-head reveal">
                <p className="micro">Where it stands</p>
                <div>
                  <h2 id="where-title">Free to use. Honest about progress.</h2>
                  <p>
                    There is no purchase, account or license key. The source is
                    public, and the two versions are at different stages.
                  </p>
                  <dl className="ledger">
                    <div>
                      <dt>Windows</dt>
                      <dd>
                        The existing Stillmark app. Downloads will be listed in
                        GitHub Releases once they are verified.
                      </dd>
                    </div>
                    <div>
                      <dt>macOS</dt>
                      <dd>
                        A native preview that is still being built out. It is
                        not at feature parity with the Windows app, or with
                        established Mac capture tools.
                      </dd>
                    </div>
                    <div>
                      <dt>Releases</dt>
                      <dd>
                        None published yet. Preview downloads are being verified
                        and will appear in GitHub Releases, with supported
                        features, install steps and known limitations.
                      </dd>
                    </div>
                  </dl>
                  <a className="text-link" href={`${source}/releases`}>
                    Check GitHub Releases ↗
                  </a>
                </div>
              </div>
            </section>
            <section
              className="product-section tinted"
              aria-labelledby="open-title"
            >
              <div className="wrap section-head reveal">
                <p className="micro">Open source</p>
                <div>
                  <h2 id="open-title">A project you can be part of.</h2>
                  <p>
                    Report a bug, suggest an improvement or send a pull request.
                    Forks and spin-offs are welcome under GPLv3. Distributed
                    modified versions must keep the license and make the
                    corresponding source available.
                  </p>
                  <div className="link-row">
                    <a className="text-link" href={`${source}/issues`}>
                      Issues &amp; feedback ↗
                    </a>
                    <a
                      className="text-link"
                      href={`${source}/blob/main/CONTRIBUTING.md`}
                    >
                      Contribute ↗
                    </a>
                    <a
                      className="text-link"
                      href={`${source}/blob/main/LICENSE`}
                    >
                      GPLv3 license ↗
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : isKleio ? (
          <section
            className="product-section"
            aria-labelledby="kleio-preview-title"
          >
            <div className="wrap section-head reveal">
              <p className="micro">The first preview</p>
              <div>
                <h2 id="kleio-preview-title">Your voice. Your provider.</h2>
                <p>
                  No Eclipse account or Kleio subscription is required. The
                  included local connector needs Node.js 22+ and your own
                  OpenAI-compatible provider API key. Provider usage charges
                  apply separately.
                </p>
                <p>
                  This preview is Developer ID signed, but not notarized. Live
                  provider transcription and microphone-to-insertion behavior
                  are still awaiting verification. The release notes include
                  setup instructions, the exact corresponding source archive,
                  and SHA256 checksums.
                </p>
                <div className="link-row">
                  <a className="text-link" href={kleioRelease}>
                    Setup &amp; release notes ↗
                  </a>
                  <a className="text-link" href={kleioSource}>
                    Source &amp; contributions ↗
                  </a>
                  <a className="text-link" href={`${kleioSource}/issues`}>
                    Issues &amp; feedback ↗
                  </a>
                </div>
              </div>
            </div>
          </section>
        ) : isAlt ? (
          <section className="product-section" aria-labelledby="alt-title">
            <div className="wrap section-head reveal">
              <p className="micro">One app, two roles</p>
              <div>
                <h2 id="alt-title">Built for how a limo company runs.</h2>
                <p>
                  Sign-in is by invitation, using a phone number and a
                  one-time code. Owners add the drivers who can sign in.
                </p>
                <dl className="ledger">
                  <div>
                    <dt>Owners &amp; dispatch</dt>
                    <dd>
                      Create and edit reservations: pickup and drop-off, flight
                      number, airline and terminal, passengers, luggage, and
                      a flat or hourly rate. Assign drivers and vehicles, and
                      manage the fleet with vehicle photos. Follow each trip
                      live on a map with driver location and ETA, and get
                      notifications as trips progress. Review revenue
                      analytics with PDF and CSV export, and keep a job
                      archive.
                    </dd>
                  </div>
                  <div>
                    <dt>Invoices</dt>
                    <dd>
                      New. Generate a professional PDF invoice from a booking,
                      with its details prefilled. Preview it, save it to
                      Files, or share it by Mail or Messages.
                    </dd>
                  </div>
                  <div>
                    <dt>Drivers</dt>
                    <dd>
                      See the job list and job details, and accept or decline
                      jobs. Navigate turn by turn in the app with voice
                      guidance. Update status through the trip: en route,
                      arrived, passenger on board, completed. Record client
                      payment, and check earnings.
                    </dd>
                  </div>
                  <div>
                    <dt>Built with</dt>
                    <dd>
                      SwiftUI, Firebase (Auth, Firestore, Cloud Messaging,
                      Functions) and MapKit.
                    </dd>
                  </div>
                </dl>
                <div className="link-row">
                  <a className="text-link" href={altSite}>
                    altflorida.com ↗
                  </a>
                  <a className="text-link" href="mailto:info@altflorida.com">
                    info@altflorida.com
                  </a>
                  <a className="text-link" href="tel:+15618188274">
                    561-818-8274
                  </a>
                </div>
              </div>
            </div>
          </section>
        ) : isSpy ? (
          <section className="product-section" aria-labelledby="spy-play-title">
            <div className="wrap section-head reveal">
              <p className="micro">Inside Spy</p>
              <div>
                <h2 id="spy-play-title">Less organizing. More playing together.</h2>
                <dl className="ledger">
                  <div>
                    <dt>Find the spy</dt>
                    <dd>Seven ways to bluff and spot the outsider, from the classic Secret Location to Secret Word, Double Agent and Lightning Round.</dd>
                  </div>
                  <div>
                    <dt>Act, describe and guess</dt>
                    <dd>Charades, Describe It, No-Go Word, Headband and Three-Round Relay, with turns and scores kept for you.</dd>
                  </div>
                  <div>
                    <dt>Get everyone talking</dt>
                    <dd>Would You Rather, Most Likely, Never Have I Ever, Truth or Dare, Two Truths &amp; a Lie, Quick Categories and Word Chain.</dd>
                  </div>
                  <div>
                    <dt>Start free</dt>
                    <dd>Every game is playable with starter content. Optional purchases unlock all 16 word decks and the full prompt collection.</dd>
                  </div>
                </dl>
                <div className="link-row">
                  <a className="text-link" href={spyAppStore}>App Store ↗</a>
                  <a className="text-link" href="/docs/spy/privacy">Privacy policy ↗</a>
                </div>
              </div>
            </div>
          </section>
        ) : isPawrise ? (
          <section className="product-section" aria-labelledby="pawrise-play-title">
            <div className="wrap section-head reveal">
              <p className="micro">Inside PawRise</p>
              <div>
                <h2 id="pawrise-play-title">Make room for more paws.</h2>
                <dl className="ledger">
                  <div>
                    <dt>Build your hotel</dt>
                    <dd>Decorate habitats, join matching rooms into larger suites, and rearrange or store rooms as you grow.</dd>
                  </div>
                  <div>
                    <dt>Welcome pet families</dt>
                    <dd>Pair animal guests, raise babies in the Nursery, and earn rewards from hotel goals and daily gifts.</dd>
                  </div>
                  <div>
                    <dt>Visit the neighbors</dt>
                    <dd>Explore public hotels, add friends with Sign in with Apple, and choose whether to share your own hotel.</dd>
                  </div>
                </dl>
                <p>Need help? Open Settings → Report a problem in the game. You can read and reply to support messages there.</p>
                <div className="link-row">
                  <a className="text-link" href="/docs/pawrise/community/">Community rules ↗</a>
                  <a className="text-link" href="/docs/pawrise/privacy/">Privacy policy ↗</a>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="product-section" aria-labelledby="shape-title">
            <div className="wrap section-head reveal">
              <p className="micro">From the studio</p>
              <div>
                <h2 id="shape-title">Still taking shape.</h2>
                <p>
                  {p.name} is in development. A public download will appear here
                  when one is ready. Until then, questions are welcome.
                </p>
                <a className="text-link" href="/docs/support.html">
                  Contact the studio ↗
                </a>
              </div>
            </div>
          </section>
        )}
        <MoreFromStudio current={id} />
      </main>
      <Footer />
    </div>
  );
}

export function CompanyHeader() {
  return (
    <div className="company">
      <Header />
    </div>
  );
}
export function CompanyFooter() {
  return (
    <div className="company">
      <Footer />
    </div>
  );
}
