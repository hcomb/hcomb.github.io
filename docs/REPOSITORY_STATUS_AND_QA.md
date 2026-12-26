# Repository status and QA

Last reviewed: 2026-12-26  
Production branch: `main`  
Reviewed production commit: `d66d83f870b2a6e344b543272707a7348c1a95f2`

This document describes the current repository state. It replaces the dated maintenance and mobile-QA snapshots previously stored in this folder.

## Project structure

- `index.html`, `pages/` — Ukrainian homepage and seven internal pages.
- `en/index.html`, `en/pages/` — English equivalents.
- `assets/site.css` — shared responsive styles, themes, navigation and page components (cache identifier `stage5-20261226-1`).
- `assets/site.js` — theme preference, mobile navigation, reveal effects and lazy loading of the homepage 3D module (cache identifier `stage5-20261226-1`).
- `assets/honeycomb-3d.js` — interactive Three.js honeycomb model.
- `assets/hcomb-logo.svg`, `favicon.svg` — brand assets.
- `assets/cell-*.jpg` — material photographs.
- `assets/Honeycomb_ua.pdf`, `assets/Honeycomb_en.pdf` — downloadable company presentations.
- `robots.txt`, `sitemap.xml` — search-engine discovery.
- `README.md` — repository overview and publishing instructions.

The site is static HTML/CSS/JavaScript and has no build step. The homepage's interactive 3D feature loads Three.js and OrbitControls from jsDelivr at runtime; the rest of the site does not need that 3D module.

## Implemented maintenance and performance work

### Shared assets and loading
- Shared styling is maintained in one local stylesheet; the former remote base-CSS import was removed.
- The lazy-loaded 3D module retains cache identifier `stage2-20261226-1`; it was not modified in this cleanup.
- The homepage 3D module is loaded when its stage approaches the viewport (180 px root margin), rather than eagerly at page load.
- 3D rendering is capped at 24 fps on narrow screens and 30 fps elsewhere. Maximum device pixel ratio is 1.15 on narrow screens and 1.5 elsewhere.
- Rendering pauses when the model is outside the viewport or the browser tab is hidden. Reduced-motion preferences are respected.
- A text fallback is shown if the module, CDN imports, or WebGL cannot load.

### Responsive layout and interaction
- Mobile navigation supports bounded scrolling and closes after link selection, Escape, or an outside click.
- Navigation controls expose `aria-controls` and `aria-expanded`.
- Compact header and touch-target adjustments support narrow screens down to 320 px.
- Wide technical tables can scroll horizontally on touch devices. The mobile material grid uses `minmax(0, 1fr)`; the table wrapper has `min-width: 0` and contained horizontal scrolling.
- Keyboard focus styling is visible; hover-lift effects are disabled on devices without hover capability.

### Theme and technical tables
- Dark-theme material tables use light text, dark row surfaces and visible separators.
- The light-theme table appearance is preserved.
- The mobile table-scroll correction keeps the table readable at its intrinsic width while allowing horizontal swiping.

## Source cleanup completed on 2026-12-26

- Removed 1,434 bytes of confirmed obsolete CSS, including the former `.brand-mark`, `.hex-graphic`, `.visual-note` and `.geometry-canvas` presentation rules, unused `.box-motion` / `.furniture-motion` animation rules and keyframes, and the obsolete `.nav.is-open` alias. The active `.nav.open` menu behaviour remains. Also removed an unused canvas style and unused page-state classes (`js-ready`, `is-loaded`) that had no matching stylesheet rules.
- Removed 490 bytes of JavaScript that redundantly forced material-page heading and intro colours already defined by the stylesheet.
- Verified and retained the Three.js import maps on both homepages: the 3D module loads its modules by URL, while OrbitControls internally resolves the bare `three` specifier through the import map.
- Updated CSS and JavaScript cache identifiers consistently across all 18 HTML pages to `stage3-20261226-1`.
- No page copy, material data, images, PDFs, SEO metadata, or approved visual direction was changed.

The stylesheet still contains historical cascade layers and repeated selector definitions. They were not broadly flattened in this pass because the site has not yet had a full visual regression run across browsers and device sizes. A larger CSS consolidation should follow measured browser testing, not a blind minification or selector merge.


## CSS cascade audit — 2026-12-26

A focused source audit was performed against `main` before attempting broader stylesheet consolidation.

