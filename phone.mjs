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

  await page.locator('#clock-in').tap()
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
    const cells = [[0,4,8], [0,5,10,15], [0,2,6,9,10,15]][tier]
    const size = tier ? 4 : 3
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
    // Blue, green, yellow, red repeat. Empty the first slot before the last two.
    for (let n = 0; n < count; n++) {
      const slot = Math.max(0, n - (count - 3))
      const item = slot || (n ? n + 2 : 0)
      const drawer = (item + 1) % 4
      await drag(30 + slot * 60, 268, drawer % 2 ? 130 : 48, drawer >= 2 ? 169 : 95)
    }
    await phase('result')
    await clock.fastForward(timing.success)
  }

  const signal = async tier => {
    await skip('signal')
    if (!tier) {
      await snap('signal')
      await drag(49,252,20,252)
      await drag(151,252,131,232)
      await snap('broadcast')
    } else {
      const count = tier + 1
      for (let i = 0; i < count; i++) {
        const x = (i + 0.5) * 164 / count + 13
        await drag(x, 252, x - 36, 252)
      }
    }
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

  for (const tier of [0, 1, 2]) {
    await skip('coffee')
    await pour([4400, 5100, 5700][tier])
    await file(4 + tier * 2)
    if (!tier) await snap('it-request')
    await repair(tier)
    await folders(5 + tier * 2)
    await signal(tier)
    await lab(tier + 2)
  }
  for (const job of ['coffee', 'forms', 'phone']) {
    await skip(job)
    await clock.fastForward(timing.play)
    if (job !== 'phone') {
      await phase('result')
      await clock.fastForward(timing.warning)
    }
  }
  await phase('end')
  assert.equal(await page.textContent('#score'), '18')
  await page.locator('#retry').tap()
  await skip('coffee')
  console.log('720x1280 touch and mouse run passed, including 2/3/4 shelf captures')
} finally {
  await browser.close()
}
