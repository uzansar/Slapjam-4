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
  const skip = async job => {
    assert.equal(await page.getAttribute('#station', 'data-job'), job)
    await phase('request')
    await page.touchscreen.tap(150, 300)
    await phase('command')
    await clock.fastForward(timing.command)
    await phase('play')
  }

  await page.locator('#clock-in').tap()
  await clock.fastForward(1700)

  // Render every pair to prove the new effect replaces every prior pixel.
  const checked = await page.evaluate(async () => {
    const { jobs } = await import('/src/progression.ts')
    const { officeDamage, incidentImages } = await import('/src/consequences.ts')
    await Promise.all(incidentImages.map(img => img.decode()))
    const host = document.createElement('div')
    const damage = officeDamage(host)
    const canvas = host.firstChild
    const ctx = canvas.getContext('2d')
    const hasInk = (x,y,w,h) => ctx.getImageData(x,y,w,h).data.some(Boolean)
    function render(kind, score=0, elapsed=0) {
      damage.warning(kind)
      damage.show(score,elapsed)
      if (!hasInk(220,192,140,280) || hasInk(0,0,220,640) || hasInk(0,472,360,168))
        throw Error(kind + ' had missing or misplaced artwork')
      // Use opaque coverage rather than encoded PNG bytes. Browsers can
      // switch between GPU and software filtering on repeated readbacks.
      return ctx.getImageData(220,192,140,280).data.filter((_,i)=>i%4===3).map(a=>a>32?1:0).join('')
    }
    render(jobs[0])
    render(jobs[0])
    const reference = jobs.map(kind => render(kind))
    for (const first of jobs) {
      for (const [i,second] of jobs.entries()) {
        render(first,20,420)
        if(render(second)!==reference[i]) throw Error(first+' leaked into '+second)
      }
    }
    return new Set(reference).size
  })
  assert.equal(checked,11)
  const layer = page.locator('#office-damage')
  const pixels = () => layer.evaluate(canvas=>canvas.toDataURL())
  const blank = await pixels()
  let first
  for(let i=0;i<3;i++){
    await skip(await page.getAttribute('#station','data-job'))
    await clock.fastForward(timing.play)
    if(i===2)break
    await phase('result')
    await clock.fastForward(timing.warning)
    await phase('request')
    assert.notEqual(await pixels(),blank)
    if(i===0) first = await pixels()
    else assert.notEqual(await pixels(),first)
    const visitor = page.locator('#behind-desk [class*="walk-in-"]')
    assert.equal(await visitor.evaluate(el=>getComputedStyle(el).animationDelay),'1s')
    await page.evaluate(()=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=250}))
    await page.screenshot({path:'test-results/aisle-'+i+'.png'})
    await page.evaluate(()=>document.getAnimations().forEach(a=>a.currentTime=1320))
    await page.screenshot({path:'test-results/entering-'+i+'.png'})
    await page.evaluate(()=>document.getAnimations().forEach(a=>a.play()))
    await clock.fastForward(timing.request)
    await phase('request')
  }
  await phase('end')
  await page.locator('#retry').tap()
  await phase('request')
  assert.equal(await pixels(),blank)
  // A successful assignment retains the preceding incident and normal pace.
  await skip('coffee')
  await clock.fastForward(timing.play)
  await clock.fastForward(timing.warning)
  const coffee = await pixels()
  await skip('forms')
  for (let i=0;i<4;i++) {
    await page.touchscreen.tap(360,1092)
    await page.mouse.move(360,530)
    await page.mouse.down()
    await page.mouse.move(630,550)
    await page.mouse.up()
  }
  await phase('result')
  await clock.fastForward(timing.success)
  await phase('request')
  assert.equal(await pixels(),coffee)
  await clock.fastForward(timing.request)
  await phase('command')
  console.log('All 121 combinations, warning reveals, success and reapplication passed')
}finally{await browser.close()}
