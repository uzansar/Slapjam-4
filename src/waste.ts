import type { Job } from './game'

export class Waste implements Job {
  readonly kind = 'waste'
  readonly routes: number
  readonly interval: number
  readonly total: number
  readonly queue: number[] = []
  selected = 0
  cleared = 0
  held = false
  elapsed = 0
  untilFork = 2000
  private readonly random: () => number
  last: { item: number, route: number, age: number } | undefined

  constructor(tier: number, random: () => number) {
    this.routes = [2, 3, 4, 4][tier]
    this.total = [4, 5, 6, 7][tier]
    this.interval = [1650, 1400, 1170, 1020][tier]
    this.selected = Math.floor(random() * this.routes)
    this.random = random
    this.refill()
  }

  private refill() {
    const random = this.random
    // Draw every material once per bag. Repeated pairs are fine, but the
    // first load must require a switch, even if the player never touches it.
    while (this.queue.length < 11) {
      const bag = Array.from({ length: this.routes }, (_, i) => i)
      while (bag.length) {
        const first = !this.queue.length
        const pick = first ? (this.selected + 1 + Math.floor(random() * (bag.length - 1))) % bag.length
                           : Math.floor(random() * bag.length)
        this.queue.push(bag.splice(pick, 1)[0])
      }
    }
  }

  stopY(i: number) { return Math.round(225 + 75 * i / (this.routes - 1)) }

  press(x: number, y: number) {
    if (x < 12 || x > 168 || y < 211 || y > 316) return false
    this.held = true
    this.move(x, y)
    return true
  }

  move(_x: number, y: number) {
    if (!this.held) return
    const stop = Math.round((y - 225) * (this.routes - 1) / 75)
    this.selected = Math.max(0, Math.min(this.routes - 1, stop))
  }

  get finishIn() {
    // Cover every fork in a ten-second shift, even after a delayed frame.
    let needed = this.total - this.cleared
    for (const [i, item] of this.queue.entries()) {
      if (item === this.selected && --needed === 0) return this.untilFork + i * this.interval
    }
    return Infinity
  }

  advance(ms: number) {
    this.elapsed += ms
    if (this.last) this.last.age += ms
    this.untilFork -= ms
    while (this.cleared < this.total && this.untilFork <= 0) {
      const item = this.queue.shift()!
      this.last = { item, route: this.selected, age: -this.untilFork }
      if (this.selected === item) this.cleared++
      this.refill()
      this.untilFork += this.interval
    }
  }

  release(cancel: boolean) {
    this.held = false
    return !cancel && this.cleared === this.total
  }
}
