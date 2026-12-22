## 1. Move the chips

- [x] 1.1 Changed `CHAL_CHIP.y` from `186` to `330`, updated the comment above it to explain the new gap-based reasoning.
- [x] 1.2 `npm run build` — confirm clean.

## 2. Verification

- [x] 2.1 Visual check: no overlap with fisherman or dock. (Confirmed — chips sit cleanly below both, in open water.)
- [x] 2.2 Confirm clear of the steering pad. (Confirmed via forced `"waiting"` phase — comfortable gap between the chip stack and the pad, no overlap.)
- [x] 2.3 Confirm both chips fully visible. (Confirmed — both render fully on screen, not clipped.)
- [x] 2.4 Remove any temporary debug hook.
- [x] 2.5 Stop any local verification server started for this change.