- `assets/site.css` is approximately 59 KB (59,068 characters) and 1,101 lines at the time of review.
- A lightweight structural scan identified 637 CSS rules, 401 distinct selector strings, and 110 selectors defined more than once. Ninety-seven selector/context combinations have multiple rule blocks. These counts describe source structure; they are not performance or browser-rendering measurements.
- The highest-repeat areas include the header and brand, navigation, hero layout, product cards, geometry stage, material-detail layout, and responsive breakpoints.
- Several repeated declarations are deliberate cascade overrides from successive visual refinements. In particular, material-detail pages contain layered layout, typography, photo, benefit-card, and table rules; light/dark theme rules also intentionally override shared components.
- Mobile navigation has multiple breakpoint overrides. Its final header offsets and bounded scrolling behaviour must be preserved when consolidating rules.
- The Ukrainian and English homepages both load the shared `assets/site.css`; language-specific content remains in the HTML.

### Safe change made in this audit stage

- Removed one empty `@media(prefers-reduced-motion:reduce)` block. It contained no declarations and therefore had no effect on rendering or accessibility behaviour. Existing non-empty reduced-motion rules remain untouched.
- No selector groups were merged, no visual values were changed, and no page markup or content was changed.

### Next CSS maintenance steps

1. Consolidate only clearly equivalent declarations after preserving the final cascade values and breakpoint behaviour.
2. Treat material-detail layout and theme-specific rules as a separate high-risk group; do not flatten them without visual comparison.
3. After each isolated change, compare the homepage and at least one material page in light and dark themes at desktop and mobile widths. The user's mobile visual confirmation applies to the pre-audit deployed version; it does not verify this new source change.
4. Do not claim browser, Lighthouse, Core Web Vitals, or physical-device checks unless they are actually performed.

## SEO and page metadata

- The repository contains 18 HTML pages: nine Ukrainian/English page pairs.
- Each page has its own title and meta description, canonical URL, and the three language alternates: `uk`, `en`, and `x-default`.
- Open Graph and Twitter descriptions are page-specific and aligned with the corresponding page topic.
- `sitemap.xml` lists all 18 page URLs and their language alternatives.
- `robots.txt` points to the sitemap.

Descriptions should remain factual and should not promise technical properties or manufacturing capabilities that are not supported by current controlled product specifications.

## Repository-level checks completed

- Reviewed all 18 HTML documents and confirmed their page-level metadata and language-alternate structure.
- Confirmed the sitemap's 18 URLs correspond to repository pages.
- Checked shared asset references, CSS/JavaScript version references, and the lazy-load path for the 3D module.
- Re-audited all 18 page titles, descriptions, canonical URLs, Open Graph titles/descriptions, `uk`/`en` alternates, single-H1 structure, and consistent `stage5-20261226-1` asset references.
- Confirmed the existing Google Search Console verification meta tag is present on both language homepages.
- Confirmed GitHub Pages deployment for production commit `d66d83f870b2a6e344b543272707a7348c1a95f2` completed successfully (workflow run `51954004745`; build and deploy jobs succeeded).
- Inspected the responsive table, theme, navigation, and reduced-motion implementation in the source.
- Confirmed the local stylesheet no longer imports a remote base stylesheet.

These are source/repository checks, not a substitute for browser testing.

## Not yet verified in a real browser or on a device

- Lighthouse/PageSpeed and Core Web Vitals (LCP, CLS, INP).
- Actual transfer sizes, network waterfall and CDN reliability under real network conditions.
- Visual checks at representative mobile, tablet and desktop viewport widths.
- iOS Safari and Android Chrome behaviour, including mobile navigation and horizontal table scrolling.
- 3D interaction, GPU/thermal load and WebGL fallback on physical devices.
- A direct live-browser visual and HTTP check of the deployed pages was not performed in this maintenance pass.

Do not report these measurements or device checks as passed until they have actually been run.

## Visual direction to preserve

Keep the existing engineering-focused Honeycomb Structures identity, graphite/white surfaces, orange accent, technical illustrations, material-page composition and interactive honeycomb model. Maintenance work should improve reliability and usability without redesigning the approved visual direction.

## Header and navigation cascade audit — 2026-12-26

