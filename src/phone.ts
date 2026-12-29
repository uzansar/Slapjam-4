import type { Job } from './game'

// West to east. Non-route tiles can turn too, and any path wins.
const boards = [
  ['ESES', 'SEES', 'ESSE'],
  ['ESESES', 'SEESSE', 'EESWSEES'],
  ['ESSEENESSS', 'SSEENEESSS', 'EEESWSSESE']
] as const

// Clockwise bits: north, east, south, west.
function rotate(mask: number) { return ((mask << 1) & 15) | (mask >> 3) }

export class Phone implements Job {
  readonly kind = 'phone'
  readonly size: number
  readonly tiles: number[]
  readonly lit = new Set<number>()
  readonly exit: number
  connected = false
  private pending = -1

  constructor(size: number, variant: number, hard = false) {
    this.size = size
    this.tiles = Array(size * size).fill(0)
    const route = boards[size - 3][variant]
    const turns = size === 3 ? 3 : size === 5 ? 7 : hard ? 6 : 4
    const broken = new Set(Array.from({length: turns}, (_, i) =>
      Math.floor((i + 0.5) * (route.length + 1) / turns)))
    let cell = 0, incoming = 3
    for (let step = 0; step <= route.length; step++) {
      const outgoing = 'NESW'.indexOf(route[step] ?? 'E')
      const mask = (1 << incoming) | (1 << outgoing)
      if (this.tiles[cell] !== 0) throw Error('Invalid phone route')
      this.tiles[cell] = broken.has(step) ? rotate(rotate(rotate(mask))) : mask
      if (step === route.length) break
      cell += [-size, 1, size, -1][outgoing]
      incoming = (outgoing + 2) % 4
    }
    this.tiles.forEach((tile, i) => {
      if (!tile) this.tiles[i] = [6, 10, 9, 3, 5, 12][(i * 5 + variant) % 6]
    })
    this.exit = cell
    if (cell % size !== size - 1 || this.tiles.includes(0)) throw Error('Missing phone jack')
    this.trace()
  }

  private trace() {
    this.lit.clear()
    this.connected = false
    let cell = 0, from = 3
    const n = this.size
    while (!this.lit.has(cell) && (this.tiles[cell] & (1 << from))) {
      this.lit.add(cell)
      const out = Math.log2(this.tiles[cell] ^ (1 << from))
      if (cell === this.exit && out === 1) {
        this.connected = true
        break
      }
      if ((out === 1 && cell % n === n - 1) || (out === 3 && cell % n === 0)) break
      cell += [-n, 1, n, -1][out]
      from = (out + 2) % 4
    }
  }

  advance() {}
  press(cell: number) { this.pending = cell }
  release(cancel: boolean) {
    const cell = this.pending
    this.pending = -1
    if (cancel || !this.tiles[cell]) return false
    this.tiles[cell] = rotate(this.tiles[cell])
    this.trace()
    return this.connected
  }
}
