# gullu-site

The public website for Gullu: Photo Cleaner & Vault, at https://gullu.mt7.io (GitHub Pages, custom domain).

- `index.html`: home page with the live "tap to mark" demo (`gullu.js`).
- `privacy.html`, `support.html`: wording from the Gullu repo's `docs/site/` (flow-0.9), in this design.
  The app links to `abduladnan-mt7.github.io/gullu-site/privacy.html` and `support.html`;
  GitHub Pages redirects those to gullu.mt7.io because of the `CNAME` file.
- Design: the app's own system (App/Design/Theme.swift, Glass.swift, Mascot.swift). Gullu in
  `img/gullu.svg` and the hero is the app's vector drawing, ported to SVG.
- No build step, no third-party requests, CSP `default-src 'none'`.

If the privacy policy changes in the app repo, copy the new wording here before release.
