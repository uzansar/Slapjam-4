import { Phone } from './src/phone.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Run, timing } from './src/game.ts'
import { Coffee } from './src/coffee.ts'
import { Forms, swipeDistance } from './src/forms.ts'

const createRun = () => new Run(0, () => new Coffee(1))
function play(run, now) {
  assert.equal(run.phase, 'request')
  run.tick(now, true)
  assert.equal(run.phase, 'command')
  run.tick(now + timing.command)
  assert.equal(run.phase, 'play')
  assert.equal(run.remaining, 10000)
  assert.equal(run.job.held, null)
  assert.equal(run.job.level, 0)
  return now + timing.command
}

test('a delayed reveal never shortens input', () => {
  const run = createRun()
  run.tick(timing.request - 1)
  assert.equal(run.phase, 'request')
  run.tick(timing.request)
  assert.equal(run.phase, 'command')
  run.tick(15000)
  assert.equal(run.phase, 'play')
  assert.equal(run.remaining, 10000)
  run.tick(24999)
  assert.equal(run.remaining, 1)
})

test('partial pours persist, cancel never wins, release in band wins', () => {
  const run = createRun()
  const t = play(run, 0)
  run.job.press('pour')
  run.release(t + 1600)
  assert.equal(run.job.hint, false)
  run.tick(t + 2100)
  assert.equal(run.job.level, 0.25)
  run.job.press('pour')
  run.release(t + 4900, true)
  assert.equal(run.job.level, 0.6875)
  assert.equal(run.job.held, null)
  run.release(t + 5000)
  assert.equal(run.score, 0)
  run.job.press('pour')
  run.release(t + 5100)
  assert.equal(run.score, 1)
  assert.equal(run.phase, 'result')
})

test('both extremes clamp, no automatic draining, siphon can win', () => {
  const run = createRun()
  const t = play(run, 0)
  run.job.press('siphon')
  run.release(t + 200)
  assert.equal(run.job.level, 0)
  run.job.press('pour')
  run.release(t + 6800)
  run.tick(t + 7200)
  assert.equal(run.job.level, 1)
  run.job.press('siphon')
  run.release(t + 9500)
  assert.equal(run.score, 1)
  assert.equal(run.strikes, 0)
})

test('full fill at 6400 ms and full suction at 7500 ms', () => {
  const cup = new Coffee(1)
  cup.press('pour')
  cup.advance(6399)
  assert.ok(cup.level < 1)
  cup.advance(1)
  assert.equal(cup.level, 1)
  cup.release(false)
  cup.press('siphon')
  cup.advance(7499)
  assert.ok(cup.level > 0)
  cup.advance(1)
  assert.equal(cup.level, 0)
})

test('pour and suction windows include both edges and exclude adjacent milliseconds', () => {
  for (const [action, start, end] of [['pour', 4160, 4672], ['siphon', 2025, 2625]]) {
    for (const ms of [start - 1, start, end, end + 1]) {
      const run = createRun()
      let t = play(run, 0)
      if (action === 'siphon') {
        run.job.press('pour')
        t += 6400
        run.release(t)
      }
      run.job.press(action)
      run.release(t + ms)
      assert.equal(run.score, Number(ms === start || ms === end), String(ms))
    }
  }
})

test('timeout, win at 9999 ms, timeout, termination and fresh run', () => {
  const run = createRun()
  let t = play(run, 0)
  for (const [i, elapsed] of [10000, 9999, 10000, 10000].entries()) {
    run.tick(t + 5600)
    run.job.press('pour')
    run.release(t + elapsed)
    assert.equal(run.job.held, null)
    assert.equal(run.score, i === 0 ? 0 : 1)
    assert.equal(run.strikes, [1,1,2,3][i])
    if (i === 3) break
    t += elapsed + (run.won ? timing.success : timing.warning)
    run.tick(t)
    t = play(run, t)
  }
  assert.equal(run.phase, 'end')
  run.tick(t + 50000)
  assert.equal(run.employed, t + 10000)
  assert.equal(run.strikes, 3)
  assert.equal(createRun().score + createRun().strikes, 0)
})

test('paperwork scales to ten and ignores invalid, short or cancelled gestures', () => {
  assert.deepEqual([0,1,2,3].map(i => new Forms(i).remaining), [4,6,8,10])
  const forms = new Forms(0)
  assert.equal(forms.press('sheet'), false)
  forms.move(70, 0)
  forms.release(false)
  assert.equal(forms.remaining, 4)
  forms.press('stamp')
  forms.release(true)
  assert.equal(forms.approved, false)
  forms.press('stamp')
  forms.advance(81)
  assert.equal(forms.press('sheet'), false)
  forms.release(false)
  assert.equal(forms.approvedAt, 81)
  assert.equal(forms.press('stamp'), false)
  forms.press('sheet')
  forms.move(-swipeDistance + 1, 0)
  forms.release(false)
  forms.press('sheet')
  forms.move(-50, 80)
  forms.release(true)
  assert.deepEqual([forms.dx, forms.dy, forms.remaining, forms.approved], [0,0,4,true])
  forms.press('sheet')
  forms.move(10, -10)
  forms.release(false)
  assert.deepEqual([forms.index, forms.remaining, forms.approved], [1,3,false])
})

test('only the last swipe scores, and release at zero loses even after approval', () => {
  for (const elapsed of [9999, 10000]) {
    const run = new Run(0, () => new Forms(0))
    run.tick(0, true)
    const t = timing.command
    run.tick(t)
    for (let i = 0; i < 4; i++) {
      run.job.press('stamp')
      run.release(t + i * 500)
      assert.equal(run.score, 0)
      assert.equal(run.job.remaining, 4 - i)
      run.job.press('sheet')
      run.job.move(0, -swipeDistance)
      run.release(t + (i === 3 ? elapsed : i * 500 + 250))
    }
    assert.equal(run.phase, 'result')
    assert.equal(run.score, Number(elapsed < 10000))
    assert.equal(run.strikes, Number(elapsed === 10000))
    assert.equal(run.job.remaining, Number(elapsed === 10000))
    assert.equal(run.job.dragging, false)
  }
})

test('all nine switchboards start broken and can be repaired', () => {
  for (const size of [3,4,5]) for (const variant of [0,1,2]) {
    const phone = new Phone(size, variant)
    assert.ok(phone.tiles.every(Boolean))
    const twice = [[2,0,0],[3,3,0],[4,4,4]][size-3][variant]
    for (const cell of [...phone.tiles.keys(), twice]) {
      assert.equal(phone.connected, false)
      phone.press(cell)
      phone.release(false)
    }
    assert.equal(phone.connected, true)
    assert.equal(phone.lit.size, size * size)
  }
})
