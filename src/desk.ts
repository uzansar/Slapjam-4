import { cycleLevel, levelName } from './effects'
import './desk.css'
import { employee } from './employee'
import { cycleMusic, musicLabel } from './music'

const panel = document.querySelector<HTMLDialogElement>('#panel')!
const body = document.querySelector<HTMLElement>('#panel-body')!
const heading = document.querySelector<HTMLElement>('#panel-heading')!
const close = document.querySelector<HTMLButtonElement>('#close-panel')!
close.onclick = () => panel.close()

function handbook(page = 0) {
  heading.textContent = 'EMPLOYEE HANDBOOK'
  body.innerHTML = (page === 0 ? `
    <small>01 / YOUR FIRST DAY</small>
    <h2>Welcome, Intern!</h2>
    <p>Clock in and read each request. Tap to skip the small talk.</p>
    <p>You have <b>10 seconds</b> per task. Each success earns one point. The next time you get that job, it gets harder.</p>
    <p>Made a mistake? Keep going. Only running out of time earns a warning.</p>` : `
    <small>02 / HUMAN RESOURCES</small>
    <h2>Three strikes</h2>
    <p><b>01</b> Verbal warning</p>
    <p><b>02</b> Final written warning</p>
    <p><b>03</b> Immediate termination</p>
    <p>Good work won’t erase warnings. Reapply to start a fresh shift.</p>
    <p>Breaks are available after termination.</p>`) +
    '<button id="turn">' + (page ? 'PREVIOUS PAGE' : 'NEXT PAGE') + '</button>'
  const turn = body.querySelector('button')!
  turn.onclick = () => {
    handbook(1 - page)
    body.querySelector('button')!.focus()
  }
}


const profile = employee()
const sign = document.querySelector<HTMLButtonElement>('#sign-score')!

export function finishShift(score: number, best: number) {
  profile.finish(score)
  sign.hidden = !!profile.name || profile.shifts !== 1
  sign.onclick = () => openPanel('signature', best)
}

function identity(best: number, signing: boolean) {
  heading.textContent = signing ? 'HUMAN RESOURCES' : 'EMPLOYEE ID'
  body.innerHTML = `
    <div class="photo" aria-hidden="true"></div>
    <small>COMPANY CO.</small>
    <h2>Intern</h2>
    <p>Salary<br>Experience</p>
    <form>
      <label for="employee-name">${signing ? 'What was your name again?' : 'Display name'}</label>
      <input id="employee-name" maxlength="16" placeholder="Intern" autocomplete="off">
      <button> SAVE </button>
    </form>
    <div class="stats">Personal best <b>${best}</b>
      Shifts finished <b>${profile.shifts}</b>
      Tasks in finished shifts <b>${profile.tasks}</b></div>
    <div class="barcode"></div>
    <p class="fine">Local to this browser. ${signing ? 'Close to keep Intern.' : 'Name changes apply to future shifts.'}</p>`
  const input = body.querySelector('input')!
  input.value = profile.name
  body.querySelector('form')!.onsubmit = e => {
    e.preventDefault()
    profile.rename(input.value, signing)
    panel.close()
    if (signing) sign.hidden = true
  }
}

function leaderboard() {
  heading.textContent = 'TOP SHIFTS'
  body.innerHTML = '<small>COMPANY CO. / THIS BROWSER</small><ol></ol>'
  const list = body.querySelector('ol')!
  if (!profile.top.length) list.textContent = 'No shifts on file. Clock in to get started.'
  for (const entry of profile.top) {
    const row = document.createElement('li')
    const points = document.createElement('b')
    points.textContent = String(entry.score)
    row.append(points, entry.name || 'Intern')
    list.append(row)
  }
}

function updateMusic() {
  const control = body.querySelector('#level')
  if (control) control.textContent = 'MUSIC  ' + musicLabel().toUpperCase()
}
window.addEventListener('musicchange', updateMusic)

const later: Record<string, [string,string]> = {
  calendar: ['ACHIEVEMENTS', 'Your performance review has been rescheduled. Again.'],
  mug: ['COSMETICS', 'Your request for a second mug is awaiting approval.'],
  telephone: ['PRIVATE ROOMS', 'All operators are busy. Please remain employed.']
}

export function openPanel(id: string, best: number) {
  const page = id === 'monitor' ? 'settings' : id
  panel.dataset.page = page
  if (page === 'handbook') handbook()
  else if (page === 'id-badge' || page === 'signature') identity(best, page === 'signature')
  else if (page === 'trophy') leaderboard()
  else if (page === 'settings') {
    heading.textContent = 'CompanyOS'
    body.innerHTML = '<small>CONTROL PANEL / AUDIO</small><h2>Settings</h2><button id="level"></button><p>Tap to cycle volume. M mutes or restores music.</p>'
    body.querySelector('button')!.onclick = cycleMusic
    updateMusic()
    for (const key of ['effects','voices'] as const) {
      const button = document.createElement('button')
      const label = () => { button.textContent = key.toUpperCase() + ' ' + levelName(key).toUpperCase() }
      button.onclick = () => { cycleLevel(key); label() }
      label()
      body.querySelector('p')!.before(button)
    }
  } else {
    const [title, message] = later[page]
    heading.textContent = title
    body.innerHTML = '<small>COMPANY CO.</small><h2>Coming soon</h2><p></p>'
    body.querySelector('p')!.textContent = message
  }
  panel.showModal()
  body.scrollTop = 0
}
