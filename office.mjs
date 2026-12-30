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
  await loading.locator('#skip-intro').waitFor({ state: 'visible' })
  await loading.locator('#skip-intro').click()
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
    const intro = page.locator('#intro')
    const skip = page.locator('#skip-intro')
    await intro.waitFor({ state: 'visible' })
    const skipBox = await skip.boundingBox()
    assert.ok(skipBox && skipBox.width >= 44 && skipBox.height >= 44)
    const introFrame = await intro.boundingBox()
    assert.ok(introFrame)
    if (input === 'touch') await page.touchscreen.tap(introFrame.x + introFrame.width / 2, introFrame.y + introFrame.height / 2)
    else await page.mouse.click(introFrame.x + introFrame.width / 2, introFrame.y + introFrame.height / 2)
    assert.ok(await intro.isVisible())
    if (input === 'touch') await skip.tap()
    else await skip.click()
    await intro.waitFor({ state: 'hidden' })

    if (width === 414) {
      await page.locator('#replay-intro').click()
      await intro.waitFor({ state: 'visible' })
      await skip.click()
      await intro.waitFor({ state: 'hidden' })
    }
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
      await trophy.click()
      assert.ok(await page.locator('#request').isHidden())
      assert.ok(await page.locator('#title').isVisible())
      await snap('menu-hover')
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
    assert.ok((await room.getAttribute('src'))?.endsWith('clockin-5.png'))
    assert.ok(await page.locator('#manager').isVisible())
    assert.match(await page.locator('#speech').textContent() ?? '', /^You're the intern\?\s*Coffee\.$/)
    assert.deepEqual(await room.boundingBox(), frame)
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), height)
    await snap('request')
    console.log(width, height, input, 'passed')
    await page.close()
  }

  // Capture key intro beats deterministically at 720x1280 for visual review.
  const introPage = await browser.newPage({ viewport: { width: 720, height: 1280 } })
  const clock = introPage.clock
  await clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await introPage.goto(url)
  await introPage.evaluate(() => Promise.all([
    document.fonts.ready, ...Array.from(document.images, image => image.decode())
  ]))
  await introPage.locator('#intro').waitFor({ state: 'visible' })
  await clock.pauseAt(new Date('2026-01-01T00:01:00Z'))
  await introPage.locator('#replay-intro').click()
  await clock.fastForward(1150)
  await introPage.screenshot({ path: 'test-results/intro-dorm.png' })
  await clock.fastForward(500)
  await introPage.screenshot({ path: 'test-results/intro-surprise.png' })
  await clock.fastForward(3000)
  await introPage.screenshot({ path: 'test-results/intro-letter.png' })
  await clock.fastForward(3800)
  await introPage.screenshot({ path: 'test-results/intro-reveal.png' })
  await clock.fastForward(2200)
  await introPage.screenshot({ path: 'test-results/intro-scramble.png' })
  await introPage.close()
} finally {
  await browser.close()
}
