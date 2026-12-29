import type { Job } from './game'

// Each route visits every cell once, ending at a right-edge jack.
// On even grids the two opposite corners cannot be endpoints of such a path.
const boards = [
  ['EESWWSEE', 'SSENNESS', 'SSEENWNE'],
  ['EEESWSWNWSSEEEN', 'EEESWWWSSENESEN', 'SENEESWSWWSEEEN'],
  ['EEEESSSWNNWSSWNNWSSSEEEE', 'EEEESSSWNNWWWSEESWWSEEEE', 'EEEESSSWWWNEENWWWSSSEEEE']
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

  constructor(size: number, variant: number) {
    this.size = size
    this.tiles = Array(size * size).fill(0)
    const route = boards[size - 3][variant]
    let cell = 0, incoming = 3
    for (let step = 0; step <= route.length; step++) {
      const outgoing = 'NESW'.indexOf(route[step] ?? 'E')
      const mask = (1 << incoming) | (1 << outgoing)
      if (this.tiles[cell] !== 0) throw Error('Invalid phone route')
      // Vary the elbows so tapping every square once isn't a universal solution.
      const elbow = mask !== 5 && mask !== 10
      const twice = elbow && step === route.indexOf('S')
      this.tiles[cell] = twice ? rotate(rotate(mask)) : rotate(rotate(rotate(mask)))
      if (step === route.length) break
      cell += [-size, 1, size, -1][outgoing]
      incoming = (outgoing + 2) % 4
    }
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
        this.connected = this.lit.size === this.tiles.length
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
