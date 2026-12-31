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
  untilFork = 1800
  last: { item: number, route: number, age: number } | undefined

  constructor(tier: number, random: () => number) {
    this.routes = [2, 3, 4, 4][tier]
    this.total = [4, 5, 6, 8][tier]
    this.interval = [1430, 1170, 980, 820][tier]
    this.selected = Math.floor(random() * this.routes)
    // Draw every material once per bag. Repeated pairs are fine, but the
    // first load must require a switch, even if the player never touches it.
    while (this.queue.length < this.total) {
      const bag = Array.from({ length: this.routes }, (_, i) => i)
      while (bag.length && this.queue.length < this.total) {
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
    return this.queue.length === 1 && this.queue[0] === this.selected ? this.untilFork : Infinity
  }

  advance(ms: number) {
    if (this.last) this.last.age += ms
    this.untilFork -= ms
    while (this.queue.length && this.untilFork <= 0) {
      const item = this.queue.shift()!
      this.last = { item, route: this.selected, age: -this.untilFork }
      if (this.selected === item) this.cleared++
      else this.queue.push(item)
      this.untilFork += this.interval
    }
  }

  release(cancel: boolean) {
    this.held = false
    return !cancel && this.cleared === this.total
  }
}
