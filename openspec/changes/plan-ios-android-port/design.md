## Context

Dockside is a dependency-light TypeScript canvas game: `esbuild.config.js` bundles `src/*.ts` into `js/game.js`, loaded by a static `index.html`. There's no server, no framework, no build-time coupling to "the browser" beyond a handful of web APIs. Relevant existing behavior (see proposal.md for why this matters):

- **Input** (`src/input.ts`, `src/boot.ts`): already unified on Pointer Events (`pointerdown`/`pointerup`), not mouse-only. A four-way on-screen steering pad (`PAD`, `PAD_BUTTONS`) mirrors the keyboard steering keys and is sized off the live view scale specifically to clear Apple's 44px / Android's 48px touch-target minimums (see the comment at `input.ts:22`). Keyboard handling exists alongside it, not instead of it.
- **Audio** (`src/audio.ts`): a single `AudioContext` created lazily on first user gesture, exactly the pattern WebViews (not just browsers) require to avoid silent/blocked audio.
- **Rendering** (`src/boot.ts` `resize()`): reads `window.devicePixelRatio`, listens for both `resize` and `orientationchange`, and best-effort calls `screen.orientation.lock()` (`boot.ts:48-60`), noting in its own comment that most browsers refuse this outside fullscreen — a constraint a native shell removes.
- **Persistence** (`src/storage.ts`): a single guarded `localStorage` read/write (`SAVE_KEY = "fishing.save"`), already defensive about the store throwing or being unavailable, with full validation of whatever comes back out (never trusts the blob).
- **No network calls, no accounts, no IAP, no ads anywhere in `src/`.** The entire game is self-contained static assets + local save state.

This is, in short, about as friendly a starting point for native packaging as a canvas game gets — most of the "make it feel native" work is already done for mobile-web. What's missing is the app-store shell around it.

## Goals / Non-Goals

**Goals:**
- Pick a packaging approach and justify it against this codebase specifically (not a generic "how to mobile-ify a web app" survey).
- Enumerate concretely what has to change vs. what already works, file by file where it matters.
- Produce a phased roadmap other future changes can be scoped against, with an honest sense of effort per phase.

**Non-Goals:**
- Not deciding monetization, analytics, or push notifications — none exist today and none are assumed here.
- Not producing App Store / Play Store marketing assets (screenshots, descriptions) — that's a store-readiness task, listed but not done here.
- Not writing any Capacitor/Cordova config, `Info.plist`, `AndroidManifest.xml`, or native code — this is planning only.

## Decisions

**Wrap the existing web build with Capacitor, don't rewrite.** Dockside has zero DOM framework dependency and zero server dependency — it's a canvas + a bit of HUD DOM, output as static files. That's exactly the shape Capacitor targets: it takes a `dist`-style web build (here, `index.html` + `js/game.js` + `assets/`) and wraps it in a thin native WebView shell per platform, while exposing native APIs (haptics, status bar, safe-area insets, app icons/splash, back-button events) as JS plugins called from the same TypeScript codebase. Alternatives considered:
- **Cordova**: same category as Capacitor (WebView wrapper) but older, smaller plugin ecosystem, weaker iOS tooling. Capacitor is its effective successor; no reason to pick the older one on a new integration.
- **React Native / Flutter (rewrite the renderer natively)**: would mean re-implementing the entire canvas 2D game (`render-scene.ts`, `render-creatures.ts`, `render-hud.ts`, `render-panels.ts` — the bulk of `src/`) in a different rendering model. Massive scope increase for no player-visible benefit, since the game has no need for native-only UI chrome.
- **Ship as a PWA only, no app-store presence**: cheapest option, but iOS PWA install has no App Store discoverability and historically flaky persistence guarantees for `localStorage`/IndexedDB (iOS has been known to evict PWA storage after inactivity) — undermines the "keep your save" promise `storage.ts` already works hard to honor. Doesn't satisfy "playable on iOS and Android" the way the user means it (an installable app).

