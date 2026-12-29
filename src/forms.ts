import type { Job } from './game'

export const memos = [
  ['LAB ACCESS', 'Let the hamster', 'roam free.', '#ffad43'],
  ['PURCHASING', 'Buy a desktop', 'black hole.', '#ad8fff'],
  ['ENGINEERING', 'Cool reactor', 'with desk fan.', '#ff7776'],
  ['OFFICE SUPPLY', 'Print on', 'cheese slices.', '#ffdc34'],
  ['FACILITIES', 'Store waste in', 'the break room.', '#59e1ba'],
  ['CATERING', 'Feed the thing', 'in accounting.', '#ff8bbd'],
  ['TELECOM', 'Route calls', 'via pigeon.', '#ffad43'],
  ['SECURITY', 'Issue keys to', 'all raccoons.', '#ad8fff'],
  ['PAYROLL', 'Pay wages in', 'paper clips.', '#59e1ba'],
  ['IT SUPPORT', 'Restart the', 'entire moon.', '#ff7776'],
  ['BROADCAST', 'Put the CEO on', 'every screen.', '#59e1ba'],
  ['PURCHASING', 'Replace ink', 'with hot sauce.', '#ff7776'],
  ['ASTRONOMY', 'Give the moon', 'a lunch break.', '#ad8fff'],
  ['PROCUREMENT', 'Hire a second', 'sun.', '#ffad43'],
  ['IT SUPPORT', 'Let the printer', 'preheat.', '#ff7776'],
  ['HR', 'List ghosts as', 'interns.', '#ad8fff'],
  ['PR', 'Invite aliens', 'to the AGM.', '#59e1ba'],
  ['FINANCE', 'Pay the lab in', 'loose change.', '#ffad43'],
  ['FACILITIES', 'Store time in', 'the fridge.', '#59e1ba'],
  ['ENGINEERING', 'Give the bins', 'free will.', '#ff8bbd'],
  ['MANAGEMENT', 'Cancel gravity', 'on Fridays.', '#ad8fff'],
  ['REAL ESTATE', 'Lease a spare', 'dimension.', '#ffad43'],
  ['HR', 'Send HR back', 'in time.', '#59e1ba'],
  ['SECURITY', 'Install a laser', 'on the roof.', '#ff7776']
] as const

export const swipeDistance = 14

export class Forms implements Job {
  readonly kind = 'forms'
  index = 0
  remaining: number
  approved = false
  pressed = false
  dragging = false
  dx = 0
  dy = 0
  private elapsed = 0
  approvedAt = 0

  readonly order: number[]

  constructor(repeat: number, order?: number[]) {
    this.remaining = Math.min(4 + repeat * 2, 10)
    this.order = order ?? memos.map((_, i) => i)
  }

  advance(ms: number) {
    this.elapsed += ms
  }

  press(action: 'stamp' | 'sheet') {
    if (this.pressed || this.dragging || !this.remaining) return false
    if (action === 'stamp' && !this.approved) this.pressed = true
    if (action === 'sheet' && this.approved) this.dragging = true
    return this.pressed || this.dragging
  }

  move(dx: number, dy: number) {
    if (!this.dragging) return
    this.dx = dx
    this.dy = dy
  }

  release(cancel: boolean) {
    const file = this.dragging && Math.hypot(this.dx, this.dy) >= swipeDistance
    if (!cancel && this.pressed) {
      this.approved = true
      this.approvedAt = this.elapsed
    }
    this.dx = this.dy = 0
    this.pressed = this.dragging = false
    if (cancel || !file) return false

    this.approved = false
    this.index++
    this.remaining--
    return this.remaining === 0
  }
}
