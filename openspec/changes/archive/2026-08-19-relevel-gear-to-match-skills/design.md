## Context

`UPGRADES` (gear) and `SKILLS` (abilities) already share one shape:
`N_COSTS` array + `MAX_LEVEL`/`SKILL_MAX_LEVEL` derived as `.length` +
a `detail: lv => ...` display formula per item, with the shop card's
level-pip row already parametrized off the derived max (no hardcoded
pip count anywhere). `reprice-shop-and-skill-levels` already proved
this shape extends cleanly from 3→5 levels for abilities, including
the "centralize a duplicated magic number into a named constant used
by both the tooltip and the mechanic" pattern (`TROPHY_PCT_PER_LEVEL`,
`HAUL_PCT_PER_LEVEL`, `GRIP_SAVES`). This change applies the exact
same treatment to gear.

Gear's mechanic reads (`gear.ts`) already pull the raw magic number
directly from a formula gated on `lvl("hook")` etc. — e.g.
`Math.min(0.62, w * (1 + 0.09 * lvl("hook")))` — while `config.ts`'s
`detail` text independently hardcodes the same `9` as a percent. Nothing
here is disabled/broken like Iron Grip's saves-per-level was; it's the
same "two copies of one number, currently in sync by discipline, not by
construction" risk abilities had.

## Goals

- Gear reaches 5 levels, matching abilities' level count.
- Each stat's max effect at level 5 equals today's max effect at level
  4 — more granularity, not a different power ceiling (same principle
  used for abilities).
- Gear's total cost to max rises ~2.4x, matching abilities' own
  increase in both magnitude and growth-curve shape.
- Every per-level formula has exactly one source of truth (a named
  constant), read by both the tooltip and the mechanic.

## Non-Goals

- No change to which stat each gear item affects, or to gear's role
  split (gear = permanent number-shift, skills = passive behavior) —
  purely a re-leveling + repricing pass.
- No change to abilities (`SKILLS`) — already done.
- No change to `MAX_LEVEL`'s derivation or any UI layout constant.

## Decisions

- **`UPGRADE_COSTS = [500, 950, 1800, 3400, 6500]`** (was
  `[250, 600, 1400, 3200]`, total 5450). New total 13150, a ~2.41x
  increase — matches abilities' own ~2.39x (`2400` → `5740`) both in
  magnitude and in per-step growth ratio (~1.89–1.91x per step here,
  vs. abilities' ~1.87–1.91x).

- **Per-level constants**, each replacing a magic number currently
  duplicated between `config.ts`'s `detail` text and `gear.ts`'s
  mechanic, chosen so `5 × new = 4 × old` (level-5 max equals today's
  level-4 max) for the additive ones, and so `new_base^5 = old_base^4`
  (same cumulative multiplier at max level) for the two multiplicative
  decay ones (line's grip decay, lure's interest-delay decay):

  | Constant | Old (×4 or ^4) | New (×5 or ^5) | Max effect (unchanged) |
  |---|---|---|---|
  | `HOOK_PCT_PER_LEVEL` | 0.09 | 0.072 | +36% zone width |
  | `LINE_GRIP_DECAY_PER_LEVEL` | 0.87 | 0.8946 | ×0.5729 grip multiplier (tooltip: "-43% strain", verified live) |
  | `REEL_PCT_PER_LEVEL` | 0.13 | 0.104 | +52% pull |
  | `LURE_RADIUS_PCT_PER_LEVEL` | 0.16 | 0.128 | +64% bite radius |
  | `LURE_DELAY_DECAY_PER_LEVEL` | 0.90 | 0.9192 | ×0.6561 interest delay |
  | `NERVE_SEC_PER_LEVEL` | 0.18 | 0.144 | +0.72s react window |
  | `BAIT_PCT_PER_LEVEL` | 0.07 | 0.056 | +28pp bite chance |

  (`LURE_DELAY_DECAY_PER_LEVEL`'s exact value is `0.90^4` taken to the
  `1/5` power ≈ 0.9192; `LINE_GRIP_DECAY_PER_LEVEL`'s is `0.87^4`
  taken to the `1/5` power ≈ 0.8946 — both verified by direct
  computation, not hand-rounded, so the level-5 cumulative multiplier
  matches today's level-4 one to 3+ significant figures.)

- **Both reads of each constant** (the `detail` formula in `config.ts`
  and the corresponding line in the `gear` object in `gear.ts`) import
  and use the same exported constant — no separate hardcoded copy
  survives in either file.

## Risks / Trade-offs

- **Six gear items × a higher per-item total (13150 vs. 5450) is a
  much bigger aggregate economy shift than abilities' repricing was**
  (4 items × increase) — maxing every piece of gear now costs ~78,900
  coins total vs. ~32,700 before. This is the explicit, requested
  scope (levels *and* prices, matching abilities' treatment), not an
  oversight, but worth stating plainly given how large the compounded
  total is.
- **The two multiplicative decay constants (line, lure-delay) are
  irrational-looking numbers** (0.8946, 0.9192) rather than clean
  round ones — a direct consequence of solving for "same cumulative
  effect at a different level count," same as abilities' constants
  weren't perfectly round either. Precision over prettiness, consistent
  with how the prior fixes in this session have preferred verified
  numbers over convenient ones.
