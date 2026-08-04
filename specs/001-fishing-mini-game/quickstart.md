# Quickstart & Manual Verification: Fishing Mini-Game

## Run it

```bash
open /Users/roman/fishing-game/index.html      # macOS
# or drag index.html onto any browser window
```

No install, no server, no network. Works over `file://`.

## Controls

| Input | Effect |
|-------|--------|
| **Space** / **click** / **tap** | Cast, set the hook, reel (context-sensitive) |
| **↑ / ↓** or hold while waiting | Raise or lower the hook's depth |
| **M** | Toggle mute |

## Verification pass

Run this after any change. Each row cites the acceptance scenario it proves.

| # | Do this | Expect | Covers |
|---|---------|--------|--------|
| 1 | Open the file, press Space at the title | Round starts, timer counts down from 90 | US2-1 |
| 2 | Press Space | Line arcs out, hook enters water and sinks | US1-1 |
| 3 | Hold ↓ then ↑ while waiting | Hook depth follows, fish react to the new depth | FR-003 |
| 4 | Wait for a fish to approach and bite | Bobber dips, "FISH ON!" flashes, blip sound plays | US1-2 |
| 5 | Press Space during the flash | Reel bar appears with a moving target zone | US1-3 |
| 6 | Deliberately ignore a bite | Fish escapes, "It got away…", back to idle, score unchanged | US1-4 |
| 7 | Hold/release to keep the marker in the zone | Catch meter fills; on full, catch banner + score rises | US1-5 |
| 8 | Deliberately keep the marker out of the zone | Strain meter fills; on full, "Line snapped!", no points | US1-6 |
| 9 | Press Space with the hook in empty water | "Nothing there…", returns to idle, no points | Edge case |
| 10 | Mash Space rapidly through a whole catch | No double-cast, no skipped state, no console error | Edge case |
| 11 | Switch to another tab for 10s, come back | Timer did not drain while hidden; "PAUSED" was shown | FR-017 |
| 12 | Play until the timer hits 0 while idle | Summary appears immediately | US2-2 |
| 13 | Play until the timer hits 0 mid-reel | Reel finishes and resolves, *then* the summary appears | US2-3 |
| 14 | Press Space on the summary | Score 0, timer 90, castable again — no page reload | US2-4 |
| 15 | Beat your previous best | Summary marks it as a new record | US2-5 |
| 16 | Close the tab, reopen the file | Best score still shown | SC-006 |
| 17 | Play several rounds | ≥4 distinct catch types, rare ones rarer and harder | US3-1/2 |
| 18 | Land a boot or a can | Banner says junk, score does not increase | US3-3 |
| 19 | Resize the window narrow (≈360px) and wide | Scene letterboxes, HUD stays legible, nothing clipped | SC-007 |
| 20 | Keep the console open for a whole round | Zero errors, zero warnings | SC-002 |
| 21 | Press M | Audio cues stop; press again, they return | FR-018 |

## Tuning

Every number that changes feel lives in the `CONFIG` object at the top of the
inline script — round length, sink speed, bite radius, reaction window, reel
gravity, and the `SPECIES` table. Change one value, reload, play. Set
`CONFIG.SEED` to a fixed number to replay an identical fish population.
