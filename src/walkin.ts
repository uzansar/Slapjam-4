import { officeAssets } from './clockin'

export const glanceAssets = {
  blink: './art/office/clockin-5-blink.png',
} as const

type Cue = {
  targetId?: string
  walkClass?: string
  speechClass: string
  blinkAt: number
  turnAt: number
  endPose: string
}

const cues: Record<string, Cue> = {
  manager: {
    targetId: 'manager',
    walkClass: 'walk-in-manager',
    speechClass: 'speech-after-manager',
    blinkAt: 200,
    turnAt: 300,
    endPose: officeAssets.frames[5],
  },
  it: {
    targetId: 'it',
    walkClass: 'walk-in-it',
    speechClass: 'speech-after-it',
    blinkAt: 220,
    turnAt: 320,
    endPose: officeAssets.frames[5],
  },
  'it-signal': {
    targetId: 'it-signal',
    walkClass: 'walk-in-it',
    speechClass: 'speech-after-it',
    blinkAt: 220,
    turnAt: 320,
    endPose: officeAssets.frames[5],
  },
  'it-fire': {
    targetId: 'it-fire',
    walkClass: 'walk-in-it-fire',
    speechClass: 'speech-after-it-fire',
    blinkAt: 160,
    turnAt: 250,
    endPose: officeAssets.frames[5],
  },
  scientist: {
    targetId: 'scientist-crop',
    walkClass: 'walk-in-scientist',
    speechClass: 'speech-after-scientist',
    blinkAt: 180,
    turnAt: 270,
    endPose: officeAssets.frames[5],
  },
  'scientist-void': {
    targetId: 'scientist-crop',
    walkClass: 'walk-in-scientist-void',
    speechClass: 'speech-after-scientist-void',
    blinkAt: 150,
    turnAt: 240,
    endPose: officeAssets.frames[5],
  },
  offscreen: {
    speechClass: 'speech-after-offscreen',
    blinkAt: 120,
    turnAt: 220,
    endPose: officeAssets.frames[5],
  },
}

const walkerIds = ['manager', 'it', 'it-signal', 'it-fire', 'scientist-crop']
const walkClasses = [
  'walk-in-manager',
  'walk-in-it',
  'walk-in-it-fire',
  'walk-in-scientist',
  'walk-in-scientist-void',
]
const speechClasses = [
  'speech-after-manager',
  'speech-after-it',
  'speech-after-it-fire',
  'speech-after-scientist',
  'speech-after-scientist-void',
  'speech-after-offscreen',
]

export class WalkInPlayer {
  private raf = 0
  private active = false
  private startAt = 0
  private lastSrc = ''
  private cue: Cue = cues.manager
  private roomEl?: HTMLImageElement

  play(
    now: number,
    speaker: string,
    speechEl: HTMLElement,
    roomEl: HTMLImageElement,
    getEl: (id: string) => HTMLElement,
  ) {
    this.reset(speechEl, getEl)
    const cue = cues[speaker] ?? cues.manager
    this.cue = cue
    if (cue.targetId && cue.walkClass) {
      const target = getEl(cue.targetId)
      void target.offsetWidth
      target.classList.add(cue.walkClass)
    }
    void speechEl.offsetWidth
    speechEl.classList.add(cue.speechClass)

    this.active = true
    this.startAt = now
    this.roomEl = roomEl
    this.lastSrc = ''
    this.step(now)
  }

  private step = (now: number) => {
    if (!this.active || !this.roomEl) return
    const elapsed = Math.max(0, now - this.startAt)
    const src =
      elapsed < this.cue.blinkAt
        ? officeAssets.frames[5]
        : elapsed < this.cue.turnAt
          ? glanceAssets.blink
          : this.cue.endPose
    if (src !== this.lastSrc) {
      this.lastSrc = src
      this.roomEl.src = src
    }
    if (elapsed >= this.cue.turnAt) {
      this.active = false
      this.raf = 0
      return
    }
    this.raf = requestAnimationFrame(this.step)
  }

  reset(speechEl: HTMLElement, getEl: (id: string) => HTMLElement) {
    this.active = false
    if (this.raf) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
    this.roomEl = undefined
    this.lastSrc = ''
    for (const id of walkerIds) getEl(id).classList.remove(...walkClasses)
    speechEl.classList.remove(...speechClasses)
  }
}
