# Performance and mobile layout — 2026-12-26

Repository: `hcomb/hcomb.github.io`  
Branch: `performance/mobile-stage-2-2026-12-26`  
Scope: stage 2 — performance and responsive/mobile experience.

## Implemented

### 3D hero performance
- Removed the eager 3D module script from both homepage documents.
- The shared site script now loads the 3D module only when the hero stage approaches the viewport (`IntersectionObserver`, 180 px root margin).
- Kept the existing Three.js version and the approved 3D model; no geometry or visual concept redesign.
- Set a lower render resolution on narrow screens (maximum device pixel ratio 1.15; desktop/tablet maximum 1.5).
- Capped rendering at 24 fps on narrow screens and 30 fps elsewhere.
- Recalculates the renderer pixel ratio when the viewport changes.
- Preserved pause-on-hidden-tab, pause-offscreen, and reduced-motion handling from the previous maintenance pass.
- Added a visible text fallback when the 3D module, Three.js imports, or WebGL cannot load.

### Mobile and tablet layout
- Corrected the tablet navigation panel offset to match the 88 px header.
- Added bounded scrolling to the mobile navigation panel so it remains usable on short screens.
- Improved tap target sizes for menu, language, theme, and navigation controls.
- Added compact header sizing for narrow screens down to 320 px.
- Added momentum/contained horizontal scrolling for wide technical tables on touch devices.
- Added a consistent visible keyboard focus outline.
- Disabled hover-lift effects on devices without hover capability.

### Accessibility and navigation
- Added stable navigation IDs and `aria-controls` / `aria-expanded` attributes to all 18 HTML pages.
- Mobile navigation now closes on link selection, Escape, and outside click.
- Updated the homepage 3D stage label to describe an interactive model in the page language.
- Added high fetch priority to the material photos on material detail pages, which are visible near the top of those pages.

### Cache
- Updated CSS and JavaScript cache-busting identifiers across all 18 HTML pages to `stage2-20261226-1`.
- The lazy-loaded 3D module uses the matching stage 2 version identifier.

## Repository-level QA completed

- Fetched and inspected all 18 HTML pages.
- Verified every page has one navigation ID and one matching `aria-controls` reference.
- Verified all page-level CSS/JS/3D version references use the stage 2 cache identifier.
- Verified both homepages no longer include an eager 3D module script.
- Checked CSS brace balance and presence of the narrow-screen breakpoint, touch table scrolling, and focus-visible styling.
- Checked JavaScript brace balance and confirmed the lazy-load path, Escape handling, and outside-click handling are present.
- Checked the 3D module has balanced braces and mobile-specific render limits.

## Not measured / still requires browser testing

No claim is made that Lighthouse, Core Web Vitals, or visual viewport tests have passed. This connector session could inspect repository source but could not control a browser or measure deployed performance.

The following remain open:
- Lighthouse/PageSpeed on Ukrainian and English homepages and representative material pages.
- LCP, CLS, INP, total blocking time, transfer size, and network waterfall.
- Visual checks at 320, 360, 390, 430, 768, 1024, and wide desktop widths.
- iOS Safari and Android Chrome behaviour, including opening/closing the mobile menu and horizontal technical tables.
- Actual GPU/thermal performance and 3D interaction on a mid-range phone.
- Confirmation that the deployed GitHub Pages build has picked up the new branch after merge.

## Visual decisions protected

Keep the existing Honeycomb Structures identity, graphite/white surfaces, orange engineering accent, technical illustrations, material-page composition, and interactive honeycomb model. Performance improvements must not replace the approved visual direction.

## Follow-up fix — dark technical tables

A contrast defect was found in the material-property tables: the material-page rule set a dark cell text color, which remained active when the dark theme changed the table surface to dark.

Fixed on the stage 2 branch:
- Dark-theme table body text is now light grey with darker row dividers.
- Alternating rows use a consistent dark surface.
- Hover rows use a subtle warm dark surface and white text.
- Light-theme table styling is unchanged.
- CSS cache version was bumped to `stage2-20261226-2` across all 18 HTML pages to ensure browsers request the corrected stylesheet.


## Follow-up fix — horizontal scrolling of technical tables on phones

A second mobile defect was reported: users could not reach all columns in the mechanical-property tables.

Root cause identified in the stylesheet:
- Material detail content is laid out as a CSS grid.
- The table wrapper was a grid item without an explicit zero minimum width, so its intrinsic table width could force the grid track wider than the phone viewport.
- An earlier material-page rule also set `overflow: hidden`, which could override the intended horizontal scrolling behaviour.

Fix prepared on `fix/mobile-table-scroll-2026-12-26`:
- At widths up to 760 px, the material content grid now uses `minmax(0, 1fr)`.
- The table wrapper explicitly uses `min-width: 0`, `width: 100%`, `max-width: 100%`, and horizontal auto overflow.
- The table retains a 700 px minimum width so all technical columns remain readable and can be swiped horizontally.
- Touch momentum scrolling and contained horizontal overscroll are enabled.
- The CSS cache identifier was bumped from `stage2-20261226-2` to `stage2-20261226-3` on all 18 Ukrainian and English HTML pages.

Repository-source checks confirm the override and cache references are present. Physical iOS Safari / Android Chrome touch testing is still required before claiming the behaviour is verified on devices.
