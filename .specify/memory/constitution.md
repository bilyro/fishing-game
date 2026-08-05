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
Plain ES modules-free vanilla JavaScript, descriptive names, small functions, and
tuning values collected in one clearly marked config block at the top. Any player
would be able to change fish speed, catch difficulty, or round length by editing
one constant. Micro-optimizations are only permitted with a measured frame-time
problem to justify them.

## Technology Constraints

- Language: HTML5 + CSS + vanilla JavaScript (ES2020, no transpilation).
- Rendering: single `<canvas>` element, Canvas 2D context, `requestAnimationFrame`.
- Audio: Web Audio API oscillators, created lazily on first user gesture.
- Persistence: `localStorage` only, with all reads/writes wrapped in try/catch so
  the game still runs when storage is blocked (private browsing, `file://` policy).
- Target: current Chrome, Safari, Firefox, Edge. No IE, no polyfills.
- Performance budget: steady 60fps on a 5-year-old laptop; combined size of
  `index.html` + `js/*.js` under 200 KB.

## Development Workflow

- Every feature starts as a spec in `specs/<NNN-slug>/spec.md`, then a plan, then
  tasks, before any game code is written.
- The playable artifact lives at the repository root as `index.html`, with its
  logic split across plain files in `js/`, loaded in dependency order.
- Verification is manual and explicit: each task states the observable in-browser
  behavior that proves it works. Automated tests are optional for this project and
  MUST NOT introduce a toolchain that violates Principle I.
- The browser console MUST be free of errors and warnings during a full play
  session. A console error is a release blocker.

## Governance

This constitution supersedes ad-hoc preferences during planning and implementation.
Any plan that violates a principle MUST record the violation and its justification
in the plan's Complexity Tracking section, or be revised to comply. Amendments
require editing this file, bumping the version below, and noting the change in the
affected plan. Reviews verify: single-file rule, no dependencies, no console errors,
delta-time simulation.

**Version**: 1.2.0 | **Ratified**: 2026-08-04 | **Last Amended**: 2026-08-05
