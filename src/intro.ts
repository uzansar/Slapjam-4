export const introAssets = [
  './art/intro/dorm-0.png',
  './art/intro/dorm-1.png',
  './art/intro/dorm-2.png',
  './art/intro/dorm-3.png',
] as const

export type IntroBeat =
  | 'dorm-idle'
  | 'dorm-envelope'
  | 'dorm-surprise'
  | 'dorm-open'
  | 'letter-read'
  | 'letter-reveal'
  | 'dorm-scramble'
  | 'smash-cut'

export const introTimeline: readonly { beat: IntroBeat; duration: number }[] = [
  { beat: 'dorm-idle', duration: 500 },
  { beat: 'dorm-envelope', duration: 900 },
  { beat: 'dorm-surprise', duration: 1200 },
  { beat: 'dorm-open', duration: 1500 },
  { beat: 'letter-read', duration: 3800 },
  { beat: 'letter-reveal', duration: 2300 },
  { beat: 'dorm-scramble', duration: 1250 },
  { beat: 'smash-cut', duration: 350 },
]

export const introTotalMs = introTimeline.reduce((sum, step) => sum + step.duration, 0)

export class IntroPlayer {
  private raf = 0
  private active = false
  private startAt = 0
  private lastBeat: IntroBeat | null = null
  private onBeat?: (beat: IntroBeat, elapsed: number) => void
  private onComplete?: () => void

  get running() {
    return this.active
  }

  start(now: number, onBeat: (beat: IntroBeat, elapsed: number) => void, onComplete: () => void) {
    this.cancel()
    this.active = true
    this.startAt = now
    this.lastBeat = null
    this.onBeat = onBeat
    this.onComplete = onComplete
    this.step(now)
  }

  private step = (now: number) => {
    if (!this.active) return
    const elapsed = Math.max(0, now - this.startAt)
    let acc = 0
    let beat: IntroBeat = introTimeline[introTimeline.length - 1].beat
    for (const item of introTimeline) {
      acc += item.duration
      if (elapsed < acc) {
        beat = item.beat
        break
      }
    }
    if (beat !== this.lastBeat) {
      this.lastBeat = beat
      this.onBeat?.(beat, elapsed)
    }
    if (elapsed >= introTotalMs) {
      const done = this.onComplete
      this.cancel()
      done?.()
      return
    }
    this.raf = requestAnimationFrame(this.step)
  }

  skip() {
    if (!this.active) return
    const done = this.onComplete
    this.cancel()
    done?.()
  }

  cancel() {
    this.active = false
    if (this.raf) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
    this.onBeat = undefined
    this.onComplete = undefined
  }
}
