## Context

See `proposal.md` - Why. `esbuild.config.js` is a plain Node script (not a bundler plugin pipeline) that currently only calls `esbuild.build()`/`esbuild.context().watch()` and writes `js/game.js`. `index.html` is static, untouched by the build, with a single fixed `<script src="js/game.js"></script>` tag. `shrink-dock-and-fix-asset-caching` already established the pattern this should follow: one shared version value, applied automatically, nothing for a human (or a future session) to remember to bump.

## Goals / Non-Goals

**Goals:**
- After every `npm run build`, `index.html`'s script tag points at a URL that's guaranteed different from whatever the browser may have cached before — closing the one remaining place a stale cache can hide.
- Pick a dock size smaller than 380×116, closer to the original 300-wide footprint, now that the image itself has no wasted padding to compensate for.

**Non-Goals:**
- Not changing how `js/game.js` itself is generated or bundled — only how `index.html` references it.
- Not adding a general asset-hashing/manifest system — a simple rewritten query string on the one HTML file is enough for this project's single-entry-point structure.

## Decisions

- **Rewrite `index.html` in place as a post-build step in `esbuild.config.js`**, replacing `src="js/game.js"` (optionally already carrying an old `?v=...`) with `src="js/game.js?v=<Date.now()>"`, using a simple string replace on the committed `index.html`. This runs after `esbuild.build()` (or on each rebuild in `--watch` mode), so every local build and every deploy of this file always carries a fresh version automatically — the same "nothing to remember" principle as the image fix, just one file up.
  - Alternative considered: a `<meta http-equiv="Cache-Control">` tag or server-side cache headers. Rejected — meta cache-control tags aren't reliably respected by browsers for script fetch decisions, and this project's "server" during development is a plain `python -m http.server` with no custom header support; the fix needs to live in project files, not server configuration that won't travel with the project.
  - Alternative considered: hand-bumping a version number in `index.html` on every change. Rejected for the same reason a manual per-file image version was rejected earlier — it's exactly the class of "forgot to do it" bug this whole investigation traces back to.
- **New dock target size: 300×91** (same 3.29:1 content aspect ratio), close to the dock's original nominal 300-wide footprint from before any of this session's resizing — now genuinely filling that footprint with real content instead of ~60% of it being wasted padding. Given the user may not have actually seen the 380×116 version yet (if the script-caching bug means they were still looking at the 480×146 build when reporting "still too big"), this is a reasonable, conservative landing point rather than chasing a moving target — easy to adjust again once genuinely visible.

## Risks / Trade-offs

- [Risk] String-replacing `index.html`'s script tag on every build makes that file change on every single build, even when nothing else did — will show up as a diff (`js/game.js?v=...`) in version control on every commit that touches the build → Mitigation: expected and acceptable; the alternative (stale scripts silently shipping) is the actual problem this project has been fighting all session.
- [Risk] If the "still too big"/"still flying" reports were actually about the stale 480×146 build rather than genuine feedback on 380×116, landing on 300×91 might now read as too small again once the script-cache fix actually takes effect → Mitigation: explicitly flagged above; verify fresh after this ships and adjust immediately rather than assuming 300×91 is final.
