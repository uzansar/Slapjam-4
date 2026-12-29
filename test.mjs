import test from 'node:test'
import assert from 'node:assert/strict'
import { Run, timing } from './src/game.ts'
import { Coffee } from './src/coffee.ts'

const createRun = () => new Run(0, () => new Coffee(1, 0))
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
  run.release(t + 900)
  assert.equal(run.job.hint, false)
  run.tick(t + 1400)
  assert.equal(run.job.level, 0.3)
  run.job.press('pour')
  run.release(t + 2300, true)
  assert.equal(run.job.level, 0.6)
  assert.equal(run.job.held, null)
  run.release(t + 2400)
  assert.equal(run.jobs, 0)
  run.job.press('pour')
  run.release(t + 2500)
  assert.equal(run.jobs, 1)
  assert.equal(run.phase, 'result')
})

test('both extremes clamp, no automatic draining, siphon can win', () => {
  const run = createRun()
  const t = play(run, 0)
  run.job.press('siphon')
  run.release(t + 200)
  assert.equal(run.job.level, 0)
  run.job.press('pour')
  run.release(t + 4500)
  run.tick(t + 6000)
  assert.equal(run.job.level, 1)
  run.job.press('siphon')
  run.release(t + 7000)
  assert.equal(run.jobs, 1)
  assert.equal(run.strikes, 0)
})

test('both boundaries count as inside', () => {
  for (const ms of [1560, 2400]) {
    const run = createRun()
    const t = play(run, 0)
    run.job.press('pour')
    run.release(t + ms)
    assert.equal(run.jobs, 1)
  }
})

test('timeout, win at 9999 ms, timeout, termination and fresh run', () => {
  const run = createRun()
  let t = play(run, 0)
  for (const [i, elapsed] of [10000, 9999, 10000, 10000].entries()) {
    run.tick(t + 8000)
    run.job.press('pour')
    run.release(t + elapsed)
    assert.equal(run.job.held, null)
    assert.equal(run.jobs, i === 0 ? 0 : 1)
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
  assert.equal(createRun().jobs + createRun().strikes, 0)
})
