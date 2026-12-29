import '@fontsource/press-start-2p/latin.css'
import './office.css'
import './station.css'
import { Coffee, type Action } from './coffee'
import { Forms, swipeDistance } from './forms'
import { sheet, stamp } from './forms-art'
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
  room: 'office', title: 'title', manager: 'manager', machine: 'coffee', paperwork: 'paperwork'
})) {
  const image = get(id) as HTMLImageElement
  image.src = './art/' + asset + '.png'
}

type Control = Action | 'stamp' | 'sheet'
let run: Run<Coffee | Forms> | undefined
let owner: number | string | null = null
let frame = 0

function requestJob(job: Coffee | Forms) {
  const forms = job.kind === 'forms'
  station.dataset.job = job.kind
  station.setAttribute('aria-label', forms ? 'Stamp the forms' : 'Fill the cup')
  get('machine').hidden = get('pour').hidden = get('siphon').hidden = forms
  get('paperwork').hidden = get('stamp').hidden = get('sheet').hidden = !forms
  const speech = get('speech')
  const emphasis = document.createElement('strong')
  emphasis.textContent = forms ? 'everything.' : 'Coffee.'
  speech.replaceChildren(forms ? 'Just approve ' : "You're the intern? ", emphasis)
  speech.focus({ preventScroll: true })
}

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
    if (phase === 'request') requestJob(run.job)
    if (phase === 'end') {
      get('reason').textContent = run.job.kind === 'forms'
        ? 'We have received your resignation in triplicate.'
        : 'Unauthorized distribution of decaffeinated beverages.'
      get('score').textContent = String(run.score)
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
  run = new Run(performance.now(), index =>
    index % 2 === 0 ? new Coffee(1) : new Forms(Math.floor(index / 2)))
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

function press(action: Control, id: number | string) {
  if (owner !== null || run?.phase !== 'play') return false
  run.tick(performance.now())
  if (run.phase !== 'play') {
    render()
    return false
  }
  const job = run.job
  if (action === 'stamp' || action === 'sheet') {
    if (job.kind !== 'forms' || !job.press(action)) return false
  } else {
    if (job.kind !== 'coffee') return false
    job.press(action)
  }
  owner = id
  render()
  return true
}

function release(id: number | string | null, cancel: boolean) {
  if (owner === null || owner !== id || !run) return
  owner = null
  run.release(performance.now(), cancel)
  render()
}

const regions = { ...buttons, stamp, sheet }
for (const action of Object.keys(regions) as Control[]) {
  const button = get(action)
  const { x, y, w, h } = regions[action]
  Object.assign(button.style, {
    left: x / 180 * 100 + '%', top: y / 320 * 100 + '%',
    width: w / 180 * 100 + '%', height: h / 320 * 100 + '%'
  })

  let originX = 0, originY = 0
  const drag = (event: PointerEvent) => {
    if (action !== 'sheet' || event.pointerId !== owner || run?.job.kind !== 'forms') return
    const bounds = station.getBoundingClientRect()
    run.job.move((event.clientX - originX) * 180 / bounds.width,
      (event.clientY - originY) * 320 / bounds.height)
  }
  button.onpointerdown = e => {
    if (e.button !== 0 || !press(action, e.pointerId)) return
    originX = e.clientX
    originY = e.clientY
    button.setPointerCapture(e.pointerId)
  }
  button.onpointermove = drag
  button.onpointerup = e => {
    drag(e)
    release(e.pointerId, false)
  }
  button.onlostpointercapture = button.onpointercancel = e => release(e.pointerId, true)
  button.onblur = () => { if (typeof owner === 'string') release(owner, true) }
}

window.addEventListener('keydown', e => {
  if (run?.phase !== 'play') return
  const activate = e.code === 'Space' || e.code === 'Enter'
  const arrow = e.code.startsWith('Arrow')
  if (!activate && !arrow) return
  e.preventDefault()
  if (e.repeat) return
  if (run.job.kind === 'forms') {
    if (activate) press('stamp', e.code)
    else if (press('sheet', e.code)) {
      const dx = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0
      const dy = e.code === 'ArrowUp' ? -1 : e.code === 'ArrowDown' ? 1 : 0
      run.job.move(dx * swipeDistance, dy * swipeDistance)
    }
  } else if (activate) {
    if (document.activeElement === get('pour')) press('pour', e.code)
    if (document.activeElement === get('siphon')) press('siphon', e.code)
  }
})
window.addEventListener('keyup', e => release(e.code, false))
station.oncontextmenu = e => e.preventDefault()
window.onblur = () => release(owner, true)
document.onvisibilitychange = () => { if (document.hidden) release(owner, true) }