- Reviewed the shared header/navigation rules in `assets/site.css` together with the mobile-menu behaviour in `assets/site.js` and the homepage markup.
- Found an obsolete mobile-menu override block that set the tablet menu offset to 94px and repeated the open-state declaration. Later responsive rules already set the effective tablet offset to 88px and the small-screen offset to 78px; the base responsive rule already defines the open state.
- Removed only that superseded override block. The effective desktop/tablet/mobile dimensions, theme colours, menu toggle behaviour, Escape handling, outside-click close behaviour, and bounded mobile-menu scrolling were left unchanged.
- No navigation markup, labels, destinations, visual values, or interaction code were changed.
- This is a source-level cascade cleanup. Browser/device visual regression testing has not been performed as part of this stage.


## Logo and shared-header audit — 2026-12-26

Reviewed the shared logo/header styling and the repeated header/footer markup across the Ukrainian and English page pairs.

- The 18 HTML pages use the same shared `assets/site.css` and `assets/site.js`; the logo asset is consistently `assets/hcomb-logo.svg`, with relative paths adjusted for the page depth.
- The header structure is intentionally repeated in static HTML. Navigation labels, active-page markers, language-switch destinations, and relative links differ by page and language. The footer brand mark also reuses the same SVG but has a distinct compact presentation. These are not safe candidates for blind markup replacement without introducing a build/template system.
- Found two superseded responsive CSS blocks left behind by earlier visual refinements. Removed the older tablet declarations for header height, menu offset, brand font size, and logo dimensions; the later tablet rules remain authoritative. Also removed the earlier duplicate mobile header/menu/brand/logo declarations; the later mobile values remain authoritative. The unique mobile subtitle sizing and footer-logo sizing were retained.
- Effective responsive values are unchanged: tablet header/menu offset 88px with 17px brand text and 48×54px logo; mobile header/menu offset 78px with 14px brand text and 40×46px logo; very narrow screens (≤380px) retain the 32×36px logo adjustment.
- No logo artwork, header markup, navigation text or destinations, theme rules, or visual values were changed. The now-empty tablet media wrapper was also removed. The CSS source was reduced by 243 characters.
- This was a source/cascade audit only. No browser visual regression or physical-device test was performed.

### Next steps

1. Run a browser-based visual check of the deployed homepage and one material-detail page in both themes and at mobile/desktop widths.
2. Keep the UA/EN page pairs aligned while preserving language-specific labels and paths.
3. In Google Search Console, complete ownership verification and submit `https://hcomb.github.io/sitemap.xml`.


## Lighthouse and crawl audit — 2026-12-26

OpenSEO audit: `527c1a6d-8f1b-44d4-89b3-60ff7e71847e`.

- Crawl completed for 22 URLs (18 HTML pages and two downloadable PDF files, with duplicate homepage aliases also discovered).
- Lighthouse completed 16 of 20 checks; the four failures were the two PDF files on desktop and mobile (`NOT_HTML`), not HTML-page failures.
- Tested homepage performance scores ranged from 80–83 on mobile and 71–99 on desktop; sampled inner English pages scored 100 in performance. SEO scores were 100 on all completed HTML tests; best-practices scores were 100. Accessibility ranged from 93–100.
- The Ukrainian homepage recorded LCP about 1.32 s on mobile and 0.48 s on desktop; the English homepage recorded LCP about 1.27 s on mobile and 0.41 s on desktop. CLS was 0 on completed HTML tests. The audit did not provide field INP.
- Lighthouse identified unused/unminified bytes in the Three.js CDN module, main-thread work on the English homepage, render-blocking stylesheet delivery, cache-lifetime opportunities, and low contrast for orange text links on light backgrounds.
- The crawler reported 10 thin-content warnings, one orphan warning for `/en/`, nine long-title warnings, 12 heading-order warnings and two canonicalized homepage aliases. Thin-content word counts are crawler estimates and should be reviewed page-by-page before adding copy; do not invent product specifications.

### Safe source changes prepared after the audit

- Normalize homepage navigation and language-switch links to canonical directory URLs (`/` and `/en/`) rather than `index.html` aliases across the 18 HTML pages.
- Bump shared CSS/JS cache query identifiers to `stage6-20261226-1` across all HTML pages.
- Use a darker text-only orange (`#B34E0B`) for link arrows and the active navigation item in the light theme; retain the existing accent colour and all dark-theme values.
- Reuse one shared extruded-cell geometry and one shared edge geometry for the 37 visually identical 3D honeycomb cells; no mesh layout, material, lighting, camera or animation values are changed. Bump the 3D module cache identifier to `stage3-20261226-1`.

These changes are source-level improvements. They still require CI/deployment confirmation, a fresh Lighthouse run and visual checks in both themes and representative viewport sizes before being described as verified in production.
