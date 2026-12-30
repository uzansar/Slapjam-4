const track = document.querySelector<HTMLAudioElement>('#soundtrack')!
const key = 'company-co.music'
const levels = ['off', 'low', 'medium', 'high'] as const
const volumes = [0, 0.15, 0.32, 0.55]
let level = 2
let initialMedium = true
let lastAudible = 2
let active = false
let radio: HTMLButtonElement | undefined
let feedbackTimer = 0

try {
  // A fresh session or the old "on" setting starts halfway up, one tap from mute.
  const preference = localStorage.getItem(key)
  const saved = levels.findIndex(name => name === preference)
  if (saved >= 0) {
    level = saved
    initialMedium = false
    lastAudible = saved || Number(localStorage.getItem(key + '.restore'))
    if (![1, 2, 3].includes(lastAudible)) lastAudible = 2
  }
} catch { /* Session only. */ }

export function musicLabel(): string {
  return ['Mute', 'Low', 'Medium', 'High'][level]
}

export function musicLevel(): number {
  return active ? level : 0
}

function updateLabel() {
  if (!radio) return
  radio.dataset.label = 'MUSIC ' + musicLabel().toUpperCase()
  radio.setAttribute('aria-label', 'Music volume, ' + musicLabel() + '. Change volume')
}

export function bindRadio(button: HTMLButtonElement) {
  radio = button
  updateLabel()
  button.onclick = cycleMusic
}

function sync() {
  track.volume = volumes[level]
  if (!active || !level || document.hidden) track.pause()
  else if (track.paused) {
    // Autoplay may be blocked. Retry on a user gesture without changing the preference.
    void track.play().catch(() => {})
  }
}

export function setMusicActive(value: boolean) {
  active = value
  sync()
  if (!value) track.currentTime = 0
  window.dispatchEvent(new Event('musicchange'))
}

function changeLevel(next: number) {
  initialMedium = false
  level = next
  if (level) lastAudible = level
  try {
    localStorage.setItem(key, levels[level])
    localStorage.setItem(key + '.restore', String(lastAudible))
  } catch { /* Session only. */ }
  sync()
  updateLabel()
  if (radio) {
    radio.dataset.feedback = 'true'
    window.clearTimeout(feedbackTimer)
    feedbackTimer = window.setTimeout(() => radio?.removeAttribute('data-feedback'), 1000)
  }
  window.dispatchEvent(new Event('musicchange'))
}

export function cycleMusic(): void {
  changeLevel(initialMedium ? 0 : (level + 1) % levels.length)
}

document.addEventListener('visibilitychange', sync)
window.addEventListener('click', () => {
  if (active && level && track.paused) sync()
})
window.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
  if (event.target instanceof HTMLElement &&
      (event.target.isContentEditable || event.target.closest('input, textarea, select'))) return
  if (event.code === 'KeyM') changeLevel(level ? 0 : lastAudible)
  else if (active && level && track.paused) sync()
})
sync()
