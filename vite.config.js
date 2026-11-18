import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = process.cwd();

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, "index.html"),
        outbreak: resolve(root, "apps/outbreak.html"),
        outbreakPrivacy: resolve(root, "docs/outbreak/privacy/index.html"),
        outbreakSupport: resolve(root, "docs/outbreak/support/index.html"),
        game: resolve(root, "gamePage.html"),
        games: resolve(root, "games/index.html"),
        gridlock: resolve(root, "games/gridlock.html"),
        tileTangles: resolve(root, "games/tile-tangles.html"),
        termsLegacy: resolve(root, "terms-of-service.html"),
        privacyLegacy: resolve(root, "privacy-policy.html"),
        spyPrivacyLegacy: resolve(root, "spy-privacy-policy.html"),
        patchItPrivacyLegacy: resolve(root, "patchit-privacy-policy.html"),
        supportLegacy: resolve(root, "user-support.html"),
        docsIndex: resolve(root, "docs/index.html"),
        eclipseGamesTerms: resolve(root, "docs/games/terms.html"),
        eclipseGamesPrivacy: resolve(root, "docs/games/privacy.html"),
        sequencesTerms: resolve(root, "docs/sequences/terms.html"),
        sequencesPrivacy: resolve(root, "docs/sequences/privacy.html"),
        spyPrivacy: resolve(root, "docs/spy/privacy.html"),
        patchItPrivacy: resolve(root, "docs/patchit/privacy.html"),
        pushTheButtonPrivacy: resolve(root, "docs/push-the-button/privacy.html"),
        support: resolve(root, "docs/support.html"),
        meAndYouJoin: resolve(root, "join/index.html")
      }
    }
  }
});
