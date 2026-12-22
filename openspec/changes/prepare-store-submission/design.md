## Context

See proposal.md - Why. Phases 0-2 of `plan-ios-android-port` are done and verified on real hardware; this change picks up its Phase 3 tasks (4.1-4.5) as their own scoped change, since they're operationally distinct from the app-code work that came before (no source changes, external accounts and review processes instead). Constraints: no Apple Developer or Google Play developer account exists yet; Dockside collects and transmits no data (confirmed by the security review run earlier this session — no network calls, no analytics, no telemetry anywhere in `src/`), which simplifies the privacy policy to a short, factual statement rather than a real data-handling disclosure.

## Goals / Non-Goals

**Goals:**
- Get both apps signed, listed, and through each store's pre-release testing track.
- Produce a privacy policy that's accurate (matches what the code actually does) and durably hosted.
- Leave the signing credentials backed up somewhere that survives this machine failing.

**Non-Goals:**
- Public submission/launch itself is the last task (4.5) — this design covers getting *ready* to submit, not marketing or launch-day activity.
- No app-code changes; if store review rejects something that requires a code fix, that becomes its own follow-up change, not scope creep here.
- Not designing analytics, crash reporting, or any new data collection — the whole point of the privacy policy is that none of that exists.

## Decisions

**Privacy policy hosting: a static page on GitHub Pages (or equivalent free static host), not bundled into the app.**
Both stores require a URL, not just an in-app screen. A single static HTML page costs nothing, needs no server, and can be edited/redeployed independently of app releases. Alternative considered: a page inside the game itself (e.g. a new logbook tab) — rejected because both stores want a reachable URL to link from the listing, independent of whether someone has installed the app yet.

**Store listing assets: real device-frame screenshots captured from the same iOS Simulator / Android emulator setups already used for verification this session, not stock mockups.** The game already renders correctly in both; capturing straight from a running instance is both accurate and requires no new tooling. Feature graphic (Android-only) and descriptions are text/design work, not implementation — call out separately in tasks.md as content-writing rather than technical work.

**Signing credential backup: both the Android keystore and the iOS distribution certificate/provisioning profile get copied to at least one location outside this machine (e.g. a password manager's file storage, or an encrypted cloud backup) immediately after creation, before the first release build.** Rationale: Google enforces the same signing key for every update to a given Play listing — losing the keystore permanently orphans that listing (would require publishing under a new package name, losing all reviews/installs). iOS certificates are recoverable via Apple's own portal (regeneratable per Developer account), so the iOS side of this is a smaller risk than Android's, but backing both up together avoids a two-different-processes footgun.

**Testing track before public submission, sequential per-platform (not simultaneous), Android first.** Reasoning: Google Play's internal testing track has faster iteration (no review needed to update it) than TestFlight's external testing (which requires a lightweight Apple review even for beta builds) — validating store-listing mechanics and the signed build's real-world behavior on Android first, before repeating the same checklist on iOS, means any process mistake gets caught on the faster feedback loop first. Alternative considered: run both in parallel like Phase 0's platform-order decision — rejected specifically for this phase because the two stores' testing-track review requirements differ enough (Android: none; iOS: Apple review, can take days) that parallel work risks the iOS review clock running while an Android-side mistake is still being discovered and would need re-doing on both anyway.

## Risks / Trade-offs

- [Android keystore lost after first release] → Mitigation: task 4.3 backs it up before any release build is signed with it; verify the backup is restorable (not just copied) before proceeding to 4.4.
- [App Store or Play Store review rejects the app] → Mitigation: not preventable in advance with certainty, but both stores' common rejection reasons (broken core functionality, misleading screenshots, missing privacy disclosure) are already covered by this change's own tasks; if rejected, address the specific reviewer feedback as a fast-follow, not a full re-plan.
- [Privacy policy page goes offline/link rots after submission] → Mitigation: host it somewhere durable and free (GitHub Pages backed by a git repo, not a throwaway service) rather than optimizing for setup speed.
- [Store listing screenshots go stale after a future gameplay change] → Mitigation: out of scope for this change to solve permanently; note in tasks.md that screenshots should be revisited whenever a visually-significant change ships, same as app icons already are.

## Open Questions

- Exact screenshot device sizes required currently vary by store policy version — confirm the specific required sizes at task-4.2 time rather than locking them into this design, since store requirements change independently of this project's timeline.
