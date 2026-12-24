/* -------------------------------- STEPS ----------------------------------
   Scenery is slow to build, so each builder is a generator that pauses
   between parts. The title screen runs a few parts a frame ahead of time;
   a place that is needed sooner finishes whatever is left on the spot.     */

export type Steps<T> = Generator<void, T, void>;

export function finish<T>(g: Steps<T>): T {
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}

/** Things built once per key, either ahead of time in steps or when asked for. */
export class Built<K extends string, T> {
  private done = new Map<K, T>();
  private going = new Map<K, Steps<T>>();

  constructor(private make: (key: K) => Steps<T>) {}

  private start(key: K): Steps<T> {
    let g = this.going.get(key);
    if (!g) this.going.set(key, g = this.make(key));
    return g;
  }

  private keep(key: K, made: T): T {
    this.going.delete(key); this.done.set(key, made);
    return made;
  }

  /** Builds one more part. False once there is nothing left to do. */
  step(key: K): boolean {
    if (this.done.has(key)) return false;
    const r = this.start(key).next();
    if (r.done) this.keep(key, r.value);
    return true;
  }

  get(key: K): T {
    return this.done.has(key) ? this.done.get(key)! : this.keep(key, finish(this.start(key)));
  }

  /** Everything finished so far. */
  all(): Iterable<T> { return this.done.values(); }
}
