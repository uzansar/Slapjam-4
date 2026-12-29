import type { Job } from './game'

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

  constructor(repeat: number) {
    this.remaining = Math.min(4 + repeat * 2, 10)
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
