/* Import first: the same clock and the same dice every time, for a test that plays whole rounds. */
const NOW = Number(process.env.STEADY ?? 1767268800000), Real = Date;
let dice = NOW % 233280;
Math.random = () => (dice = (dice * 9301 + 49297) % 233280) / 233280;
globalThis.Date = class extends Real {
  constructor(...a: unknown[]) { super(...(a.length ? a : [NOW]) as [number]); }
  static override now(): number { return NOW; }
} as DateConstructor;
export {};
