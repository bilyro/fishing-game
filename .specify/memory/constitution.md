# Fishing Mini-Game Constitution

## Core Principles

### I. Zero-Install, Single Artifact
The game MUST run by opening one HTML file directly from disk (`file://`) in any
modern browser. No build step, no bundler, no package manager, no dev server, no
network requests at runtime. All CSS, JavaScript, and art assets are inlined or
generated procedurally in-page. If a change would require a build tool to run the
game, the change is rejected.

### II. No External Dependencies
No third-party libraries, frameworks, CDNs, web fonts, or binary asset files.
Rendering uses Canvas 2D; audio uses the Web Audio API with synthesized tones;
graphics are drawn with code. This keeps the artifact self-contained, auditable,
and immune to link rot.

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
- Performance budget: steady 60fps on a 5-year-old laptop; total file under 200 KB.

## Development Workflow

- Every feature starts as a spec in `specs/<NNN-slug>/spec.md`, then a plan, then
  tasks, before any game code is written.
- The playable artifact lives at the repository root as `index.html`.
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

**Version**: 1.0.0 | **Ratified**: 2026-08-04 | **Last Amended**: 2026-08-04
