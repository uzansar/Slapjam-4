import '@fontsource/press-start-2p/latin.css'
import './office.css'
import './station.css'
import { Coffee, type Action } from './coffee'
import { Run } from './game'
import { draw, buttons } from './paint'

const get = (id: string) => document.getElementById(id)!
const office = get('office')
const station = get('station')
const controls = get('controls')
const request = get('request')
const retry = get('retry')
const clockIn = get('clock-in') as HTMLButtonElement

for (const [id, asset] of Object.entries({
  room: 'office', title: 'title', manager: 'manager', machine: 'coffee'
})) {
  const image = get(id) as HTMLImageElement
  image.src = './art/' + asset + '.png'
}

let run: Run<Coffee> | undefined
let owner: number | string | null = null
let frame = 0

function render() {
  if (!run) return
  const phase = run.phase
  if (station.dataset.phase !== phase) {
    owner = null
    station.dataset.phase = phase
    office.hidden = phase !== 'request'
    station.hidden = !office.hidden
    controls.hidden = phase !== 'play'
    get('dismissal').hidden = phase !== 'end'
    if (phase === 'request') get('speech').focus({ preventScroll: true })
    if (phase === 'end') {
      get('score').textContent = String(run.jobs)
      get('duration').textContent = Math.floor(run.employed / 1000) + 's'
      retry.focus({ preventScroll: true })
    }
  }
  if (!station.hidden) draw(run)
}

function update() {
  if (!run) return
  run.tick(performance.now())
  render()
  if (run.phase !== 'end') frame = requestAnimationFrame(update)
}

function start() {
  cancelAnimationFrame(frame)
  get('menu').hidden = true
  request.hidden = false
  run = new Run(performance.now(), () => new Coffee(1, Math.random()))
  update()
}
retry.onclick = start

// Decode every scene before a player can start the run or skip the request.
Promise.all([
  ...Array.from(document.images, image => image.decode()),
  document.fonts.load('16px "Press Start 2P"')
]).then(() => {
  clockIn.onclick = start
}, () => {
  get('load-error').hidden = false
  clockIn.querySelector('span')!.textContent = 'RELOAD'
  clockIn.onclick = () => location.reload()
}).finally(() => { clockIn.disabled = false })

// Only a fresh down on an enabled control can start a hold.
window.addEventListener('pointerdown', () => {
  if (run?.phase === 'request') {
    run.tick(performance.now(), true)
    render()
  }
})

function press(action: Action, id: number | string) {
  if (owner !== null || run?.phase !== 'play') return false
  run.tick(performance.now())
  if (run.phase !== 'play') {
    render()
    return false
  }
  owner = id
  run.job.press(action)
  render()
  return true
}

function release(id: number | string | null, cancel: boolean) {
  if (owner === null || owner !== id || !run) return
  owner = null
  run.release(performance.now(), cancel)
  render()
}

for (const action of ['pour', 'siphon'] as const) {
  const button = get(action)
  const { x, y, w, h } = buttons[action]
  Object.assign(button.style, {
    left: x / 180 * 100 + '%', top: y / 320 * 100 + '%',
    width: w / 180 * 100 + '%', height: h / 320 * 100 + '%'
  })
  button.onpointerdown = e => {
    if (e.button === 0 && press(action, e.pointerId)) button.setPointerCapture(e.pointerId)
  }
  button.onpointerup = e => release(e.pointerId, false)
  button.onlostpointercapture = button.onpointercancel = e => release(e.pointerId, true)
  button.onkeydown = e => {
    if (e.code !== 'Space' && e.code !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) press(action, e.code)
  }
  button.onkeyup = e => release(e.code, false)
  button.onblur = () => { if (typeof owner === 'string') release(owner, true) }
}
station.oncontextmenu = e => e.preventDefault()
window.onblur = () => release(owner, true)
document.onvisibilitychange = () => { if (document.hidden) release(owner, true) }
