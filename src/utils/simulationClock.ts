/** Consume each foreground interval exactly once, including skipped render frames. */
export class SimulationClock {
  constructor(private previousMs: number, private hidden = false) {}

  tick(nowMs: number, hidden = false): number {
    const elapsed = this.hidden ? 0 : Math.max(0, nowMs - this.previousMs);
    this.previousMs = nowMs;
    this.hidden = hidden;
    return elapsed / 1000;
  }
}
