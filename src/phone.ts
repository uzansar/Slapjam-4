import type { Job } from './game'

// Solved routes run from the west jack to the east jack. Scramble indices
// refer to steps along the route, so a restored board always has a path.
const boards = [
  [['ESSE', [1, 3]], ['SEES', [0, 2]], ['ESES', [1, 2, 4]]],
  [['ESESES', [0, 2, 3, 5]], ['SEESSE', [1, 3, 4, 6]], ['EESWSEES', [2, 4, 6, 7]]],
  [['ESSEENESSS', [0, 2, 3, 5, 7, 9]], ['SSEENEESSS', [1, 2, 4, 6, 8, 9]], ['EEESWSSESE', [1, 3, 4, 5, 7, 9]]]
] as const

// Clockwise bits: north, east, south, west.
function rotate(mask: number) { return ((mask << 1) & 15) | (mask >> 3) }

export class Phone implements Job {
  readonly kind = 'phone'
  readonly size: number
  readonly tiles: number[]
  readonly lit = new Set<number>()
  readonly fix: number[] = []
  connected = false
  private pending = -1

  constructor(size: number, variant: number) {
    this.size = size
    this.tiles = Array(size * size).fill(0)
    const [route, broken] = boards[size - 3][variant]
    let cell = 0, incoming = 3
    for (let step = 0; step <= route.length; step++) {
      const outgoing = 'NESW'.indexOf(route[step] ?? 'E')
      const mask = (1 << incoming) | (1 << outgoing)
      if (this.tiles[cell] !== 0) throw Error('Invalid phone route')
      if (broken.some(n => n === step)) {
        this.fix.push(cell)
        this.tiles[cell] = rotate(rotate(rotate(mask)))
      } else this.tiles[cell] = mask
      if (step === route.length) break
      cell += [-size, 1, size, -1][outgoing]
      incoming = (outgoing + 2) % 4
    }
    if (cell !== size * size - 1) throw Error('Missing phone jack')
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
      if (cell === n*n - 1 && out === 1) {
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
