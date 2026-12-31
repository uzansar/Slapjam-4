import { officeDamage, incidentImages } from './consequences'
import { officeLight } from './daylight'
import { Invasion } from './invasion'
import { Waste } from './waste'
import { soundFrame } from './effects'
import { finishShift, openPanel } from './desk'
import { bindRadio, musicLevel, setMusicActive } from './music'
import { vortex } from './hazard-art'
import { createShift, jobs } from './progression'
import { createRecords } from './records'
import { WalkInPlayer, glanceAssets } from './walkin'
import { internReply, wearAssets, wearFrame, wearStage, wearTurnAssets, wearTurnFrame } from './intern'
import { achievementStore, type Achievement } from './achievements'
import { IntroPlayer, introAssets } from './intro'
import { ClockInPlayer, menuProps, officeAssets } from './clockin'
import { Fire, Accounting, VoidTask, tickAssignment, type Hazard } from './hazards'
import { Deck, Folders, Signal, Hamster, labels } from './assignments'
import { labImages } from './assignment-art'
import { Phone, PhoneDeck, boards as phoneBoards } from './phone'
const phoneDecks = phoneBoards.map(list => new PhoneDeck(list.length))
import { board } from './phone-art'
import '@fontsource/press-start-2p/latin.css'
import './office.css'
import './cosmetics.css'
import './walkin.css'
import './intro.css'
import './station.css'
import { Coffee, type Action } from './coffee'
import { Forms, memos, swipeDistance } from './forms'
import { sheet, stamp } from './forms-art'
import { Run, timing } from './game'
import { draw, buttons } from './paint'

const get = (id: string) => document.getElementById(id)!
const office = get('office')
const station = get('station')
const controls = get('controls')
const request = get('request')
const damage = officeDamage(request)
const retry = get('retry')
const clockIn = get('clock-in') as HTMLButtonElement

const room = get('room') as HTMLImageElement
const setDaylight = officeLight(room)
const menu = get('menu')
const menuOutlines = get('menu-outlines') as HTMLImageElement

room.src = officeAssets.frames[0]
menuOutlines.src = officeAssets.menu
const portraits = ['manager', 'agent', 'it', 'it-signal', 'it-fire', 'scientist', 'scientist-void']
for (const [id, asset] of Object.entries({
  title: 'title', ...Object.fromEntries(portraits.map(id => [id, id])), machine: 'coffee', paperwork: 'paperwork'
})) {
  const image = get(id) as HTMLImageElement
  image.src = './art/' + asset + '.png'
}

const clockInImages = officeAssets.frames.map(src => {
  const image = new Image()
  image.src = src
  return image
})
const glanceImages = Object.values(glanceAssets).map(src => {
  const image = new Image()
  image.src = src
  return image
})
const wearImages = wearAssets.slice(1).map(src => {
  const image = new Image()
  image.src = src
  return image
})
const wearTurnImages = wearTurnAssets.slice(0, 5).map(src => {
  const image = new Image()
  image.src = src
  return image
})
const introEnabled = false
const introImages = introEnabled ? introAssets.map(src => {
  const image = new Image()
  image.src = src
  return image
}) : []
const introEl = get('intro')
const introScene = get('intro-scene') as HTMLImageElement
introScene.src = introAssets[0]
const introBubble = get('intro-bubble')
const skipIntro = get('skip-intro') as HTMLButtonElement
const replayIntro = get('replay-intro') as HTMLButtonElement

