import outbreakIcon from "./assets/apps/outbreak.png";
import { CompanyFooter, CompanyHeader } from "./Company.jsx";
import "./company.css";

const privacyPath = "/docs/outbreak/privacy/";
const supportPath = "/docs/outbreak/support/";

const facts = [
  ["Platform", "iPhone · iPad"],
  ["Price", "Free to play"],
  ["Players", "Solo · 2–6 co-op"],
  ["Release", "Coming soon"],
];

const features = [
  [
    "Campaign",
    "Fight your way through three districts of a blocky voxel city after dark, solo.",
  ],
  [
    "Free play",
    "Drop into randomly generated maps and see how long you last.",
  ],
  [
    "Co-op",
    "Team up with 2 to 6 players, with friends online or on the same Wi-Fi.",
  ],
  [
    "Arsenal",
    "14 gun families to collect, and a gunsmith to tune them the way you play.",
  ],
  [
    "Throwables",
    "Grenades, fire bottles, frost canisters, screamer beacons and mines for when the horde gets close.",
  ],
  [
    "Style & boosts",
    "Outfits and accessories to make your survivor your own, plus boosters for a tough night.",
  ],
];

export default function OutbreakPage() {
  return (
    <div className="company">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <CompanyHeader />
      <main id="main">
        <section
          className="product-hero theme-play"
          aria-labelledby="product-title"
        >
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="/">Eclipse Studios</a>
              <span aria-hidden="true">/</span>
              <a href="/#products">Our work</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Twin Trigger Outbreak</span>
            </nav>
            <div className="product-hero-grid">
              <div className="product-copy">
                <p className="micro">Twin-stick zombie survival shooter</p>
                <h1 id="product-title">Twin Trigger Outbreak</h1>
                <p className="product-lede">
                  The city went dark. Grab a gun and a friend.
                </p>
                <p className="product-desc">
                  A twin-stick zombie survival shooter set in a blocky voxel
                  city at night. Play the solo campaign across three districts,
                  jump into free play on randomly generated maps, or team up for
                  2–6 player co-op with friends online or on the same Wi-Fi.
                  Free to play for iPhone and iPad.
                </p>
                <div className="product-actions">
                  <a className="studio-button dark" href={supportPath}>
                    Get support
                  </a>
                  <a className="text-link" href={privacyPath}>
                    Privacy policy
                  </a>
                </div>
                <p className="release-note">
                  Twin Trigger Outbreak is not out yet. The App Store link will
                  be posted here when the game is released.
                </p>
              </div>
              <div className="product-art actual-app-art">
                <img
                  className="actual-app-icon"
                  src={outbreakIcon}
                  alt="Twin Trigger Outbreak app icon"
                  width="256"
                  height="256"
                />
              </div>
            </div>
            <dl className="spec-bar">
              {facts.map(([term, value]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="product-section" aria-labelledby="features-title">
          <div className="wrap section-head">
            <p className="micro">In the game</p>
            <div>
              <h2 id="features-title">Survive the night, your way.</h2>
              <p>
                Run it alone or bring a squad.
              </p>
              <dl className="ledger">
                {features.map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section
          className="product-section tinted"
          aria-labelledby="help-title"
        >
          <div className="wrap section-head">
            <p className="micro">Help &amp; privacy</p>
            <div>
              <h2 id="help-title">No account needed.</h2>
              <p>
                Play without signing up. Sign in with Apple is optional and
                only used to back up your progress. Ads are optional rewarded
                videos.
              </p>
              <div className="link-row">
                <a className="text-link" href={supportPath}>
                  Support &amp; FAQ ↗
                </a>
                <a className="text-link" href={privacyPath}>
                  Privacy policy ↗
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <CompanyFooter />
    </div>
  );
}
