# Honeycomb Structures website

Bilingual (Ukrainian / English), responsive company website published with GitHub Pages.

## Structure

- `index.html` — Ukrainian homepage.
- `en/index.html` — English homepage.
- `pages/` and `en/pages/` — matching company, products, material, applications and contact pages.
- `assets/site.css` — shared responsive styles, page components and light/dark themes.
- `assets/site.js` — theme preference, mobile navigation, reveal effects and lazy loading of the homepage 3D module.
- `assets/honeycomb-3d.js` — interactive 3D honeycomb model.
- `assets/hcomb-logo.svg`, `favicon.svg` — brand assets.
- `assets/cell-*.jpg` — material photographs.
- `assets/Honeycomb_ua.pdf`, `assets/Honeycomb_en.pdf` — downloadable company presentations.
- `robots.txt`, `sitemap.xml` — search-engine discovery.
- `docs/REPOSITORY_STATUS_AND_QA.md` — current implementation status, completed source checks and outstanding browser/device tests.

## Publish with GitHub Pages

In **Settings → Pages**, select **Deploy from a branch**, branch `main`, folder `/(root)`.

The site is static HTML/CSS/JavaScript and does not require a build step. The homepage's interactive 3D model loads Three.js and OrbitControls from jsDelivr at runtime; it is not a self-contained, dependency-free feature.

## Content note

Technical values and product descriptions are based on the supplied company presentation. Blank or incomplete source-table values are not invented. Verify technical values against current controlled product specifications before contractual use.