replayIntro.hidden = !introEnabled
const propsLayer = get('menu-props')
for (const prop of menuProps) {
  const el = document.createElement('button')
  el.type = 'button'
  el.setAttribute('aria-label', prop.label)
  el.className = 'menu-prop'
  el.dataset.prop = prop.id
  el.dataset.label = prop.label
  if (prop.align) el.dataset.align = prop.align
  if (prop.tipBelow) el.dataset.tip = 'below'
  Object.assign(el.style, {
    left: prop.left + '%',
    top: prop.top + '%',
    width: prop.width + '%',
    height: prop.height + '%',
  })
  if (prop.id === 'radio') bindRadio(el)
  else el.onclick = () => openPanel(prop.id, records.score)
  propsLayer.append(el)
}
const clockInAnim = new ClockInPlayer()
const introAnim = new IntroPlayer()
const walkIn = new WalkInPlayer()
const radioNotes = get('radio-notes')
function syncRadioNotes() {
  radioNotes.dataset.level = String(musicLevel())
}
window.addEventListener('musicchange', syncRadioNotes)
syncRadioNotes()

const cosmeticsLayer = get('cosmetics')
function renderCosmetics() {
  const nodes = achievementStore.equippedCosmetics().map(item => {
    const img = document.createElement('img')
    img.className = 'cosmetic-item'
    img.dataset.slot = item.slot
    img.src = item.asset
    img.alt = ''
    Object.assign(img.style, {
      left: item.left + '%',
      top: item.top + '%',
      width: item.width + '%',
      height: item.height + '%',
    })
    return img
  })
  cosmeticsLayer.replaceChildren(...nodes)
}
window.addEventListener('cosmeticschange', renderCosmetics)
renderCosmetics()

const toastQueue: Achievement[] = []
let toastActive = false
function nextToast() {
  const officeToast = get('office-toast')
  const stationToast = get('station-toast')
  const item = toastQueue.shift()
  if (!item) {
    toastActive = false
    officeToast.hidden = true
    stationToast.hidden = true
    return
  }
  toastActive = true
  for (const el of [officeToast, stationToast]) {
    el.innerHTML = '<span class="ach-toast-tag">★ UNLOCKED</span><span class="ach-toast-name"></span>'
    el.querySelector('.ach-toast-name')!.textContent = item.name
    el.hidden = false
    el.style.animation = 'none'
    void el.offsetWidth
    el.style.animation = ''
  }
  window.setTimeout(nextToast, 2400)
}
function queueAchievements(list: Achievement[]) {
  if (!list.length) return
  toastQueue.push(...list)
  if (!toastActive) nextToast()
}

function showMenu() {
  setDaylight(0)
  walkIn.reset(get('speech'), get)
  setMusicActive(true)
  introAnim.cancel()
  introEl.hidden = true
  delete introEl.dataset.beat
  menu.inert = false
  menu.hidden = false
  menu.classList.remove('fading')
  room.src = officeAssets.frames[0]
  menu.focus({ preventScroll: true })
}

function playIntro() {
  clockInAnim.cancel()
  menu.hidden = true
  menu.classList.remove('fading')
  introEl.hidden = false
  introAnim.start(
    performance.now(),
    beat => {
      introEl.dataset.beat = beat
      switch (beat) {
        case 'dorm-idle':
        case 'dorm-envelope':
          introScene.src = introAssets[0]
          break
        case 'dorm-surprise':
          introScene.src = introAssets[1]
          break
        case 'dorm-open':
          introScene.src = introAssets[2]
          break
        case 'letter-read':
          introScene.src = introAssets[2]
          introBubble.textContent = "Oh... I don't even remember applying for this one. This is amazing!"
          break
        case 'letter-reveal':
          introScene.src = introAssets[2]
          introBubble.textContent = 'WAIT... RIGHT NOW?!'
          break
        case 'dorm-scramble':
        case 'smash-cut':
          introScene.src = introAssets[3]
          break
      }
    },
    showMenu
  )
}
skipIntro.onclick = () => introAnim.skip()

type Control = Action | 'stamp' | 'sheet'
type Assignment = Coffee | Forms | Phone | Folders | Signal | Hamster | Hazard
function shiftTime(seconds: number) {
  return Math.floor(seconds / 60) + 'm ' + String(seconds % 60).padStart(2, '0') + 's'
}

