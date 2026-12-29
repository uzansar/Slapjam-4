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
  await skip('coffee')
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
  await pour(4400)
  await file(4)
  await snap('it-request')
  await skip('phone')
  await snap('switchboard')
  for (let i = 0; i < 9; i++) {
    await page.touchscreen.tap(160 + i % 3 * 200, 528 + Math.floor(i / 3) * 200)
  }
  await phase('play')
  await page.mouse.click(560, 528)
  await phase('result')
  await clock.fastForward(timing.success)
  await skip('coffee')
  await pour(5100)
  await file(6)
  await skip('phone')
  await clock.fastForward(10000)
  await phase('result')
  await clock.fastForward(timing.warning)
  await skip('coffee')
  await clock.fastForward(10000)
  await clock.fastForward(timing.warning)
  await skip('forms')
  await clock.fastForward(10000)
  await phase('end')
  assert.equal(await page.textContent('#score'), '5')
  await page.locator('#retry').tap()
  await skip('coffee')
  console.log('720x1280 touch and mouse run passed')
} finally {
  await browser.close()
}
