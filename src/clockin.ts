export const officeAssets = {
  menu: './art/office/menu.png',
  frames: [
    './art/office/clockin-0.png',
    './art/office/clockin-1.png',
    './art/office/clockin-2.png',
    './art/office/clockin-3.png',
    './art/office/clockin-4.png',
    './art/office/clockin-5.png',
  ],
} as const

// Deliberate 16-bit uneven frame holds (total 1650 ms).
export const clockInTimeline = [
  { frame: 0, duration: 220 },
  { frame: 1, duration: 180 },
  { frame: 2, duration: 210 },
  { frame: 3, duration: 270 },
  { frame: 4, duration: 270 },
  { frame: 5, duration: 500 },
] as const

export const clockInTotalMs = clockInTimeline.reduce((sum, step) => sum + step.duration, 0)

export interface MenuProp {
  id: string
  label: string
  left: number
  top: number
  width: number
  height: number
  align?: 'left' | 'center' | 'right'
  tipBelow?: boolean
}

export const menuProps: MenuProp[] = [
  { id: 'calendar', label: 'ACHIEVEMENTS', left: 3.5, top: 30.0, width: 19.5, height: 12.0, align: 'left' },
  { id: 'radio', label: 'VOLUME', left: 0.5, top: 44.5, width: 16.5, height: 9.5, align: 'left' },
  { id: 'id-badge', label: 'PROFILE', left: 34.5, top: 70.5, width: 12.0, height: 6.5, align: 'center' },
  { id: 'handbook', label: 'HOW TO PLAY', left: 0.0, top: 75.5, width: 21.5, height: 10.5, align: 'left' },
  { id: 'trophy', label: 'LEADERBOARDS', left: 6.5, top: 86.0, width: 19.5, height: 11.5, align: 'left' },
  { id: 'keyboard', label: 'SETTINGS', left: 23.0, top: 78.5, width: 41.0, height: 7.0, align: 'center' },
  { id: 'mouse', label: 'SETTINGS', left: 63.5, top: 78.5, width: 17.5, height: 8.0, align: 'center' },
  { id: 'monitor', label: 'SETTINGS', left: 28.5, top: 86.0, width: 39.0, height: 14.0, align: 'center' },
  { id: 'mug', label: 'COSMETICS', left: 81.0, top: 74.0, width: 18.0, height: 10.5, align: 'right' },
  { id: 'telephone', label: 'MULTIPLAYER', left: 69.5, top: 85.5, width: 29.0, height: 13.0, align: 'right' },
]

export class ClockInPlayer {
  private raf = 0
  private active = false
  private startAt = 0
  private lastFrame = -1
  private onFrame?: (frame: number) => void
  private onComplete?: () => void

  get running() {
    return this.active
  }

  start(now: number, onFrame: (frame: number) => void, onComplete: () => void) {
    this.cancel()
    this.active = true
    this.startAt = now
    this.lastFrame = -1
    this.onFrame = onFrame
    this.onComplete = onComplete
    this.step(now)
  }

  private step = (now: number) => {
    if (!this.active) return
    const elapsed = Math.max(0, now - this.startAt)
    let acc = 0
    let frameIndex: number = clockInTimeline[clockInTimeline.length - 1].frame
    for (const beat of clockInTimeline) {
      acc += beat.duration
      if (elapsed < acc) {
        frameIndex = beat.frame
        break
      }
    }
    if (frameIndex !== this.lastFrame) {
      this.lastFrame = frameIndex
      this.onFrame?.(frameIndex)
    }
    if (elapsed >= clockInTotalMs) {
      const done = this.onComplete
      this.cancel()
      done?.()
      return
    }
    this.raf = requestAnimationFrame(this.step)
  }

  skip() {
    if (!this.active) return
    const frameHandler = this.onFrame
    const done = this.onComplete
    this.cancel()
    frameHandler?.(5)
    done?.()
  }

  cancel() {
    this.active = false
    if (this.raf) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
    this.onFrame = undefined
    this.onComplete = undefined
  }
}
