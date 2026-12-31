// Just enough of a browser for modules that look at one while loading.
const store = new Map<string, string>(), g = globalThis as Record<string, unknown>;
g.window = Object.assign(globalThis, {
  matchMedia: () => ({ matches: false }), addEventListener: () => {}, devicePixelRatio: 1,
  localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } }
});
const pen: unknown = new Proxy(() => pen, { get: (_, k) => k === "measureText" ? () => ({ width: 10 }) : k === Symbol.toPrimitive ? () => 1 : pen, set: () => true });
g.document = { getElementById: () => ({ getContext: () => pen, width: 1, height: 1 }), createElement: () => ({ getContext: () => pen }), addEventListener: () => {} };
