import type { Run } from './game'
import type { Coffee } from './coffee'
import type { Forms } from './forms'
import type { Phone } from './phone'
import type { Folders, Signal, Hamster } from './assignments'
import type { Hazard } from './hazards'

type Assignment = Coffee | Forms | Phone | Folders | Signal | Hamster | Hazard
type Channel = 'voices' | 'effects'
const levels = ['Mute','Low','Medium','High']
const gain = [0, .21, .46, .8]
function saved(key: Channel) {
  try {
    const value = localStorage.getItem('company-co.' + key)
    if (value && /^[0-3]$/.test(value)) return Number(value)
  } catch { /* Session only. */ }
  return 2
}
const volume = { voices: saved('voices'), effects: saved('effects') }
export function levelName(key: Channel) { return levels[volume[key]] }
export function cycleLevel(key: Channel) {
  volume[key] = (volume[key] + 1) % levels.length
  try { localStorage.setItem('company-co.' + key, String(volume[key])) } catch { /* Session only. */ }
  if (!volume[key]) {
    if (key === 'voices') {
      clips.get('chatter')?.pause()
      clips.get('accounting-voice')?.pause()
    } else {
      continuous('')
      setAmbient('', 0)
    }
  }
  play(key === 'voices' ? 'chatter' : 'click', 1, key)
}

const clips = new Map<string, HTMLAudioElement>()
for (const name of [
  'chatter','accounting-voice','countdown','stamp','tick','success','warning','click',
  'laser','catch','swish','folder','lock','static','scurry',
  'pour','siphon','spray','gulp','void-beep','void-err'
]) {
  clips.set(name, new Audio('./fx/' + name + '.wav'))
}
const mix: Record<string, number> = {
  chatter: .78,
  'accounting-voice': .96,
  countdown: 1,
  stamp: .9,
  click: .8,
  success: .82,
  warning: .78,
  swish: .58,
  folder: .56,
  lock: .75,
  static: .45,
  catch: .88,
  scurry: .5,
  pour: .42,
  siphon: .44,
  spray: .4,
  gulp: .78,
  'void-beep': .72,
  'void-err': .72,
}
function play(name: string, rate = 1, channel: Channel = 'effects', loop = false, scale = 1) {
  const clip = clips.get(name)!
  clip.pause()
  if (!volume[channel] || document.hidden || scale <= 0) return
  clip.currentTime = 0
  clip.volume = Math.min(1, gain[volume[channel]] * (mix[name] ?? .75) * scale)
  clip.loop = loop
  clip.preservesPitch = false
  clip.playbackRate = rate
  void clip.play().catch(() => {})
}

let current: Assignment | undefined
let phase = ''
let seconds = 10
let talking = false
let phrase = 0
let held = ''
let ambient = ''
let state = ''
const bubble = document.getElementById('speech')!

function chatter(job: Assignment, elapsed: number) {
  // The walk-in animation controls when the request becomes visible.
  if (!talking) {
    if (getComputedStyle(bubble).opacity === '0') return
    talking = true
    phrase = elapsed
    if (job.kind === 'accounting') {
      play('accounting-voice', 1, 'voices')
      return
    }
    const rate = job.kind === 'invasion' || job.kind === 'waste' ? .82 : job.kind === 'fire' || job.kind === 'phone' ? 1.04 : job.kind === 'hamster' ? .95 : 1
    play('chatter', rate, 'voices')
  } else if (phrase >= 0 && elapsed - phrase >= 420 &&
    (job.kind === 'coffee' || job.kind === 'forms' || job.kind === 'folders')) {
    play('chatter', job.kind === 'forms' ? .97 : .92, 'voices')
    phrase = -1
  }
}

function progress(job: Assignment): string {
  switch (job.kind) {
    case 'waste': return job.cleared + '/' + job.selected
    case 'invasion': return String(job.shots)
    case 'forms': return String(job.approved)
    case 'phone': return job.tiles.join(',')
    case 'signal': return String(job.dials.filter(d => d.locked).length)
    case 'folders': return String(job.queue.length)
    case 'hamster': return String(job.caught)
    case 'accounting': return String(job.remaining)
    case 'void': return job.index + '/' + job.wrong
    default: return ''
  }
}

const voidPitch = [.88, 1, 1.16, 1.33]

function action(job: Assignment) {
  const next = progress(job)
  if (state === next) return
  const previous = state
  state = next
  switch (job.kind) {
    case 'waste': play(previous.split('/')[0] !== String(job.cleared) ? 'lock' : 'click', .9); break
    case 'invasion': play('laser'); break
    case 'forms': play(job.approved ? 'stamp' : 'swish', 1.23); break
    case 'folders': play('folder'); break
    case 'phone': play('click'); break
    case 'signal': play('lock'); break
    case 'hamster':
      if (job.caught) play('catch')
      break
    case 'accounting': play('gulp'); break
    case 'void':
      if (job.wrong >= 0) play('void-err')
      else if (previous.split('/')[0] !== String(job.index)) {
        const id = job.sequence[Math.max(0, job.index - 1)]
        play('void-beep', voidPitch[id] ?? 1)
      }
  }
}

function continuous(next: string) {
  if (next === held) return
  clips.get(held)?.pause()
  held = next
  if (held) play(held, 1, 'effects', true)
}

function setAmbient(next: string, scale: number) {
  if (!next || !volume.effects || document.hidden || scale <= 0) {
    if (ambient) {
      clips.get(ambient)?.pause()
      ambient = ''
    }
    return
  }
  const clip = clips.get(next)!
  const target = Math.min(1, gain[volume.effects] * (mix[next] ?? .5) * scale)
  if (ambient !== next) {
    if (ambient) clips.get(ambient)?.pause()
    ambient = next
    play(next, 1, 'effects', true, scale)
  } else {
    clip.volume = target
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const clip of clips.values()) clip.pause()
    held = ''
    ambient = ''
  }
})

export function soundFrame(run: Run<Assignment>) {
  const job = run.job
  if (phase !== run.phase || current !== job) {
    if (phase === 'request') {
      clips.get('chatter')?.pause()
      clips.get('accounting-voice')?.pause()
    }
    if (phase === 'play' && current === job && run.won) action(job)
    continuous('')
    setAmbient('', 0)
    phase = run.phase
    current = job
    talking = false
    seconds = 10
    state = progress(job)
    if (phase === 'result') play(run.won ? 'success' : 'warning')
    if (phase === 'end') play('stamp', .86)
  }
  if (phase === 'request') chatter(job, run.elapsed)
  if (phase !== 'play') return
  const remaining = Math.ceil(run.remaining / 1000)
  if (remaining < seconds && remaining <= 3 && remaining > 0) play('countdown')
  seconds = remaining
  continuous(job.kind === 'coffee' ? job.held || '' : job.kind === 'fire' && job.held ? 'spray' : '')
  if (job.kind === 'signal') {
    let sum = 0
    for (let i = 0; i < job.dials.length; i++) {
      if (!job.dials[i].locked) sum += Math.min(1, job.error(i) / 1.5)
    }
    setAmbient('static', sum / job.dials.length)
  } else if (job.kind === 'hamster' && !job.caught && !job.miss) {
    setAmbient('scurry', 1)
  } else {
    setAmbient('', 0)
  }
  action(job)
}
