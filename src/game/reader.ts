// A tag has to stay centred for a continuous exposure. Timing uses
// simulation seconds so a low refresh rate cannot skip the interaction.
export class TagReader {
  private previous: number | undefined
  progress = 0
  aim(dt: number, id: number | undefined) {
    if (id !== this.previous || id === undefined) this.progress = 0
    this.previous = id
    if (id === undefined || this.progress === 1) return false
    this.progress = Math.min(1, this.progress + Math.min(0.1, Math.max(0, dt)) / 0.585)
    return this.progress >= 1
  }
  clear() {
    this.aim(0, undefined)
  }
}
