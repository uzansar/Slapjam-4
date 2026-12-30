import type { Job } from './game'

export class Deck {
  private cards: number[] = []
  private count: number
  private rng: () => number

  constructor(count: number, rng = Math.random) {
    this.count = count
    this.rng = rng
  }

  draw(count: number, first?: number) {
    const picked: number[] = []
    while (picked.length < count) {
      if (!this.cards.length) {
        this.cards = Array.from({length: this.count}, (_, i) => i)
        for (let i = this.count - 1; i > 0; i--) {
          const j = Math.floor(this.rng() * (i + 1))
          const temp = this.cards[i]
          this.cards[i] = this.cards[j]
          this.cards[j] = temp
        }
      }
      const i = !picked.length && first !== undefined
        ? this.cards.indexOf(first) : this.cards.findIndex(card => !picked.includes(card))
      picked.push(this.cards.splice(i, 1)[0])
    }
    return picked
  }
}

export const labels = [
  'Employee Clones','Hamster Expenses','Do Not File','Legal Incidents','Illegal Incidents',
  'Missing Employees','Future Lawsuits','Past Futures','Spare CEOs','Unpaid Ghosts',
  'Lost Time','Void Warranty','Alien Visas','Printer Alibis','Roof Lasers','Secret Secrets',
  'Public Secrets','Moon Receipts','Chair Permits','Emergency Cake','Lab Apologies',
  'Extra Mondays','Exit Interviews','Files To Delete'
]

export function drawer(x: number, y: number) {
  return x < 5 || x > 175 || y < 60 || y > 212 ? -1 : Number(x >= 90) + 2 * Number(y >= 136)
}

type Folder = { name: string, color: number }
export class Folders implements Job {
  readonly kind = 'folders'
  get current() { return this.queue[0] }
  queue: Folder[]
  active = -1
  x = 0
  y = 0
  constructor(names: number[], rng = Math.random) {
    const colors = new Deck(4,rng)
    this.queue = names.map(id => ({name: labels[id], color: colors.draw(1)[0]}))
  }
  advance() {}
  press(x: number, y: number) {
    if (x < 22 || x > 158 || y < 226 || y > 309 || !this.current) return false
    this.active = 0
    this.move(x, y)
    return true
  }
  move(x: number, y: number) { this.x = x; this.y = y }
  release(cancel: boolean) {
    if (!cancel && this.active >= 0 && this.current?.color === drawer(this.x, this.y)) this.queue.shift()
    this.active = -1
    return !this.queue.length
  }
}

export class Signal implements Job {
  readonly kind = 'signal'
  dials: {x: number, y: number, value: number, goal: number, locked: boolean}[]
  active = -1
  private lastX = 0
  private lastY = 0
  private mode = ''
  roll = 0
  error(i: number) {
    const dial = this.dials[i]
    return dial ? Math.max(0, Math.abs(dial.value - dial.goal) - 0.25) : 0
  }
  constructor(tier: number, rng = Math.random) {
    const first = rng() < 0.5 ? -1 : 1
    const count = [2,2,3,4][tier]
    this.dials = Array.from({length: count}, (_, i) => {
      const sign = i === 0 ? first : i === 1 ? -first : rng() < 0.5 ? -1 : 1
      const goal = sign * (tier ? 1.35 + rng()*0.8 : 0.85 + rng()*0.7)
      return { x: (i + 0.5) * 164 / count + 8, y: 252,
        goal, value: 0, locked: false }
    })
  }
  advance(ms: number) {
    const error = this.error(1)
    this.roll = error ? (this.roll + ms*Math.min(2.5,error)/18)%102 : 0
  }
  press(x: number, y: number) {
    this.active = this.dials.findIndex(d => !d.locked && Math.abs(d.x-x) < 82/this.dials.length && Math.abs(d.y-y) < 32)
    this.lastX = x
    this.lastY = y
    this.mode = ''
    return this.active >= 0
  }
  move(x: number, y: number) {
    const d = this.dials[this.active]
    if (!d || d.locked) return
    const dx = x-this.lastX, dy = y-this.lastY
    if (this.mode === 'slide' && Math.abs(dy) > Math.abs(dx)*1.4 &&
        Math.hypot(x-d.x,y-d.y) > 9) this.mode = 'turn'
    if (!this.mode) {
      if (Math.hypot(dx,dy) < 1) return
      this.mode = Math.abs(dx) >= Math.abs(dy)*1.5 || Math.hypot(this.lastX-d.x,this.lastY-d.y)<6 ? 'slide' : 'turn'
    }
    const angle = Math.atan2(y-d.y,x-d.x) - Math.atan2(this.lastY-d.y,this.lastX-d.x)
    const delta = this.mode === 'slide' ? dx/22 : Math.atan2(Math.sin(angle),Math.cos(angle))
    this.lastX = x
    this.lastY = y
    d.value = Math.max(-2.45,Math.min(2.45,d.value + delta))
  }
  release(cancel: boolean) {
    const d = this.dials[this.active]
    if (d && !cancel && !this.error(this.active)) {
      d.value = d.goal
      d.locked = true
    }
    this.active = -1
    return !cancel && this.dials.every(d => d.locked)
  }
}

export class Hamster implements Job {
  readonly kind = 'hamster'
  rows: number
  crossing: number
  row: number
  direction: number
  elapsed = 0
  caught = false
  miss?: { x: number, bottom: number, age: number }
  private rng: () => number
  constructor(tier: number, rng = Math.random) {
    this.rows = [2,3,4,4][tier]
    this.crossing = [1350,1180,1050,950][tier]
    this.rng = rng
    this.row = Math.floor(rng()*this.rows)
    this.direction = rng() < 0.5 ? 1 : -1
  }
  // A pass starts and ends just beyond the frame, so a shelf change is invisible.
  get x() { return 90 + this.direction * (this.elapsed / this.crossing - 0.5) * 224 }
  shelf(i: number) { return 304 - (this.rows - 1 - i) * 248 / this.rows }
  get y() { return this.shelf(this.row) - 20 }
  get catchX() { return Math.max(24, Math.min(156, this.x)) }
  advance(ms: number) {
    if (this.caught) return
    this.elapsed += ms
    if (this.miss && (this.miss.age += ms) >= 230) this.miss = undefined
    while (this.elapsed >= this.crossing) {
      this.elapsed -= this.crossing
      this.row = (this.row + 1 + Math.floor(this.rng()*(this.rows-1))) % this.rows
      this.direction = this.rng() < 0.5 ? 1 : -1
    }
  }
  press(x: number,y: number) {
    if (this.miss || this.caught) return false
    this.caught = Math.abs(x - this.x) <= 27 && Math.abs(y - this.y) <= 24
    if (!this.caught) {
      let bottom = this.shelf(0)
      for (let i = 1; i < this.rows; i++) {
        const next = this.shelf(i)
        if (Math.abs(next - 20 - y) < Math.abs(bottom - 20 - y)) bottom = next
      }
      this.miss = { x: Math.max(22, Math.min(158, x)), bottom, age: 0 }
    }
    return true
  }
  move() {}
  release(cancel: boolean) { return this.caught && !cancel }
}
