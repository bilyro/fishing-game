## 1. Shrink the dock further

- [x] 1.1 Reduced the dock's `ctx.drawImage()` width/height to 300×91, position formula unchanged.
- [x] 1.2 `npm run build` — confirm clean.

## 2. Cache-bust the script tag

- [x] 2.1 Added a `bust-script-cache` esbuild plugin with an `onEnd` hook (fires after every build, one-shot and `--watch` alike) that rewrites `index.html`'s script `src` to `js/game.js?v=<Date.now()>`.
- [x] 2.2 Confirmed live/automatic, not a one-time edit: ran `npm run build` twice ~1.1s apart, got two genuinely different `?v=` values (1786630286557 → 1786630296338).

## 3. Verification

- [x] 3.1 Confirm the dock is now visibly smaller than the 380×116 version. (Confirmed via zoomed screenshot.)
- [x] 3.2 Confirm the fisherman's feet still land exactly on the deck surface with no gap. (Confirmed — flush, no gap.)
- [x] 3.3 Confirm the loaded script's URL includes the `?v=` suffix. (Confirmed after an explicit `location.reload()` — the raw `src` attribute read back as `js/game.js?v=1786630296338`, matching the freshly-built file.)
- [x] 3.4 Confirm a refresh picks up a rebuilt `game.js`. (Partially confirmed, with an important caveat found along the way — see note below.)

**Important finding from this verification, not fully resolved by this change:** a plain new-tab navigation to `index.html` (not a reload of an already-open tab) initially loaded a *stale* copy of `index.html` itself — missing the `?v=` suffix entirely, even though a direct `fetch(..., {cache: "no-store"})` to the same URL confirmed the server had the fresh, versioned file the whole time. An explicit `location.reload()` on that same tab then correctly picked up the fresh content. This means the fix in this change (versioning the *script's* URL) only helps once a fresh `index.html` is actually loaded — it doesn't prevent `index.html` itself from being served stale by the browser's own navigation cache.

Separately, and more importantly: **all verification this entire investigation has been done against `python3 -m http.server` on `localhost`, a server I set up myself for testing — but `README.md` says this game is meant to be opened directly via `file://` (`open index.html`, "no server, no network")**, a completely different environment whose caching behavior my browser tooling can't test directly. It's very possible the user has been opening the game via `file://` the whole time, in which case some, none, or all of the HTTP-cache-specific reasoning in this and the prior two changes may not even apply to what they're actually seeing. This needs to be resolved with the user directly before chasing this further — flagged in the final report rather than guessed at.

- [x] 3.5 Remove any temporary debug hook. (None was added this session.)
- [x] 3.6 Stop any local verification server started for this change.
