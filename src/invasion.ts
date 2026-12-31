import type { Job } from './game'

export class Invasion implements Job {
  readonly kind = 'invasion'
  readonly targets
  aimX = 90
  aimY = 108
  get angle() { return Math.atan2(this.aimX - 90, 217 - this.aimY) }
  shotAngle = 0
  shotRange = 200
  beam = 0
  cooldown = 0
  shots = 0
  private elapsed = 0
  private controls = new Map<string | number, number>()

  constructor(tier: number, random = Math.random) {
    // A mirrored two-row formation keeps every target visible and reachable.
    const slots = [[90,72],[34,139],[146,139],[146,72],[34,72],[90,139]]
    const mirror = random() < .5
    const flip = random() >= .5
    this.targets = slots.slice(0, 3+tier).map(([col, row]) => {
      const y = flip ? 211-row : row
      const x = mirror ? 180-col : col
      return { x, y, homeX: x, homeY: y, offset: random() * Math.PI * 2, alive: true, burst: 0 }
    })
  }

  private axis(axis: number) {
    let sum = 0
    for (const dir of this.controls.values()) if (Math.abs(dir) === axis) sum += Math.sign(dir)
    return Math.sign(sum)
  }
  get dx() { return this.axis(1) }
  get dy() { return this.axis(2) }

  get aimed() {
    return this.targets.findIndex(t => t.alive && Math.abs(t.x-this.aimX) <= 17 && Math.abs(t.y-this.aimY) <= 13)
  }

  steer(id: string | number, dir: number) {
    if (dir && !this.controls.has(id)) this.nudge(dir, 6)
    if (dir) this.controls.set(id, dir)
    else this.controls.delete(id)
  }

  private nudge(dir: number, distance: number) {
    if (Math.abs(dir) === 1) this.aimX = Math.min(167, Math.max(13, this.aimX + dir*distance))
    if (Math.abs(dir) === 2) this.aimY = Math.min(163, Math.max(60, this.aimY + Math.sign(dir)*distance))
  }

  stop() { this.controls.clear() }

  fire() {
    if (this.cooldown > 0) return
    this.cooldown = 280
    this.shots++
    this.beam = 1
    this.shotAngle = this.angle
    const target = this.targets[this.aimed]
    this.shotRange = Math.hypot(90-this.aimX, 217-this.aimY)
    if (target) {
      this.shotAngle = Math.atan2(target.x-90,217-target.y)
      this.shotRange = Math.hypot(90-target.x,217-target.y)
      target.alive = false
      target.burst = 1
    }
  }

  advance(ms: number) {
    this.elapsed += ms
    this.nudge(this.dx, ms*.115)
    this.nudge(2*this.dy, ms*.115)
    this.cooldown = Math.max(0, this.cooldown - ms)
    this.beam = Math.max(0, this.beam - ms/155)
    for (const t of this.targets) {
      t.burst = Math.max(0, t.burst - ms/370)
      if (!t.alive) continue
      const phase = this.elapsed * .003 + t.offset
      t.x = t.homeX + 4 * Math.sin(phase)
      t.y = t.homeY + 2 * Math.sin(phase * 1.5)
    }
  }

  release(cancel: boolean) {
    if (cancel) this.stop()
    return !cancel && this.targets.every(t => !t.alive)
  }
}
