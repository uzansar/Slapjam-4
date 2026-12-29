import type { Job } from './game'

export type Action = 'pour' | 'siphon'

export class Coffee implements Job {
  readonly low = 0.52
  readonly high = 0.8
  held: Action | null = null
  hint = true
  private volume = 0
  private readonly capacity: number

  constructor(workload: number, choice: number) {
    this.capacity = workload * (3000 + choice * 200)
  }

  get level() { return this.volume / this.capacity }
  get ready() { return this.level >= this.low && this.level <= this.high }

  press(action: Action) {
    this.held = action
  }

  advance(ms: number) {
    if (!this.held) return
    const change = this.held === 'pour' ? ms : -ms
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
