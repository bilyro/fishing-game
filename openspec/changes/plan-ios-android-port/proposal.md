## Why

Dockside is currently a browser-only game (`index.html` + `js/game.js`, static assets, `localStorage` save). The user wants it playable as a real iOS and Android app (installable, app-store-distributable), not just a mobile-web page. Getting there touches packaging, input, storage, and platform policy in ways worth planning deliberately before any code changes — this change is that plan only. No implementation happens in this change.

## What Changes

- Document a recommended packaging strategy (wrap the existing web build natively vs. rewrite) with rationale.
- Inventory every part of the current codebase that already works cross-platform vs. needs adaptation for a native mobile shell (input, audio, storage, viewport/orientation, performance).
- Lay out a phased roadmap (proof-of-concept shell → platform adaptations → store-readiness → submission) so future `/opsx:propose` changes can be scoped against it.
- No source files, assets, or build config change in this proposal — planning artifacts only (`proposal.md`, `design.md`, `tasks.md`).

## Capabilities

### New Capabilities
(none — a planning document produces no runtime behavior)

### Modified Capabilities
(none)

## Impact

- No code, asset, or dependency changes.
- Adds planning artifacts under `openspec/changes/plan-ios-android-port/`.
- Sets direction for future changes (e.g. a later `add-capacitor-shell` or `mobile-touch-polish` change) — this proposal doesn't implement them.
