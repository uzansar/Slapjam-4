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
  const parts=()=>page.locator('#office-damage').evaluate(canvas=>{
    const ctx=canvas.getContext('2d')
    return [[0,200],[200,120]].map(([y,h])=>Array.from(ctx.getImageData(0,y,180,h).data).reduce((a,b)=>a+b,0))
  })
  const pairs = await page.evaluate(async () => {
    const { jobs } = await import('/src/progression.ts')
    const { officeDamage } = await import('/src/consequences.ts')
    const host = document.createElement('div')
    const art = officeDamage(host)
    const ctx = host.firstChild.getContext('2d')
    const ink = (y,h) => ctx.getImageData(0,y,180,h).data.some(Boolean)
    return jobs.every(kind => {
      art.reset()
      art.warning(1,kind)
      if (ink(0,200) || !ink(200,120)) return false
      art.reset()
      art.warning(2,kind)
      return ink(0,200) && !ink(200,120)
    })
  })
  assert.ok(pairs)
  let desk
  for(let i=0;i<3;i++){
    await skip(await page.getAttribute('#station','data-job'))
    await clock.fastForward(10010)
    if(i===2)break
    await phase('result')
    await clock.fastForward(1900)
    await phase('request')
    await clock.fastForward(1450)
    const [bg,d]=await parts()
    if(i===0){desk=d;assert.ok(d>0 && !bg)}
    else {assert.equal(d,desk);assert.ok(bg)}

  }
  await phase('end')
  await page.locator('#retry').tap()
  await phase('request')
  assert.deepEqual(await parts(),[0,0])
  console.log('Two warnings, termination and reapplication passed')
}finally{await browser.close()}
