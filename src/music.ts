const track = document.querySelector<HTMLAudioElement>('#soundtrack')!
track.volume = 0.32

const button = document.querySelector<HTMLButtonElement>('#music')!
const key = 'company-co.music'
let enabled = true
let active = false
try { enabled = localStorage.getItem(key) !== 'off' } catch { /* Session only. */ }

function sync() {
  button.setAttribute('aria-pressed', String(enabled))
  button.dataset.label = enabled ? 'MUTE MUSIC' : 'PLAY MUSIC'
  if (!active || !enabled || document.hidden) track.pause()
  else if (track.paused) {
    // A browser can require a gesture before allowing menu playback.
    void track.play().catch(error => {
      if (error.name === 'NotAllowedError' && track.paused && enabled && active) {
        button.setAttribute('aria-pressed', 'false')
        button.dataset.label = 'PLAY MUSIC'
      }
    })
  }
}

export function setMusicActive(value: boolean) {
  active = value
  sync()
  if (!value) track.currentTime = 0
}

function toggle() {
  enabled = button.getAttribute('aria-pressed') !== 'true'
  try { localStorage.setItem(key, enabled ? 'on' : 'off') } catch { /* Session only. */ }
  sync()
}

button.onclick = toggle
document.addEventListener('visibilitychange', sync)
window.addEventListener('keydown', event => {
  if (event.code === 'KeyM' && !event.repeat && !event.ctrlKey && !event.altKey && !event.metaKey) toggle()
})
sync()
