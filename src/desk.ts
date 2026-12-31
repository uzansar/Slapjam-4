import { cycleLevel, levelName } from './effects'
import './desk.css'
import { employee } from './employee'
import { cycleMusic, musicLabel } from './music'
import { achievementStore, achievements, slotNames, slots } from './achievements'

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
  const photo = body.querySelector<HTMLElement>('.photo')
  if (photo) photo.style.backgroundImage = "url('./art/office/clockin-0.png')"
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
  telephone: ['PRIVATE ROOMS', 'All operators are busy. Please remain employed.']
}

function renderAchievements() {
  heading.textContent = 'ACHIEVEMENTS'
  const count = achievementStore.unlockedCount()
  const total = achievements.length
  const pct = Math.round((count / total) * 100)
  body.innerHTML = `
    <div class="ach-summary"><span>COMPANY CO.</span><span>${count} / ${total}</span></div>
    <div class="ach-bar"><div class="ach-fill" style="width:${pct}%"></div></div>
    <div class="ach-list"></div>`
  const list = body.querySelector('.ach-list')!
  for (const ach of achievements) {
    const unlocked = achievementStore.isUnlocked(ach.id)
    const active = achievementStore.equipped(ach.cosmetic.slot) === ach.cosmetic.id
    const card = document.createElement('div')
    card.className = 'ach-card'
    card.dataset.unlocked = String(unlocked)

    const head = document.createElement('div')
    head.className = 'ach-head'
    const title = document.createElement('span')
    title.textContent = ach.name
    const status = document.createElement('span')
    status.className = 'ach-status'
    status.textContent = unlocked ? 'UNLOCKED' : 'LOCKED'
    head.append(title, status)

    const cond = document.createElement('div')
    cond.className = 'ach-cond'
    cond.textContent = ach.condition

    const sub = document.createElement('div')
    sub.className = 'ach-sub'
    sub.textContent = ach.subtitle

    const foot = document.createElement('div')
    foot.className = 'ach-foot'
    const reward = document.createElement('span')
    reward.innerHTML = `Reward: <b>${ach.cosmetic.name}</b>`
    foot.append(reward)

    if (unlocked) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.textContent = active ? 'EQUIPPED' : 'EQUIP'
      btn.onclick = () => {
        achievementStore.equip(ach.cosmetic.slot, active ? '' : ach.cosmetic.id)
        renderAchievements()
      }
      foot.append(btn)
    }

    card.append(head, cond, sub, foot)
    list.append(card)
  }
}

function renderCosmetics() {
  heading.textContent = 'COSMETICS'
  body.innerHTML = '<small>COMPANY CO. / DESK WARDROBE</small><p>Customize your desk props and ID badge. Unlock more via Calendar achievements.</p><div class="cos-groups"></div>'
  const groups = body.querySelector('.cos-groups')!
  for (const slot of slots) {
    const group = document.createElement('div')
    group.className = 'cos-group'
    const h3 = document.createElement('h3')
    h3.textContent = slotNames[slot]
    const row = document.createElement('div')
    row.className = 'cos-row'

    const current = achievementStore.equipped(slot)
    const def = document.createElement('button')
    def.type = 'button'
    def.textContent = 'Standard'
    def.dataset.active = String(current === '')
    def.onclick = () => {
      achievementStore.equip(slot, '')
      renderCosmetics()
    }
    row.append(def)

    for (const ach of achievements.filter(a => a.cosmetic.slot === slot)) {
      const unlocked = achievementStore.isUnlocked(ach.id)
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.active = String(current === ach.cosmetic.id)
      btn.disabled = !unlocked
      btn.textContent = unlocked ? ach.cosmetic.name : `Locked · ${ach.condition}`
      if (unlocked) {
        btn.onclick = () => {
          achievementStore.equip(slot, ach.cosmetic.id)
          renderCosmetics()
        }
      }
      row.append(btn)
    }
    group.append(h3, row)
    groups.append(group)
  }
}

export function openPanel(id: string, best: number) {
  const page = id === 'monitor' ? 'settings' : id
  panel.dataset.page = page
  if (page === 'handbook') handbook()
  else if (page === 'id-badge' || page === 'signature') identity(best, page === 'signature')
  else if (page === 'trophy') leaderboard()
  else if (page === 'calendar') renderAchievements()
  else if (page === 'mug') renderCosmetics()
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
