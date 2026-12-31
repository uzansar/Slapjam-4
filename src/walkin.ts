import { officeAssets } from './clockin'

export const glanceAssets = {
  blink: './art/office/clockin-5-blink.png',
} as const

type Cue = {
  targetId?: string
  walkClass?: string
  speechClass: string
  replyClass: string
  blinkAt: number
  turnAt: number
  endPose: string
}

const cues: Record<string, Cue> = {
  manager: {
    targetId: 'manager',
    walkClass: 'walk-in-manager',
    speechClass: 'speech-after-manager',
    replyClass: 'reply-after-manager',
    blinkAt: 200,
    turnAt: 300,
    endPose: officeAssets.frames[5],
  },
  it: {
    targetId: 'it',
    walkClass: 'walk-in-it',
    speechClass: 'speech-after-it',
    replyClass: 'reply-after-it',
    blinkAt: 220,
    turnAt: 320,
    endPose: officeAssets.frames[5],
  },
  'it-signal': {
    targetId: 'it-signal',
    walkClass: 'walk-in-it',
    speechClass: 'speech-after-it',
    replyClass: 'reply-after-it',
    blinkAt: 220,
    turnAt: 320,
    endPose: officeAssets.frames[5],
  },
  'it-fire': {
    targetId: 'it-fire',
    walkClass: 'walk-in-it-fire',
    speechClass: 'speech-after-it-fire',
    replyClass: 'reply-after-it-fire',
    blinkAt: 160,
    turnAt: 250,
    endPose: officeAssets.frames[5],
  },
  scientist: {
    targetId: 'scientist-crop',
    walkClass: 'walk-in-scientist',
    speechClass: 'speech-after-scientist',
    replyClass: 'reply-after-scientist',
    blinkAt: 180,
    turnAt: 270,
    endPose: officeAssets.frames[5],
  },
  'scientist-void': {
    targetId: 'scientist-crop',
    walkClass: 'walk-in-scientist-void',
    speechClass: 'speech-after-scientist-void',
    replyClass: 'reply-after-scientist-void',
    blinkAt: 150,
    turnAt: 240,
    endPose: officeAssets.frames[5],
  },
  offscreen: {
    speechClass: 'speech-after-offscreen',
    replyClass: 'reply-after-offscreen',
    blinkAt: 120,
    turnAt: 220,
    endPose: officeAssets.frames[5],
  },
}

cues.agent = { ...cues.manager, targetId: 'agent' }

const walkerIds = ['agent', 'manager', 'it', 'it-signal', 'it-fire', 'scientist-crop']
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
const replyClasses = [
  'reply-after-manager',
  'reply-after-it',
  'reply-after-it-fire',
  'reply-after-scientist',
  'reply-after-scientist-void',
  'reply-after-offscreen',
]

export class WalkInPlayer {
  private raf = 0
  private active = false
  private startAt = 0
  private lastSrc = ''
  private cue: Cue = cues.manager
  private basePose: string = officeAssets.frames[5]
  private turnPose: string = officeAssets.frames[5]
  private roomEl?: HTMLImageElement

  play(
    now: number,
    speaker: string,
    speechEl: HTMLElement,
    roomEl: HTMLImageElement,
    getEl: (id: string) => HTMLElement,
    basePose: string = officeAssets.frames[5],
    turnPose: string = basePose,
  ) {
    this.reset(speechEl, getEl)
    const cue = cues[speaker] ?? cues.manager
    this.cue = cue
    this.basePose = basePose
    this.turnPose = turnPose
    if (cue.targetId && cue.walkClass) {
      const target = getEl(cue.targetId)
      void target.offsetWidth
      target.classList.add(cue.walkClass)
    }
    void speechEl.offsetWidth
    speechEl.classList.add(cue.speechClass)
    const replyEl = getEl('intern-reply')
    void replyEl.offsetWidth
    replyEl.classList.add(cue.replyClass)

    if (this.basePose === this.turnPose) {
      roomEl.src = this.basePose
      return
    }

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
      this.basePose === officeAssets.frames[5]
        ? elapsed < this.cue.blinkAt
          ? this.basePose
          : elapsed < this.cue.turnAt
            ? glanceAssets.blink
            : this.turnPose
        : elapsed < this.cue.turnAt
          ? this.basePose
          : this.turnPose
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
    getEl('intern-reply').classList.remove(...replyClasses)
  }
}
