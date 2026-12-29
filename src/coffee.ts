import type { Job } from './game'

export type Action = 'pour' | 'siphon'
const drainMs = 7500

export class Coffee implements Job {
  readonly kind = 'coffee'
  readonly low: number
  readonly high: number
  private readonly fillMs: number
  held: Action | null = null
  hint = true
  private volume = 0
  private readonly capacity: number

  constructor(workload: number, repeat = 0) {
    this.fillMs = 6400 - Math.min(3, repeat) * 550
    const target = [65, 74, 57, 70][repeat % 4]
    this.low = target / 100
    this.high = (target + 8) / 100
    // A common scale keeps both rates exact at millisecond boundaries.
    this.capacity = workload * this.fillMs * drainMs
  }

  get level() { return this.volume / this.capacity }
  get ready() { return this.level >= this.low && this.level <= this.high }

  press(action: Action) {
    this.held = action
  }

  advance(ms: number) {
    if (!this.held) return
    const change = ms * (this.held === 'pour' ? drainMs : -this.fillMs)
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
