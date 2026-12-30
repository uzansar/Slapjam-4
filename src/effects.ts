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
  play(key === 'voices' ? 'manager' : 'click', 1, key)
}

const clips = new Map<string, HTMLAudioElement>()
for (const name of ['manager','scientist','it','accounting','stamp','tick','success','warning','click','catch','swish','pour','siphon','spray','gulp']) {
  clips.set(name, new Audio('./fx/' + name + '.wav'))
}
function play(name: string, rate = 1, channel: Channel = 'effects', loop = false) {
  const clip = clips.get(name)!
  clip.pause()
  if (!volume[channel] || document.hidden) return
  clip.currentTime = 0
  clip.volume = gain[volume[channel]]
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
let state = ''
const bubble = document.getElementById('speech')!

function chatter(job: Assignment, elapsed: number) {
  // The walk-in animation controls when the request becomes visible.
  if (!talking) {
    if (getComputedStyle(bubble).opacity === '0') return
    talking = true
    phrase = elapsed
    switch (job.kind) {
      case 'fire': case 'signal': case 'phone':
        play('it', job.kind === 'fire' ? 1 : 1.13, 'voices')
        return
      case 'hamster': case 'void':
        play('scientist', job.kind === 'void' ? .99 : .82, 'voices')
        return
      case 'accounting': play('accounting', .84, 'voices'); return
      default: play('manager', 1.07, 'voices')
    }
  } else if (phrase >= 0 && elapsed - phrase >= 390 &&
    (job.kind === 'coffee' || job.kind === 'forms' || job.kind === 'folders')) {
    play('manager', job.kind === 'forms' ? .96 : .82, 'voices')
    phrase = -1
  }
}

function progress(job: Assignment): string {
  switch (job.kind) {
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

function action(job: Assignment) {
  const next = progress(job)
  if (state === next) return
  const previous = state
  state = next
  switch (job.kind) {
    case 'forms': play(job.approved ? 'stamp' : 'swish', 1.23); break
    case 'folders': play('swish'); break
    case 'phone': play('click'); break
    case 'signal': play('tick', 1.3); break
    case 'hamster': play('catch'); break
    case 'accounting': play('gulp'); break
    case 'void':
      if (job.wrong >= 0) play('gulp', .86)
      else if (previous.split('/')[0] !== String(job.index)) play('click', 1.42)
  }
}

function continuous(next: string) {
  if (next === held) return
  clips.get(held)?.pause()
  held = next
  if (held) play(held, 1, 'effects', true)
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const clip of clips.values()) clip.pause()
    held = ''
  }
})

export function soundFrame(run: Run<Assignment>) {
  const job = run.job
  if (phase !== run.phase || current !== job) {
    if (phase === 'request') {
      for (const name of ['manager','scientist','it','accounting']) clips.get(name)!.pause()
    }
    if (phase === 'play' && current === job && run.won) action(job)
    continuous('')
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
  if (remaining < seconds && remaining <= 3 && remaining > 0) play('tick')
  seconds = remaining
  continuous(job.kind === 'coffee' ? job.held || '' : job.kind === 'fire' && job.held ? 'spray' : '')
  action(job)
}
