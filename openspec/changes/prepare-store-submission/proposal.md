## Why

Dockside already runs correctly as a wrapped native app on both iOS (verified on a physical iPhone) and Android (verified on emulator) — `plan-ios-android-port`'s Phases 0-2 are done. Nothing left in that change is app behavior; every remaining task is the business/operational work required to actually publish to the App Store and Google Play (developer accounts, signing, store listings, a privacy policy, review). None of that has been started, and it's the only thing standing between "the app works" and "the app is downloadable by anyone."

## What Changes

- Write a privacy policy page stating Dockside collects no data beyond the local save (required by both stores even though it's already true in code — nothing currently publishes this statement).
- Produce store listing assets for both platforms: screenshots at each required device size, short and long descriptions, Android's feature graphic, and the age-rating/content questionnaire.
- Set up release signing: an Android keystore, and an iOS distribution certificate + provisioning profile — plus a durable backup plan for both (losing the Android keystore permanently blocks future updates to the same listing).
- Run each app through its store's pre-release testing track (Google Play internal testing, Apple TestFlight) before requesting public review.
- Submit both apps for public review and publish.

This proposal is planning/checklist-only — no game code changes. It does not touch `src/`, `js/game.js`, or the native `ios/`/`android/` projects; it produces external artifacts (a hosted privacy policy page, store listing content, signing credentials) and walks two external review processes.

## Capabilities

No spec-level behavior changes — this is store/business process work, not application behavior. `skip_specs: true` is set in this change's `.openspec.yaml`.

### New Capabilities
(none)

### Modified Capabilities
(none)

## Impact

- **New external artifacts**: a hosted privacy policy page (needs a URL — likely a simple static page, e.g. on the same host as any web build of the game, or a free static host), store listing copy/screenshots for both stores, an Android keystore file, an iOS distribution certificate + provisioning profile.
- **Accounts required**: Apple Developer Program ($99/year) and Google Play Developer ($25 one-time) — neither is currently set up; both are prerequisites before signing/submission can proceed.
- **No source changes**: `src/`, `js/game.js`, `ios/`, `android/` are unaffected by this change itself, though the existing native projects are what gets signed and submitted.
- **Risk**: losing the Android keystore after the first release permanently blocks updating that store listing (Google enforces the same signing key for all updates to one app) — the backup step in task 4.3 exists specifically to prevent this.
