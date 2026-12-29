import test from 'node:test'
import assert from 'node:assert/strict'
import { Run } from './src/game.ts'

function open() {
  const g = new Run(0,()=>0)
  g.tick(1399)
  assert.equal(g.phase,'command')
  g.tick(1400)
  assert.equal(g.phase,'play')
  return g
}
function next(g) {
  const time = g.since
  g.tick(time+1899)
  assert.equal(g.phase,'command')
  g.tick(time+1900)
  assert.equal(g.phase,'play')
  assert.equal(g.coffee.pouring,false)
}
test('timeout, last-millisecond win, timeout, termination, retry',()=>{
  const g=open()
  g.coffee.pouring=true
  g.tick(11400)
  assert.equal(g.strikes,1)
  next(g)
  g.tick(g.since+8300)
  g.coffee.pouring=true
  g.release(g.since+9999)
  g.tick(g.since+1)
  assert.equal(g.jobs,1)
  assert.equal(g.strikes,1)
  next(g)
  g.tick(g.since+10000)
  assert.equal(g.strikes,2)
  next(g)
  g.tick(g.since+10000)
  g.tick(g.since+20000)
  assert.equal(g.phase,'end')
  assert.equal(g.jobs,1)
  assert.equal(g.strikes,3)
  const retry=new Run(g.last)
  assert.equal(retry.jobs+retry.strikes,0)
})
test('overflow drains below target, early release and top-up',()=>{
  const g=open()
  const cup=g.coffee
  cup.pouring=true
  g.tick(4000)
  assert.ok(cup.draining)
  g.release(4300)
  g.tick(4700)
  assert.ok(!cup.draining && cup.level<cup.low)
  cup.pouring=true
  g.release(5000)
  assert.equal(g.jobs,0)
  cup.pouring=true
  g.release(5700)
  assert.equal(g.jobs,1)
  assert.equal(g.strikes,0)
})
