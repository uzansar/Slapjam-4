import type { Job } from './game'

export type Action = 'pour' | 'siphon'
const fillMs = 6400
const drainMs = 7500

export class Coffee implements Job {
  readonly kind = 'coffee'
  readonly low = 0.65
  readonly high = 0.73
  held: Action | null = null
  hint = true
  private volume = 0
  private readonly capacity: number

  constructor(workload: number) {
    // A common scale keeps both rates exact at millisecond boundaries.
    this.capacity = workload * fillMs * drainMs
  }

  get level() { return this.volume / this.capacity }
  get ready() { return this.level >= this.low && this.level <= this.high }

  press(action: Action) {
    this.held = action
  }

  advance(ms: number) {
    if (!this.held) return
    const change = ms * (this.held === 'pour' ? drainMs : -fillMs)
    this.volume = Math.max(0, Math.min(this.capacity, this.volume + change))
  }

  release(cancel: boolean) {
    if (!this.held) return false
    this.held = null
    if (cancel) return false
    this.hint = false
    return this.ready
  }
}