**Treat this as additive packaging, not a rewrite of `src/`.** The TypeScript game logic, rendering, and asset pipeline stay exactly as they are; `esbuild.config.js`'s output becomes the "web asset" Capacitor copies into each native project. Platform-specific concerns get isolated into small, additive changes (a capability check here, a plugin call there), not scattered rewrites of existing rendering/input/audio code that already works.

**Sequence platform-specific polish after a working bare shell, not before.** Get `npx cap add ios && npx cap add android` producing a launchable app first (even with rough edges), then iterate on safe-area insets, back-button handling, and store assets against a real running app instead of guessing blind.

## Risks / Trade-offs

- [Risk] iOS requires a Mac + Xcode + a paid Apple Developer account ($99/yr) to build, sign, and submit — there's no way around this even with Capacitor. → Mitigation: none technical; this is a cost/access constraint to flag to the user before Phase 3 (see tasks.md), not solve in code.
- [Risk] Canvas 2D performance on low-end Android devices is untested — the game has only run in desktop/mobile-web browsers so far. → Mitigation: Phase 2 includes an explicit on-device performance pass (frame time under load, e.g. many fish + splash particles at once) before assuming parity with desktop.
- [Risk] `screen.orientation.lock()` is currently best-effort and silently fails outside fullscreen (`boot.ts:48-60`'s own comment). A native shell can enforce orientation at the OS level instead (`Info.plist`/`AndroidManifest.xml` orientation flags), which is stronger than the current web-only attempt but is a platform-config change, not a `src/` change — worth calling out so it isn't missed as "already handled" during implementation. → Mitigation: tracked explicitly as its own task in Phase 2, not assumed to be free.
- [Risk] Android's hardware/gesture back button has no equivalent in the current input model (`input.ts` has no concept of a "back" action) and Capacitor surfaces it as a JS event that, unhandled, exits the app immediately — including mid-round or mid-shop. → Mitigation: Phase 2 task to map back-button to the same "close panel / confirm before exiting a round" behavior a pause menu would need, rather than leaving it as a raw app-exit.
- [Trade-off] `localStorage` inside a Capacitor WebView is generally reliable (unlike Safari's PWA storage eviction), but Capacitor's `Preferences` plugin (native key-value storage) is more robust for a "never lose your save" guarantee. → Deferred, not forced: `storage.ts`'s existing guarded read/write can ship unchanged for the first native build; migrating to `Preferences` is listed as an optional Phase 2/3 hardening task, not a blocker, since `localStorage` inside a WebView is a real (if slightly weaker) persistence layer, not a no-op.

## Open Questions

- ~~Target one platform first or both in parallel?~~ Resolved in Phase 0 (tasks.md 1.2): both in parallel — the user already has a Mac with Xcode.
- Whether to keep the game free with no monetization, or revisit ads/IAP once it's store-listed — irrelevant to this plan (nothing here assumes either) and safely deferred until after launch.

## Addendum — Phase 0 findings (research-verified, not just carried over from the Decisions above)

- Capacitor is now at **8.4/8.5**, requiring **Node.js 22+**, **Xcode 26.0+**, and **Android Studio 2025.2.1+** (or standalone SDK cmdline-tools). None of these are confirmed installed yet — verifying them is Phase 1's first task (tasks.md 2.0), since the plan can't assume the tooling floor is already met just because a Mac with *some* Xcode version is on hand.
- Confirmed directly (not assumed): Capacitor's `webDir` requirement is genuinely just "a folder containing `index.html`" — it does not inspect or care which bundler produced it. This project's `esbuild` output needs no restructuring to become a valid `webDir`.
- The `localStorage` risk noted above is stronger than originally framed: iOS/Android WebViews can reclaim `localStorage` under storage pressure or long inactivity, and Capacitor's own docs recommend `@capacitor/preferences` over raw `localStorage` for anything that must reliably survive — this upgrades Phase 2 task 3.7 from "optional hardening" to "worth doing before a real release," even though it's still not a Phase 1 blocker.
