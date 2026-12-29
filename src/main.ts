import { Phone } from './phone'
import { board } from './phone-art'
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
  room: 'office', title: 'title', manager: 'manager', it: 'it', machine: 'coffee', paperwork: 'paperwork'
})) {
  const image = get(id) as HTMLImageElement
  image.src = './art/' + asset + '.png'
}

type Control = Action | 'stamp' | 'sheet'
let run: Run<Coffee | Forms | Phone> | undefined
let owner: number | string | null = null
let frame = 0

function requestJob(job: Coffee | Forms | Phone) {
  const forms = job.kind === 'forms'
  const phone = job.kind === 'phone'
  get('manager').hidden = phone
  get('it').hidden = !phone
  const grid = get('grid')
  grid.hidden = !phone
  grid.replaceChildren()
  if (phone) {
    const step = board.width / job.size
    job.tiles.forEach((mask, cell) => {
      if (!mask) return
      const button = document.createElement('button')
      const row = Math.floor(cell / job.size), col = cell % job.size
      button.setAttribute('aria-label', 'Rotate row ' + (row + 1) + ' column ' + (col + 1))
      button.dataset.cell = String(cell)
      Object.assign(button.style, {
        left: (board.x + col * step) / 180 * 100 + '%',
        top: (board.y + row * step) / 320 * 100 + '%',
        width: step / 180 * 100 + '%', height: step / 320 * 100 + '%'
      })
      button.onclick = () => {
        if (run?.phase !== 'play' || run.job !== job) return
        const now = performance.now()
        run.tick(now)
        if (run.phase === 'play') {
          job.press(cell)
          run.release(now)
        }
        render()
      }
      grid.append(button)
    })
  }
  station.dataset.job = job.kind
  station.setAttribute('aria-label', phone ? 'Connect the phone' : forms ? 'Stamp the forms' : 'Fill the cup')
  get('machine').hidden = get('pour').hidden = get('siphon').hidden = forms || phone
  get('paperwork').hidden = !forms && !phone
  get('stamp').hidden = get('sheet').hidden = !forms
  const speech = get('speech')
  const emphasis = document.createElement('strong')
  emphasis.textContent = phone ? 'Fix the phone?' : forms ? 'these forms.' : 'Coffee.'
  speech.replaceChildren(phone ? "I'm IT. I think. " : forms ? 'Please review ' : "You're the intern? ", emphasis)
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
      get('reason').textContent = run.job.kind === 'phone'
        ? 'Your position has been disconnected.'
        : run.job.kind === 'forms'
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
  const variant = Math.floor(Math.random() * 3)
  run = new Run(performance.now(), index => {
    const repeat = Math.floor(index / 3)
    if (index % 3 === 0) return new Coffee(1, repeat)
    if (index % 3 === 1) return new Forms(repeat)
    return new Phone(Math.min(3 + repeat, 5), (variant + repeat) % 3)
  })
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
  if (run.job.kind === 'phone') return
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
