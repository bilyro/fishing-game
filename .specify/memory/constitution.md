# Fishing Mini-Game Constitution

## Core Principles

### I. Zero-Install, Single Artifact
The game MUST run by opening `index.html` directly from disk (`file://`) in any
modern browser, with its `js/` folder sitting alongside it. No build step, no
bundler, no package manager, no dev server, no network requests at runtime. CSS
and art assets are inlined or generated procedurally in-page. JavaScript lives in
plain, dependency-ordered files under `js/`, loaded only via `<script src="js/...">`
tags — never `fetch`, `import`, `type="module"`, or a data-URI — because every
major browser permits relative `file://` script loading (unlike `fetch`/XHR),
so double-clicking the file is still enough to play. If a change would require a
build tool to run the game, or would need the page served over `http(s)://` to
load at all, the change is rejected.

**Amendment (v1.2.0)**: "single artifact" means one directory checked out
together, not literally one file. The inline script was split into plain
global-scope files under `js/` for readability (Principle V) as the file grew —
this adds no build step, no module system, and no network dependency, so the
zero-install guarantee is unchanged. CSS stays inlined in `index.html`.

**Amendment (v1.3.0)**: the *source* is TypeScript under `src/`, compiled to the
committed, plain-JS `js/game.js` that `index.html` actually loads — build tooling
is a development-time concern only and changes nothing about *playing* the game.
`js/game.js` is generated, never hand-edited, and is committed to the repo
precisely so this principle keeps holding at runtime: cloning the repo and
double-clicking `index.html` still needs no install and makes no network
request, ES modules included — `import`/`type="module"` remain banned for what
the browser actually loads, since ES module resolution is blocked over `file://`
in every major browser, which is exactly the failure this principle exists to
prevent. Editing the game now needs Node and `npm install` (TypeScript, and a
bundler to fold `src/`'s real ES modules into that one committed file) — the
first toolchain this project has ever needed — but that cost is paid by the
person changing the code, never by the person opening the file to play it.

### II. No External Dependencies
No third-party libraries, frameworks, CDNs, web fonts, or binary asset files.
Rendering uses Canvas 2D; audio uses the Web Audio API with synthesized tones;
graphics are drawn with code. This keeps the artifact self-contained, auditable,
and immune to link rot.

**Amendment (v1.1.0)**: third-party *vector path data* may be inlined as source,
under three conditions, all of which must hold:

1. **Licence**: public domain or CC0 only. No share-alike, no attribution-required
   licence may bind the project. The licence MUST be recorded in a comment beside
   the data, with its origin, even when the licence asks for nothing.
2. **Form**: path data only, pasted into the source as text and drawn through
   `Path2D`. No image file, no `<img>`, no data-URI bitmap, no fetch. The single
   `index.html` remains the whole artifact and nothing loads asynchronously.
3. **Scope**: scenery and decoration only. Every *creature* stays procedurally
   drawn, because their art is generated from the same shape functions that
   produce their shadows, scale them by weight, and animate them — a static sprite
   cannot do any of that, and the two would drift apart.

This was adopted deliberately: the alternative was hand-drawing weed beds that
were visibly worse, and the rejected option — sprite sheets for the fish — would
have cost the swimming animation, the weight-scaled sizing and the shadow system.

**Amendment (v2.0.0)**: three.js (MIT) is the one permitted runtime library. It is
bundled into the committed `js/game.js` with its licence notice, pinned by
`package-lock.json`, and never loaded from a CDN. The lake is drawn in 3D with it;
HUD, menus and input stay Canvas 2D. Every model, creatures and scenery alike, is
built in code, so the ban on image, model and audio files stands without
exception. Any further library needs its own amendment.

### III. Playable in Sixty Seconds
A first-time player MUST be able to understand the goal and complete a full
catch attempt within one minute, with on-screen instruction only — no manual,
no tutorial gate. Controls are limited to a single primary input (Space / click /
tap) so the game works on desktop and touch without separate control schemes.

### IV. Deterministic, Inspectable State
Game logic is a state machine with explicitly named states and pure transition
rules; rendering reads state and never mutates it. Randomness flows through one
seedable helper so any run can be reproduced when diagnosing a bug. Simulation
advances on delta time, not frame count, so behavior is identical at 30fps and
144fps.

### V. Readable Over Clever
Descriptive names, small functions, and tuning values collected in one clearly
marked config block at the top. Any player would be able to change fish speed,
catch difficulty, or round length by editing one constant. Micro-optimizations
are only permitted with a measured frame-time problem to justify them.

**Amendment (v1.3.0)**: source files under `src/` are real TypeScript ES
modules — explicit `import`/`export`, not implicit global-scope sharing — since
that is what makes a multi-file codebase this size actually readable and
type-checked. The "ES modules-free" language above described the *compiled
output*, `js/game.js`, which is still one plain, global-scope, dependency-free
script; it never described the source.

## Technology Constraints

- Language: TypeScript (source, under `src/`) compiled to HTML5 + CSS + plain
  JavaScript (runtime, `index.html` + `js/game.js`), ES2020 target, no polyfills.
- Rendering: a WebGL 2 `<canvas>` for the lake under a Canvas 2D one for HUD and
  input, both driven by one `requestAnimationFrame` loop.
- Audio: Web Audio API oscillators, created lazily on first user gesture.
- Persistence: `localStorage` only, with all reads/writes wrapped in try/catch so
  the game still runs when storage is blocked (private browsing, `file://` policy).
- Target: current Chrome, Safari, Firefox, Edge. No IE.
- Performance budget: steady 60fps on a 5-year-old laptop; combined size of
  `index.html` + `js/game.js` under 200 KB.
- Dev toolchain (never shipped, never required to play): Node + `npm install`,
  TypeScript, and a bundler to compile `src/*.ts` into the single committed
  `js/game.js`. This is the one exception to Principle II's "no dependencies" —
  scoped explicitly to development, not to the artifact anyone else runs.

## Development Workflow

- Every feature starts as a spec in `specs/<NNN-slug>/spec.md`, then a plan, then
  tasks, before any game code is written.
- The playable artifact lives at the repository root as `index.html` plus the
  single generated `js/game.js`. The editable source lives in `src/`, as real
  TypeScript ES modules, built by `npm run build` into that one committed file —
  `js/game.js` is never hand-edited, and a change to `src/` is not done until
  the build has been re-run and its output committed alongside it.
- Verification is manual and explicit: each task states the observable in-browser
  behavior that proves it works. Automated tests are optional for this project and
  MUST NOT introduce a toolchain that changes what the *player* needs to run it.
- The browser console MUST be free of errors and warnings during a full play
  session. A console error is a release blocker. `tsc`'s type-checker running
  clean is a build blocker, same standing as a console error.

## Governance

This constitution supersedes ad-hoc preferences during planning and implementation.
Any plan that violates a principle MUST record the violation and its justification
in the plan's Complexity Tracking section, or be revised to comply. Amendments
require editing this file, bumping the version below, and noting the change in the
affected plan. Reviews verify: the artifact still opens from disk with zero
install, no runtime downloads, no console errors, `tsc` clean, delta-time
simulation.

**Version**: 2.0.0 | **Ratified**: 2026-08-04 | **Last Amended**: 2026-12-22