const briefs = {
  coffee: ['manager', "You're the intern?", 'Coffee.', 'Fill the cup', 'Unauthorized distribution of decaffeinated beverages.'],
  forms: ['manager','Please review','these forms.', 'Stamp the forms', 'We have received your resignation in triplicate.'],
  phone: ['it',"I'm IT. I think.",'Fix the phone?', 'Connect the phone', 'Your position has been disconnected.'],
  folders: ['manager','You know our','filing system, right?', 'File the folders', 'Your employment has been filed under Past Tense.'],
  signal: ['it-signal','It worked','yesterday.', 'Fix the signal', 'Your contract is experiencing technical difficulties.'],
  fire: ['it-fire','I think we have a slight issue','with the photocopier.', 'Put it out', 'Your employment went up in smoke.'],
  accounting: ['offscreen',"It's lunchtime.",'', 'Feed accounting', 'Accounting has removed you from payroll.'],
  waste: ['agent','Take out','the trash.', 'Sort the waste', 'You have been classified as hazardous material.'],
  invasion: ['agent','Clear the','airspace.', 'Repel the invasion', 'Your position has been outsourced to Mars.'],
  void: ['scientist-void',"The black hole's",'acting up.', 'Stabilize the black hole', 'Company no longer exists.'],
  hamster: ['scientist','Who signed','this?', 'Catch the hamster', 'Your position has been filled by the hamster.']
}
let run: Run<Assignment> | undefined
let owner: number | string | null = null
let frame = 0
const records = createRecords()
let newBest = false
let requestCount = 0

function requestJob(job: Assignment) {
  const forms = job.kind === 'forms'
  const phone = job.kind === 'phone'
  const [speaker, first, second, title] = briefs[job.kind]
  for (const id of portraits) get(id).hidden = speaker !== id
  get('surface').hidden = forms || phone || job.kind === 'coffee'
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
  station.setAttribute('aria-label', title)
  get('machine').hidden = get('pour').hidden = get('siphon').hidden = job.kind !== 'coffee'
  get('paperwork').hidden = job.kind === 'coffee' || job.kind === 'hamster'
  get('stamp').hidden = get('sheet').hidden = !forms
  const speech = get('speech')
  speech.dataset.job = job.kind
  const emphasis = document.createElement('strong')
  emphasis.textContent = second
  emphasis.style.fontSize = second.length > 17 ? '3.8cqw' : ''
  if (second) speech.replaceChildren(first + (job.kind === 'fire' || job.kind === 'void' ? ' ' : ''), emphasis)
  else speech.replaceChildren(first)
  const completedTasks = run?.score ?? 0
  setDaylight(completedTasks)
  const reply = get('intern-reply')
  reply.textContent = internReply(completedTasks, requestCount++)
  reply.dataset.stage = String(wearStage(completedTasks))
  const delay = run?.aftermath ?? 0
  request.style.setProperty('--arrival-delay', delay + 'ms')
  walkIn.play(performance.now() + delay, speaker, speech, room, get, wearFrame(completedTasks), wearTurnFrame(completedTasks))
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
    else walkIn.reset(get('speech'), get)
    if (phase === 'result' && !run.won) damage.warning(run.job.kind)

    if (!practice && phase === 'result' && run.won && records.record(run.score)) newBest = true
    if (!practice && phase === 'result' && run.won) {
      queueAchievements(achievementStore.recordWin({
        kind: run.job.kind,
        score: run.score,
        strikes: run.strikes,
        phoneSize: run.job.kind === 'phone' ? run.job.size : undefined,
      }))
    }
    if (!practice && phase === 'end') {
      setMusicActive(false)
      finishShift(run.score, records.score)
      const seconds = Math.floor(run.employed / 1000)
      get('best-score').textContent = String(records.score)
      get('new-best').hidden = !newBest
      get('reason').textContent = briefs[run.job.kind][4]
      get('score').textContent = String(run.score)
      get('duration').textContent = shiftTime(seconds)
      retry.focus({ preventScroll: true })
    }
  }
  if (phase === 'request') damage.show(run.score,run.elapsed)
  soundFrame(run)
  if (!station.hidden) draw(run)
}

