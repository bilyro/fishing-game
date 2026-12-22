/* ------------------------------- QUALITY ---------------------------------
   Watches real frame times and gives detail up only when that buys speed.  */

export interface QualityLevel { dpr: number; shadows: boolean; decor: boolean; }

export const LEVELS: QualityLevel[] = [
  { dpr: 2,    shadows: true,  decor: true },
  { dpr: 1.5,  shadows: true,  decor: true },
  { dpr: 1,    shadows: true,  decor: true },
  { dpr: 1,    shadows: false, decor: true },
  { dpr: 0.75, shadows: false, decor: false }
];

const SLOW_MS = 21;          // below roughly 48 fps
const WINDOW_MS = 1500;
const MIN_GAIN = 0.08;       // two steps must save at least this much to be kept

export class QualityGovernor {
  level = 0;
  private sum = 0;
  private frames = 0;
  private skip = 30;         // ignore start-up hitches
  private baseline: { level: number; ms: number } | null = null;
  private settled = false;

  /** Feed one frame time. Returns true when `level` changed. */
  sample(ms: number): boolean {
    if (this.settled || ms > 250) return false;      // a stall or a hidden tab
    if (this.skip > 0) { this.skip--; return false; }
    this.sum += ms; this.frames++;
    if (this.sum < WINDOW_MS) return false;
    const avg = this.sum / this.frames;
    this.sum = 0; this.frames = 0;

    if (avg <= SLOW_MS) { this.baseline = null; return false; }
    if (this.baseline && this.level - this.baseline.level >= 2) {
      // The display itself is capped (say, 30 Hz): lower detail buys nothing.
      if (avg > this.baseline.ms * (1 - MIN_GAIN)) {
        this.level = this.baseline.level; this.settled = true; return true;
      }
      this.baseline = null;
    }
    if (this.level >= LEVELS.length - 1) { this.settled = true; return false; }
    if (!this.baseline) this.baseline = { level: this.level, ms: avg };
    this.level++; this.skip = 15;
    return true;
  }
}
