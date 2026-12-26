# Website maintenance and QA — 2026-12-26

Repository: `hcomb/hcomb.github.io`  
Working branch: `maintenance/stages-1-2-4-2026-12-26`  
Scope: audit stages 1 (technical stabilization), 2 (performance/mobile foundations), and 4 (QA).

## 1. Technical stabilization

- Merged the previously pinned base stylesheet and the local visual refinements into `assets/site.css`.
- Removed the remote CSS `@import` from jsDelivr. The site now has one stylesheet source to maintain.
- Standardized the CSS, site JavaScript, and 3D module cache-busting query strings across all 18 HTML pages: `maintenance-20261226-1`.
- Updated the dynamic 3D-module URL in `assets/site.js` to use the same version.
- Removed repeated `hreflang` alternate-link triplets from the eight English internal pages. Each page now has one `uk`, one `en`, and one `x-default` alternate link.

## 2. Performance and accessibility foundations

Changes to `assets/honeycomb-3d.js`:

- Capped the 3D render loop at 30 frames per second.
- Paused continuous rendering when the 3D stage is outside the viewport.
- Paused rendering when the browser tab is hidden.
- Reduced the maximum renderer pixel ratio from 2 to 1.5 to lower GPU workload on high-density displays.
- Honoured `prefers-reduced-motion`: no continuous animation loop is started; camera changes are rendered on interaction.
- Added a text fallback if WebGL cannot be initialized.

The established visual design and honeycomb model geometry were not intentionally redesigned.

## 3. QA performed

Repository-level checks completed on this branch:

- Confirmed the 18 page URLs represented in `sitemap.xml` are present in the repository.
- Parsed local `href` and `src` references across all 18 HTML pages and checked that page routes point to the corresponding Ukrainian/English pages.
- Verified the referenced shared resources: favicon, logo, CSS, JavaScript, 3D module, both company presentation PDFs, and all four material photographs. Binary files were checked using Base64 retrieval.
- Confirmed every HTML page has exactly three unique alternate-language declarations: `uk`, `en`, and `x-default`.
- Confirmed all page-level CSS/JS/3D cache references use the same version string.
- Confirmed `robots.txt` points to the existing `sitemap.xml`.
- Confirmed `assets/site.css` no longer contains the remote base-stylesheet import.

## 4. Checks still requiring a real browser

These have **not** been measured or claimed as passed:

- Lighthouse / PageSpeed scores and Core Web Vitals.
- Actual LCP, CLS, INP, transfer sizes, and network waterfall.
- Visual layout at real mobile/tablet/desktop viewport sizes.
- Safari on iOS, Chrome on Android, and desktop browser compatibility.
- 3D interaction, GPU load, WebGL fallback, and reduced-motion behaviour on physical devices.
- Production deployment status after merge.

The 3D module still downloads Three.js and OrbitControls from jsDelivr. CDN availability and real-world loading performance need to be checked in browser testing.

## 5. Acceptance checklist for the next browser session

- [ ] Open both home pages and all material pages in desktop and mobile viewports.
- [ ] Test mobile navigation, theme switching, language links, and presentation downloads.
- [ ] Rotate the 3D model, scroll it out of view, return to it, and switch browser tabs.
- [ ] Test with the operating-system reduced-motion setting enabled.
- [ ] Run Lighthouse for Ukrainian and English home pages and one material page.
- [ ] Check the deployed pages after the branch is merged and GitHub Pages has finished publishing.

## Protected design decisions

Keep the existing engineering-focused visual identity, orange/graphite palette, honeycomb imagery, and current layout direction. Performance work should improve loading and runtime cost without replacing the approved visual concept.
