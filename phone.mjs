import { chromium } from 'playwright'
import { timing } from './src/game.ts'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 720, height: 1280 }, hasTouch: true, isMobile: true
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const clock = page.clock
  await clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.addInitScript(() => { Math.random = () => 0 })
  await page.goto(process.argv[2] ?? 'http://localhost:5184/')
  await page.evaluate(() => Promise.all([
    document.fonts.ready, ...Array.from(document.images, image => image.decode())
  ]))
  await clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  const phase = async expected => {
    assert.equal(await page.getAttribute('#station', 'data-phase'), expected)
    assert.deepEqual(errors, [])
  }
  const snap = name => page.screenshot({ path: 'test-results/' + name + '.png' })
  const skip = async job => {
    assert.equal(await page.getAttribute('#station', 'data-job'), job)
    await phase('request')
    await page.touchscreen.tap(150, 300)
    await phase('command')
    await clock.fastForward(timing.command)
    await phase('play')
  }

  const music = page.locator('#soundtrack')
  await snap('music-menu')
  await page.locator('[data-prop=radio]').tap()
  assert.equal(await music.evaluate(t => t.paused), true)
  assert.equal(await page.evaluate(() => localStorage.getItem('company-co.music')), 'off')
  for (const volume of [0.15,0.32,0.55,0]) {
    await page.locator('[data-prop=radio]').tap()
    assert.equal(await music.evaluate(t => t.volume), volume)
  }
  await page.keyboard.press('m')
  await page.locator('[data-prop=handbook]').tap()
  await page.locator('#turn').tap()
  assert.match(await page.innerText('#panel-body'), /Three strikes/)
  await page.keyboard.press('Escape')
  await page.locator('[data-prop=monitor]').tap()
  await page.locator('#level').tap()
  assert.match(await page.getAttribute('[data-prop=radio]', 'data-label'), /MUTE/)
  await page.keyboard.press('m')
  await page.locator('#close-panel').tap()
  await music.evaluate(async t => {
    if (t.paused) throw Error('Music did not resume')
    if (!t.duration) await new Promise(resolve => t.onloadedmetadata = resolve)
    t.currentTime = t.duration - 0.25
  })
  await page.waitForFunction(() => document.querySelector('#soundtrack').currentTime < 1, null, {polling: 50, timeout: 5000})
  await page.locator('#clock-in').tap()
  await clock.fastForward(1700)
  const pour = async ms => {
    await page.mouse.move(196, 1080)
    await page.mouse.down()
    await clock.fastForward(ms)
    await page.mouse.up()
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const file = async count => {
    await skip('forms')
    for (let i = 0; i < count; i++) {
      await phase('play')
      await page.touchscreen.tap(360, 1092)
      await page.mouse.move(360, 530)
      await page.mouse.down()
      await page.mouse.move(630, 550)
      await page.mouse.up()
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const drag = async (x,y,a,b) => {
    await page.mouse.move(x*4,y*4)
    await page.mouse.down()
    await page.mouse.move(a*4,b*4)
    await page.mouse.up()
  }
  // Exercise the production sequence in one page, with Math.random fixed at zero.
  const repair = async tier => {
    await skip('phone')
    if (!tier) await snap('switchboard')
    const cells = [[0,4,8], [0,5,10,15], [0,4,5,10,11,15], [0,6,11,13,9,14,24]][tier]
    const size = [3,4,4,5][tier]
    for (const i of cells) {
      const x = 15 + (i % size + 0.5) * 150 / size
      const y = 107 + (Math.floor(i / size) + 0.5) * 150 / size
      await page.touchscreen.tap(x * 4, y * 4)
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }

  const folders = async count => {
    await skip('folders')
    if (count === 5) await snap('folders')
    for (let n = 0; n < count; n++) {
      const drawer = (n+1)%4
      await drag(90,268,drawer%2 ? 130 : 48,drawer>=2 ? 169 : 95)
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }

  const signal = async tier => {
    await skip('signal')
    if (!tier) await snap('signal')
    const count = [2,2,3,4][tier]
    for(let i=0;i<count;i++){
      const x = (i+0.5)*164/count+8
      await drag(x,252,x+(i===1?1:-1)*(tier?30:19),252)
    }
    if (!tier) await snap('broadcast')
    await phase('result')
    await clock.fastForward(timing.success)
  }

  const lab = async rows => {
    if (rows === 2) await snap('scientist')
    await skip('hamster')
    // Center of the first pass, except for three rows where we wait for
    // the second shelf. Include a miss and a right-edge catch in this run.
    if (rows === 2) {
      await clock.fastForward(335)
      await page.touchscreen.tap(360, 1136)
      await clock.fastForward(130)
      await phase('play')
      await snap('lab-2-miss')
      await clock.fastForward(210)
    } else {
      await clock.fastForward(rows === 3 ? 1770 : 525)
    }
    await snap('lab-' + rows + '-play')
    if (rows === 4) await clock.fastForward(380)
    const y = rows === 2 ? 160 : rows === 3 ? 201 : 98
    await page.touchscreen.tap(rows === 4 ? 680 : 360, y * 4)
    await phase('result')
    await clock.fastForward(450)
    await snap('lab-' + rows + '-win')
    await clock.fastForward(timing.success - 450)
  }

  const fire = async tier => {
    if (!tier) await snap('copier-request')
    await skip('fire')
    const fires = [[49,116],[130,187],[122,88],[49,207],[90,151],[132,137]]
    if (!tier) await snap('copier')
    for (const [x,y] of fires.slice(0, 3+tier)) {
      await page.mouse.move(x*4,y*4)
      await page.mouse.down()
      if (!tier && x === 49) {
        await clock.fastForward(320)
        await snap('foam')
      }
      await clock.fastForward(1150)
      await page.mouse.up()
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const accounting = async tier => {
    if (!tier) await snap('lunch-request')
    await skip('accounting')
    await clock.fastForward(400)
    if (!tier) await snap('lunch')
    for (let i=0; i<7+2*tier; i++) {
      await page.mouse.move(360,1024)
      await page.mouse.down()
      await clock.fastForward(100)
      await page.mouse.move(i%2 ? 200 : 520,504)
      await page.mouse.up()
      await clock.fastForward(180)
      if (!tier && !i) await snap('tentacle')
      await clock.fastForward(220)
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const blackHole = async tier => {
    if (!tier) await snap('void-request')
    await skip('void')
    if (!tier) {
      await snap('void')
      await page.touchscreen.tap(516,912)
      await phase('play')
    }
    await clock.fastForward(300)
    for (let i=0; i<10+2*tier; i++) {
      // Zero RNG cycles triangle, circle, square, star.
      await page.touchscreen.tap(i % 2 ? 516 : 204, i % 4 < 2 ? 912 : 1136)
      if (tier === 0 && i === 5) await snap('void-progress')
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }

  // Follow the game rather than assuming a fixed rotation.
  const waste = async tier => {
    await skip('waste')
    const routes = Math.min(4, tier+2)
    const order = [1,0,...Array.from({length:routes-2},(_,i)=>i+2),0,1,2,3]
    for(let i=0;i<[4,5,6,7][tier];i++){
      await page.touchscreen.tap(360,4*Math.round(225+75*order[i]/(routes-1)))
      await clock.fastForward(i ? [1650,1400,1170,1020][tier] : 2000)
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const invasion = async tier => {
    await skip('invasion')
    const steer = async (key, ms) => {
      await page.keyboard.down(key)
      await clock.fastForward(ms)
      await page.keyboard.up(key)
    }
    await page.mouse.move(48*4,252*4)
    await page.mouse.down()
    await clock.fastForward(260)
    await page.touchscreen.tap(560,1100)
    await page.mouse.up()
    if (!tier) await snap('invasion-hit')
    await steer('ArrowDown',530)
    if(tier===3) await page.keyboard.press('Space')
    await steer('a',435)
    await page.touchscreen.tap(560,1100)
    if(tier>=1) {
      await steer('ArrowUp',530)
      await page.keyboard.press('Space')
    }
    await steer('d',920)
    if(tier>=2) await page.keyboard.press('Space')
    if(tier>=1) await steer('s',530)
    await page.mouse.click(560,1100)
    await phase('result')
    await clock.fastForward(timing.success)
  }
  const handlers = {
    coffee: async tier => { await skip('coffee'); await pour([4400,5100,5700,6400][tier]) },
    forms: tier => file(4 + tier*2),
    phone: repair, signal, hamster: tier => lab(Math.min(4,2+tier)),
    folders: tier => folders(5 + tier*2), fire, accounting, void: blackHole, waste, invasion
  }
  const counts = {}
  for (let i = 0; i < 22; i++) {
    const job = await page.getAttribute('#station','data-job')
    if (!i) assert.equal(job,'coffee')
    const portrait = { waste: 'agent', invasion: 'agent', signal: 'it-signal', fire: 'it-fire', void: 'scientist-void', hamster: 'scientist', phone: 'it' }[job]
    if (portrait) assert.ok(await page.isVisible('#' + portrait))
    if (job === 'signal' && !counts.signal) await snap('signal-request')
    if (job === 'phone' && !counts.phone) await snap('it-request')
    const repeat = counts[job] ?? 0
    await handlers[job](Math.min(3,repeat))
    counts[job] = repeat + 1
  }
  assert.equal(Object.keys(counts).length,11)
  for (let i=0;i<3;i++) {
    await skip(await page.getAttribute('#station','data-job'))
    await clock.fastForward(timing.play)
    if (i < 2) {
      await phase('result')
      await clock.fastForward(timing.warning)
    }
  }
  await phase('end')
  assert.ok(await music.evaluate(t => t.paused && t.currentTime === 0))
  await snap('personal-best')
  assert.equal(await page.textContent('#best-score'), '22')
  assert.ok(await page.isVisible('#new-best'))
  const record = await page.evaluate(()=>localStorage.getItem('company-co.best.v1'))
  assert.equal(JSON.parse(record).score,22)
  assert.equal(await page.textContent('#score'), '22')
  await page.locator('#sign-score').tap()
  await page.locator('#employee-name').pressSequentially('Max')
  await page.keyboard.press('Enter')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('company-co.employee.v1')))
  assert.deepEqual(saved.top, [{name:'Max', score:22, shift:1}])
  await page.locator('#retry').tap()
  assert.ok(await music.evaluate(t => !t.paused))
  await skip('coffee')
  // Test a saved difficulty link, timeout, replay, and changing jobs mid-round.
  await page.goto(new URL('?playtest=black-hole&level=4',page.url()).href)
  const play = page.locator('#playtest button')
  await play.click()
  await clock.fastForward(timing.command)
  await phase('play')
  assert.equal(await page.getAttribute('#station','data-job'),'void')
  await snap('practice-black-hole')
  await clock.fastForward(timing.play)
  await phase('result')
  assert.equal(await play.innerText(),'Replay')
  await play.click()
  await phase('command')
  await page.selectOption('[aria-label="Difficulty"]','1')
  await page.selectOption('[aria-label="Assignment"]','forms')
  await clock.fastForward(timing.command)
  await phase('play')
  await snap('practice-forms')
  assert.equal(await page.evaluate(()=>localStorage.getItem('company-co.best.v1')),record)
  console.log('720x1280 touch and mouse run passed, including all eleven assignments')
} finally {
  await browser.close()
}