function update() {
  if (!run) return
  tickAssignment(run, performance.now())
  render()
  if (practice && run.phase === 'result') {
    completed?.(run.won)
    return
  }
  if (run.phase !== 'end') frame = requestAnimationFrame(update)
}

type Practice = { job: number, tier: number, dialogue: boolean }
let practice: Practice | undefined
let completed: ((won: boolean) => void) | undefined

function start(animate = false) {
  damage.reset()
  setDaylight(0)
  setMusicActive(true)
  clockInAnim.cancel()
  if (animate) {
    menu.inert = true
    menu.classList.add('fading')
    clockInAnim.start(
      performance.now(),
      index => { room.src = officeAssets.frames[index] },
      () => {
        menu.hidden = true
        menu.classList.remove('fading')
        start(false)
      }
    )
    return
  }
  delete station.dataset.phase
  owner = null
  cancelAnimationFrame(frame)
  menu.hidden = true
  menu.classList.remove('fading')
  room.src = officeAssets.frames[5]
  request.hidden = false
  newBest = false
  requestCount = 0
  const next = createShift()
  const papers = new Deck(memos.length)
  const files = new Deck(labels.length)
  run = new Run<Assignment>(performance.now(), (_, previousWon) => {
    const {kind, appearance, tier} = practice
      ? {kind: jobs[practice.job], appearance: practice.tier, tier: practice.tier}
      : next(previousWon)
    switch (kind) {
      case 'coffee': return new Coffee(1, tier)
      case 'forms': {
        const order = papers.draw(4 + tier*2, appearance === 0 ? 0 : undefined)
        return new Forms(tier, order)
      }
      case 'phone': {
        const size = [3,4,4,5][tier]
        return new Phone(size, phoneDecks[size - 3].draw(), tier === 2)
      }
      case 'signal': return new Signal(tier)
      case 'hamster': return new Hamster(tier)
      case 'folders': return new Folders(files.draw(5 + 2*tier))
      case 'fire': return new Fire(tier)
      case 'accounting': return new Accounting(tier, timing.play)
      case 'waste': return new Waste(tier, Math.random)
      case 'invasion': return new Invasion(tier, Math.random)
      case 'void': return new VoidTask(tier, Math.random)
    }
  })
  if (practice && !practice.dialogue) {
    render()
    run.tick(performance.now(), true)
  }
  update()
}
retry.onclick = () => start(false)

const isPlaytest = import.meta.env.DEV && new URLSearchParams(location.search).has('playtest')

// Decode every scene before a player can start the run or skip the request.
Promise.all([
  vortex.decode(),
  ...incidentImages.map(image => image.decode()),
  ...introImages.map(image => image.decode()),
  ...clockInImages.map(image => image.decode()),
  ...glanceImages.map(image => image.decode()),
  ...wearImages.map(image => image.decode()),
  ...wearTurnImages.map(image => image.decode()),
  ...labImages.map(image => image.decode()),
  ...Array.from(document.images).filter(image => image.getAttribute('src')).map(image => image.decode()),
  document.fonts.load('16px "Press Start 2P"')
]).then(() => {
  clockIn.onclick = () => { if (!clockInAnim.running) start(true) }
  replayIntro.onclick = () => { if (introEnabled && !clockInAnim.running) playIntro() }
  if (isPlaytest) {
    import('./playtest').then(({mount}) => {
      completed = mount(selection => {
        practice = selection
        start(false)
      })
    })
  } else if (introEnabled) {
    playIntro()
  } else {
    setMusicActive(true)
  }
}, () => {
  get('load-error').hidden = false
  clockIn.querySelector('span')!.textContent = 'RELOAD'
  clockIn.onclick = () => location.reload()
}).finally(() => { clockIn.disabled = false })

