import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const url = process.argv[2] ?? 'http://localhost:5184/'
  const loading = await browser.newPage()
  const gate = Promise.withResolvers()
  await loading.route('**/art/coffee.png', async route => {
    await gate.promise
    await route.abort()
  }, { times: 1 })
  await loading.goto(url, { waitUntil: 'domcontentloaded' })
  assert.ok(await loading.locator('#clock-in').isDisabled())
  gate.resolve()
  await loading.getByRole('alert').waitFor()
  await loading.getByRole('button', { name: 'RELOAD' }).click()
  await loading.getByRole('button', { name: 'CLOCK IN', disabled: false }).waitFor()
  await loading.close()
  console.log('Slow loading, failed loading and reload passed')

  for (const [width, height, input] of [
    [390, 844, 'touch'], [320, 568, 'Enter'], [1280, 720, 'Space'], [414, 896, 'mouse']
  ]) {
    const page = await browser.newPage({
      viewport: { width, height }, hasTouch: input === 'touch', isMobile: input === 'touch'
    })
    await page.goto(url)
    await page.evaluate(() => Promise.all([
      document.fonts.ready, ...Array.from(document.images, image => image.decode())
    ]))
    const button = page.getByRole('button', { name: 'CLOCK IN', exact: true })
    const room = page.locator('#room')
    const frame = await room.boundingBox()
    const box = await button.boundingBox()
    assert.ok(frame && box && Math.abs(frame.width * 16 / 9 - frame.height) < 1)
    assert.ok(box.height >= 44 && box.y + box.height < height)
    assert.ok(await page.locator('#title').isVisible())
    assert.ok(await page.locator('#request').isHidden())
    const snap = state => page.screenshot({ path: 'test-results/' + state + '-' + width + '.png' })
    await snap('menu')
    if (width === 414) {
      const trophy = page.locator('[data-prop="trophy"]')
      await trophy.hover()
      assert.equal(await trophy.getAttribute('data-label'), 'LEADERBOARDS')
      await snap('menu-hover')
      await trophy.click()
      await page.locator('#close-panel').click()
      assert.ok(await page.locator('#request').isHidden())
      assert.ok(await page.locator('#title').isVisible())
    }
    if (input === 'touch') await button.tap()
    else if (input === 'mouse') await button.click()
    else {
      await page.keyboard.press('Tab')
      assert.ok(await button.evaluate(el => el === document.activeElement))
      await page.keyboard.press(input)
    }
    if (width === 390) {
      await page.waitForTimeout(800)
      await snap('clockin-mid')
    }
    await page.locator('#request').waitFor({ state: 'visible' })
    assert.ok(await button.isHidden() && await page.locator('#title').isHidden())
    assert.match(await room.getAttribute('src') ?? '', /clockin-5(-blink|-turn)?\.png$/)
    assert.ok(await page.locator('#manager').isVisible())
    assert.match(await page.locator('#speech').textContent() ?? '', /^You're the intern\?\s*Coffee\.$/)
    assert.deepEqual(await room.boundingBox(), frame)
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), height)
    await snap('request')
    console.log(width, height, input, 'passed')
    await page.close()
  }
} finally {
  await browser.close()
}
