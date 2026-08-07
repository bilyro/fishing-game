# Feature backlog

Ideas from a competitive-research pass (2026-08-06), not yet built. Two earlier
recommendations from a prior pass — an unlockable second zone and a personal
records screen — already shipped as the Deep Channel and the logbook's
Achievements tab, so they're not repeated here.

## Ranked ideas

1. **Stacking rare-variant traits, beyond a single "golden" flag** — roll 2-3
   independent small-chance traits (size/color/behavior variants) that can
   combine on one fish, each with its own visual tell. Mirrors Fisch's
   mutation system (Shiny/Sparkling/Albino/Darkened, stackable). Small-medium
   effort — same shape as the existing golden mechanic in `spawn.js`/`config.js`.

2. **A real daily streak**, separate from the existing per-page-load session
   challenges — keyed off the `lastPlayed` timestamp already saved, paying an
   escalating coin bonus, forgiving of one missed day rather than resetting
   hard. The most consistently cited retention mechanic across the genre.
   Small effort, self-contained — pure date math against data already
   persisted, no network needed.

3. **A depth/rarity ladder instead of one Deep Channel** — restructure the
   unlock as tier 1 of N (Tiny Fishing's legendary fish sit at 4 separate
   depth bands, not one unlock), so there's always a next zone to save
   toward. Medium effort — touches the spawn/rarity tables more broadly than
   a one-off unlock did.

4. **Achievement categories** — group the 25 achievements into labeled
   tracks (Catches / Records / Collection / Mastery) instead of one flat
   grid, for scannability and to signal there's a track left to finish.
   Small effort — metadata plus a filter, no new game logic.

5. **Light gear→skill prerequisites** — a build-order decision instead of
   every upgrade being independently additive (e.g. a skill needs a minimum
   gear level to unlock). Medium effort — touches shop/economy balance
   assumptions, needs care.

6. **A shareable "catch card"** for a best trophy/golden catch — a dedicated
   showcase screen, satisfying the same impulse as an online leaderboard
   with zero network calls. Small effort, purely additive UI.

7. **Weather beyond day/night** — storms/fog temporarily shifting bite rate
   or visibility, reusing the day/night plumbing that already exists.
   Small-medium effort.

## Top pick

**#2, the daily streak.** Cheapest and lowest-risk of the list, the most
evidenced retention lever in the research, and fits the project's no-network
constitution perfectly since it's just math against a timestamp already
saved.