// Only a fresh down on an enabled control can start a hold.
window.addEventListener('pointerdown', e => {
  const target = e.target as Element
  if (introAnim.running) return
  if (clockInAnim.running && !target.closest('#clock-in, #playtest')) {
    clockInAnim.skip()
    return
  }
  if (run?.phase === 'request' && !target.closest('#playtest')) {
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
  const now = performance.now()
  if (run.job.kind === 'fire' || run.job.kind === 'waste') tickAssignment(run, now)
  run.release(now, cancel)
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

// The cannon accepts separate steering and firing pointers so two thumbs work.
function cannon(id: number | string, control: 'fire' | number) {
  if (!run || run.phase !== 'play' || run.job.kind !== 'invasion') return
  const now = performance.now()
  run.tick(now)
  if (run.phase === 'play') {
    if (control === 'fire') {
      run.job.fire()
      run.release(now)
    } else run.job.steer(id, control)
  }
  render()
}
const cannonKeys: Record<string, number | 'fire'> = {
  KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1,
  KeyW: -2, ArrowUp: -2, KeyS: 2, ArrowDown: 2, Space: 'fire'
}
window.addEventListener('keydown', e => {
  if ((e.target as Element).closest?.('#playtest')) return
  if (run?.phase !== 'play') return
  if (run.job.kind === 'invasion') {
    if (e.code in cannonKeys) {
      e.preventDefault()
      if (!e.repeat) cannon(e.code, cannonKeys[e.code])
    }
    return
  }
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
window.addEventListener('keyup', e => {
  if (run?.job.kind === 'invasion' && e.code in cannonKeys) cannon(e.code, 0)
  else release(e.code, false)
})
station.oncontextmenu = e => e.preventDefault()
function stopInput() {
  if (run?.job.kind === 'invasion') run.job.stop()
  release(owner, true)
}
window.onblur = stopInput
document.onvisibilitychange = () => { if (document.hidden) stopInput() }

// Continuous controls share the same logical canvas coordinates and deadline.
const surface = get('surface')
function interact(e: PointerEvent, down: boolean) {
  if (!run || run.phase !== 'play') return
  const job = run.job
  if (job.kind === 'coffee' || job.kind === 'forms' || job.kind === 'phone') return
  if (job.kind === 'invasion') {
    if (!down && !surface.hasPointerCapture(e.pointerId)) return
  } else if (down ? owner !== null : owner !== e.pointerId) return
  const now = performance.now()
  tickAssignment(run, now)
  if (run.phase !== 'play') return render()
  const bounds = station.getBoundingClientRect()
  const x = (e.clientX-bounds.left)*180/bounds.width
  const y = (e.clientY-bounds.top)*320/bounds.height
  if (job.kind === 'invasion') {
    if (down && y >= 234 && x >= 100) return cannon(e.pointerId, 'fire')
    if (down && y < 234) return
    if (down) surface.setPointerCapture(e.pointerId)
    const dx = x - 48, dy = y - 275
    if (x >= 100 || y < 234 || Math.hypot(dx, dy) < 7) return cannon(e.pointerId, 0)
    return cannon(e.pointerId, Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 2*Math.sign(dy))
  }
  if (down) {
    if (!job.press(x,y)) return
    owner = e.pointerId
    surface.setPointerCapture(e.pointerId)
  } else job.move(x,y)
  if (job.kind === 'hamster' || job.kind === 'void') {
    owner = null
    run.release(now)
  }
  render()
}
surface.onpointerdown = e => { if (e.button === 0) interact(e,true) }
surface.onpointermove = e => interact(e,false)
surface.onpointerup = e => {
  if (run?.job.kind === 'invasion') return cannon(e.pointerId, 0)
  interact(e,false)
  release(e.pointerId,false)
}
surface.onpointercancel = surface.onlostpointercapture = e => {
  if (run?.job.kind === 'invasion') return cannon(e.pointerId, 0)
  release(e.pointerId,true)
}
