import type { Waste } from './waste'
import type { Invasion } from './invasion'
import type { Job, Run } from './game'

const hotspots = [[49,116], [130,187], [122,88], [49,207], [90,151], [132,137]]
const sprayMs = 1100

export class Fire implements Job {
  readonly kind = 'fire'
  readonly fires: { x: number, y: number, heat: number }[]
  held = false
  x = 90
  y = 240

  constructor(tier: number) {
    this.fires = hotspots.slice(0, tier + 3).map(([x, y]) => ({ x, y, heat: 1 }))
  }

  press(x: number, y: number) {
    this.held = true
    this.move(x, y)
    return true
  }

  move(x: number, y: number) {
    this.x = x
    this.y = y
  }

  private spraying(f: { x: number, y: number }) {
    return this.held && Math.hypot(f.x - this.x, f.y - this.y) <= 24
  }

  get finishIn() {
    let delay = 0
    for (const fire of this.fires) {
      if (fire.heat && !this.spraying(fire)) return Infinity
      delay = Math.max(delay, fire.heat * sprayMs)
    }
    return delay
  }

  advance(ms: number) {
    for (const fire of this.fires) {
      if (!this.spraying(fire)) continue
      const left = fire.heat * sprayMs - ms
      fire.heat = left < 0.000001 ? 0 : left / sprayMs
    }
  }

  release(cancel: boolean) {
    this.held = false
    return !cancel && this.fires.every(f => !f.heat)
  }
}

export class Accounting implements Job {
  readonly kind = 'accounting'
  item = 0
  remaining: number
  entry = 1
  flight: { x: number, y: number, good: boolean, progress: number } | null = null
  private gesture?: { x: number, y: number, start: number }
  private dx = 0
  private rise = 0
  private elapsed = 0
  private duration = 0
  private age = 0
  private limit: number

  constructor(tier: number, limit = 10000) {
    this.remaining = 7 + tier * 2
    this.limit = limit
  }

  get next() { return (this.item + 1) % 5 }

  press(x: number, y: number) {
    if (this.gesture || this.flight || !this.remaining || this.entry < 1) return false
    if (Math.abs(x - 90) > 48 || Math.abs(y - 256) > 44) return false
    this.gesture = { x, y, start: this.elapsed }
    this.dx = this.rise = 0
    return true
  }

  move(x: number, y: number) {
    if (!this.gesture) return
    this.dx = x - this.gesture.x
    this.rise = this.gesture.y - y
  }

  release(cancel: boolean) {
    const gesture = this.gesture
    this.gesture = undefined
    if (cancel) return false
    if (!this.remaining) return true
    if (!gesture) return false
    const speed = this.rise / Math.max(1, this.elapsed - gesture.start)
    const good = this.rise >= Math.abs(this.dx) * 0.45 &&
      ((this.rise >= 32 && speed >= 0.085) || (this.rise >= 20 && speed >= 0.22))
    this.flight = { x: 90, y: 256, progress: 0, good }
    this.age = 0
    if (good) this.entry = 0
    // A valid last flick owns the point. Fit its catch inside the time left.
    this.duration = good && this.remaining === 1
      ? Math.min(340, (this.limit - this.elapsed) * 0.9) : good ? 340 : 420
    return false
  }

  get finishIn() {
    return this.flight?.good && this.remaining === 1 ? this.duration - this.age : Infinity
  }

  advance(ms: number) {
    this.elapsed += ms
    const f = this.flight
    if (f) {
      this.age += ms
      const t = Math.min(1, this.age / this.duration)
      f.progress = t
      const rise = Math.min(1, t / 0.52)
      const pull = Math.max(0, (t - 0.52) / 0.48)
      const arc = f.good ? rise : Math.sin(t * Math.PI)
      f.x = 90 + Math.max(-54, Math.min(54, this.dx * 0.55)) * arc
      f.y = f.good ? 90 + 166 * (1 - rise) ** 2 + 95 * pull ** 2 : 256 - 90 * arc
      if (f.good) this.entry = pull
      if (this.age + 0.000001 < this.duration) return
      this.flight = null
      if (f.good) {
        this.remaining--
        this.item = this.next
        this.entry = 1
      }
    }
  }
}

export class VoidTask implements Job {
  readonly kind = 'void'
  readonly sequence: number[]
  index = 0
  wrong = -1
  private flash = 0

  constructor(tier: number, random = Math.random) {
    const ids = [Math.floor(random() * 4)]
    while (ids.length < 10 + 2 * tier) {
      ids.push((ids[ids.length - 1] + 1 + Math.floor(random() * 3)) % 4)
    }
    this.sequence = ids
  }

  press(x: number, y: number) {
    if (this.flash > 0) return false
    const id = Number(x >= 90) + 2 * Number(y >= 256)
    if (Math.abs(x - (id % 2 ? 129 : 51)) > 36 ||
        Math.abs(y - (id >= 2 ? 284 : 228)) > 25) return false
    if (this.sequence[this.index] === id) {
      this.index++
      this.wrong = -1
    } else {
      this.wrong = id
      this.flash = 300
    }
    return true
  }

  move() {}
  advance(ms: number) {
    if (this.wrong >= 0 && (this.flash -= ms) <= 0) this.wrong = -1
  }
  release(cancel: boolean) { return !cancel && this.index === this.sequence.length }
}

export type Hazard = Fire | Accounting | VoidTask | Waste | Invasion

// A held spray or airborne item can finish between frames, even when
// the next animation frame arrives after the deadline.
export function tickAssignment<T extends Job>(run: Run<T>, now: number) {
  const job = run.job
  if (run.phase === 'play' && ('finishIn' in job && typeof job.finishIn === 'number')) {
    const delay = job.finishIn
    const finish = run.start + run.employed + delay
    if (delay < run.remaining && finish <= now) {
      run.release(finish)
      return
    }
  }
  run.tick(now)
}
