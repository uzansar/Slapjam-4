import { chromium } from 'playwright'
import { timing } from './src/game.ts'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const clock = page.clock
  await clock.install({ time: new Date('2026-01-01T00:00:00Z') })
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
  const session = await page.context().newCDPSession(page)
  const touch = (type, x = 106, y = 660) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchStart' || type === 'touchMove' ? [{ x, y }] : []
  })
  const skip = async job => {
    assert.equal(await page.getAttribute('#station', 'data-job'), job)
    await phase('request')
    await page.touchscreen.tap(150, 300)
    await phase('command')
    await clock.fastForward(timing.command)
    await phase('play')
  }

  await page.touchscreen.tap(195, 698)
  await phase('request')
  await clock.fastForward(timing.request)
  await phase('command')
  await snap('command')
  await clock.fastForward(timing.command)
  await phase('play')
  await snap('play')
  await touch('touchStart')
  await clock.fastForward(4400)
  await snap('pour')
  await touch('touchCancel')
  await clock.fastForward(500)
  await phase('play')
  await touch('touchStart')
  await clock.fastForward(2100)
  await touch('touchEnd')
  await phase('play')
  await snap('full')
  await touch('touchStart', 284)
  await clock.fastForward(2300)
  await snap('siphon')
  await touch('touchEnd')
  await phase('result')
  await snap('success')

  await clock.fastForward(timing.success)
  await phase('request')
  assert.equal(await page.textContent('#speech'), 'Just approve everything.')
  await snap('forms-request')
  await touch('touchStart', 195, 665)
  await clock.fastForward(200)
  await snap('forms-command')
  await clock.fastForward(timing.command)
  await touch('touchEnd')
  await phase('play')
  await snap('forms-play')

  const swipe = async (x, y, cancel = false) => {
    await touch('touchStart', 195, 375)
    await touch('touchMove', x, y)
    await clock.fastForward(80)
    if (cancel) await snap('forms-drag')
    await touch(cancel ? 'touchCancel' : 'touchEnd')
  }
  // Holding the skip through the reveal, swiping an unsigned sheet,
  // and cancelling a long drag must all leave the full stack to file.
  await swipe(320, 375)
  await page.touchscreen.tap(195, 660)
  await clock.fastForward(250)
  await snap('forms-approved')
  await swipe(275, 411, true)
  await snap('forms-returned')
  await swipe(208, 380)
  await swipe(195, 255)
  await snap('forms-next')
  for (const [x,y] of [[80,375], [195,510], [320,375]]) {
    await phase('play')
    await page.touchscreen.tap(195, 660)
    await clock.fastForward(200)
    await swipe(x, y)
  }
  await phase('result')
  await snap('forms-success')

  await page.setViewportSize({ width: 320, height: 568 })
  await clock.fastForward(timing.success)
  await skip('coffee')
  await page.mouse.move(87, 476)
  await page.mouse.down()
  await clock.fastForward(800)
  await page.mouse.up()
  await clock.fastForward(500)
  await page.mouse.down()
  await clock.fastForward(3600)
  await snap('small')
  await page.mouse.move(300, 200)
  await page.mouse.up()
  await phase('result')
  await snap('well-done')

  await clock.fastForward(timing.success)
  await skip('forms')
  for (let i = 0; i < 5; i++) {
    await phase('play')
    await page.mouse.click(160, 480)
    await page.mouse.move(160, 240)
    await page.mouse.down()
    await page.mouse.move(125, 270)
    await clock.fastForward(100)
    await page.mouse.up()
  }
  await phase('result')
  await snap('amazing')

  await clock.fastForward(timing.success)
  await skip('coffee')
  await clock.fastForward(10000)
  await phase('result')
  await snap('verbal')
  await clock.fastForward(timing.warning)
  await skip('forms')
  await snap('forms-six')
  const keyboardStack = async deadline => {
    for (let i = 0; i < 6; i++) {
      await phase('play')
      await page.keyboard.press('Space')
      await page.keyboard.down('ArrowLeft')
      await clock.fastForward(i === 5 ? deadline - 500 : 100)
      await page.keyboard.up('ArrowLeft')
    }
  }
  await keyboardStack(9999)
  await phase('result')
  await clock.fastForward(timing.success)
  await skip('coffee')
  await clock.fastForward(10000)
  await phase('result')
  await snap('written')
  await clock.fastForward(timing.warning)
  await skip('forms')
  await keyboardStack(10000)
  await phase('end')
  assert.equal(await page.textContent('#score'), '5')
  assert.equal(await page.textContent('#reason'), 'We have received your resignation in triplicate.')
  await snap('forms-letter')

  await page.getByRole('button', { name: 'REAPPLY FOR INTERNSHIP' }).tap()
  await skip('coffee')
  await clock.fastForward(10000)
  await phase('result')
  await snap('reapplied')
  await clock.fastForward(timing.warning)
  await skip('forms')
  await clock.fastForward(10000)
  await phase('result')
  await snap('forms-warning')
  await clock.fastForward(timing.warning)
  await skip('coffee')
  await clock.fastForward(5600)
  await page.mouse.move(87, 476)
  await page.mouse.down()
  await clock.fastForward(4400)
  await page.mouse.up()
  await phase('end')
  assert.equal(await page.textContent('#score'), '0')
  assert.equal(await page.textContent('#reason'), 'Unauthorized distribution of decaffeinated beverages.')
  await snap('letter')
  assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), 568)
  console.log('Coffee and paperwork passed on touch, mouse and keyboard, including both dismissals')
} finally {
  await browser.close()
}
