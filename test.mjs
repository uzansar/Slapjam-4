import { Waste } from './src/waste.ts'
import { Invasion } from './src/invasion.ts'
import { createShift, jobs } from './src/progression.ts'
import { createRecords } from './src/records.ts'
import { Accounting, Fire, VoidTask, tickAssignment } from './src/hazards.ts'
import { Deck, Folders, Signal, Hamster } from './src/assignments.ts'
import { Phone, PhoneDeck, boards } from './src/phone.ts'
import { internReply, wearFrame, wearStage, wearTurnFrame } from './src/intern.ts'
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

test('all 24 phone layouts accept a partial route with every cell turnable', () => {
  for (const tier of [0,1,2,3]) for (let variant = 0; variant < boards[[3,4,4,5][tier]-3].length; variant++) {
    const size = [3,4,4,5][tier]
    const job = new Phone(size,variant,tier === 2)
    const cells = [0]
    for (const dir of boards[size-3][variant]) cells.push(cells.at(-1)+({E:1,S:size,W:-1,N:-size})[dir])
    assert.ok(job.tiles.every(Boolean))
    const count = [3,4,6,7][tier]
    for (let i=0;i<count;i++) {
      assert.equal(job.connected,false)
      job.press(cells[Math.floor((i+.5)*cells.length/count)])
      job.release(false)
    }
    assert.equal(job.connected,true)
    assert.ok(job.lit.size < size*size)
  }
})

test('PhoneDeck never repeats back-to-back across reshuffles', () => {
  const deck = new PhoneDeck(6)
  let prev = -1
  for (let i = 0; i < 60; i++) {
    const next = deck.draw()
    assert.notEqual(next, prev)
    prev = next
  }
})

test('no repeat in a stack, including across reshuffles', () => {
  const deck = new Deck(24)
  const first = deck.draw(4,0)
  assert.equal(first[0],0)
  assert.equal(new Set([...first,...deck.draw(6),...deck.draw(8)]).size,18)
  for(let i=0;i<10;i++) assert.equal(new Set(deck.draw(10)).size,10)
})

test('a folder returns after a wrong drop', () => {
  const f = new Folders([0,1,2,3,4],()=>0)
  f.press(30,260)
  f.move(48,90)
  assert.equal(f.release(false),false)
  assert.equal(f.queue.length,5)
})
test('turn locks and cannot be undone', () => {
  const s = new Signal(0,()=>0)
  assert.ok(s.dials.every(d=>d.value===0 && Math.abs(d.goal)>=0.85))
  s.press(49,252)
  s.move(30,252)
  assert.equal(s.dials[0].locked,false)
  s.release(true)
  assert.equal(s.dials[0].locked,false)
  s.press(49,252)
  s.release(false)
  assert.ok(s.dials[0].locked)
  assert.equal(s.press(49,252),false)
  s.press(150,252)
  s.move(143,266)
  assert.ok(s.release(false))
})

test('hamster crosses straight on the correct shelf at each tier, then changes shelf', () => {
  for (const [tier, rows, crossing] of [[0,2,1350],[1,3,1180],[2,4,1050],[3,4,950]]) {
    const h = new Hamster(tier, () => 0)
    assert.equal(h.rows, rows)
    assert.equal(h.crossing, crossing)
    for (let row = 0; row < rows; row++) {
      const bottom = 304 - (rows - 1 - row) * 248 / rows
      assert.equal(h.row, row)
      assert.equal(h.y + 20, bottom)
      h.advance(crossing / 2)
      assert.equal(h.x, 90)
      assert.equal(h.y + 20, bottom)
      h.advance(crossing / 2 - 1)
      assert.equal(h.row, row)
      assert.ok(h.x > 180)
      h.advance(1)
      assert.notEqual(h.row, row)
      assert.ok(h.x < 0)
    }
  }
})

test('jumping several crossings consumes the same shelf and direction choices', () => {
  const choices = [0, 0, .99, .99, .5, .1, .1, .8]
  const create = () => {
    let index = 0
    return new Hamster(2, () => choices[index++])
  }
  const stepped = create(), jump = create()
  stepped.advance(1050)
  assert.equal(stepped.row, 3)
  assert.equal(stepped.direction, -1)
  stepped.advance(1050)
  assert.equal(stepped.row, 1)
  stepped.advance(1200)
  jump.advance(3300)
  assert.deepEqual([jump.row, jump.direction, jump.x], [stepped.row, stepped.direction, stepped.x])
})

test('miss briefly drops an empty glass, then a forgiving tap catches on the same pass', () => {
  const h = new Hamster(0, () => 0)
  h.advance(445)
  h.press(95, 284)
  assert.equal(h.release(false), false)
  assert.deepEqual(h.miss, { x: 95, bottom: 304, age: 0 })
  h.advance(229)
  assert.equal(h.press(h.x, h.y), false)
  h.advance(1)
  assert.equal(h.miss, undefined)
  assert.equal(h.x, 90)
  assert.ok(h.press(h.x + 27, h.y - 24))
  assert.ok(h.release(false))
  h.advance(500)
  assert.equal(h.x, 90)
})

test('caught hamster and glass fit on screen at both edges', () => {
  for (const direction of [0, .99]) {
    const h = new Hamster(3, () => direction)
    h.advance(95)
    assert.ok(h.press(h.direction === 1 ? 1 : 179, h.y))
    assert.ok(h.release(false))
    assert.equal(h.catchX, h.direction === 1 ? 24 : 156)
    assert.ok(h.catchX - 22 >= 0 && h.catchX + 22 <= 180)
  }
})

test('lab prompt holds still and a catch must precede the ten-second deadline', () => {
  for (const elapsed of [9999, 10000]) {
    const run = new Run(0, () => new Hamster(0, () => 0))
    run.tick(0, true)
    run.tick(timing.command - 1)
    assert.equal(run.job.elapsed, 0)
    run.tick(timing.command)
    assert.equal(run.remaining, 10000)
    const now = timing.command + elapsed
    run.tick(now)
    if (run.phase === 'play') {
      run.job.press(run.job.x, run.job.y)
      run.release(now)
    }
    assert.equal(run.phase, 'result')
    assert.equal(run.score, Number(elapsed < 10000))
    assert.equal(run.strikes, Number(elapsed === 10000))
  }
})

function hazardRun(job) {
  const run = new Run(0, () => job)
  run.tick(0, true)
  run.tick(timing.command)
  return run
}

test('hazards scale to four tiers and void sequences are injectable', () => {
  for (let i = 0; i < 4; i++) {
    assert.equal(new Fire(i).fires.length, 3 + i)
    assert.equal(new Accounting(i).remaining, 7 + 2*i)
    assert.deepEqual(new VoidTask(i, () => 0).sequence,
      Array.from({ length: 10 + i * 2 }, (_, j) => j % 4))
  }
})

test('fire keeps partial cooling, stops on cancel, and scores mid-sweep', () => {
  const fire = new Fire(0)
  const run = hazardRun(fire)
  const t = timing.command
  fire.press(73, 116)
  run.release(t + 550, true)
  run.tick(t + 1000)
  assert.equal(fire.fires[0].heat, 0.5)
  assert.equal(fire.held, false)
  fire.press(49, 116)
  tickAssignment(run, t + 1550)
  fire.move(130, 187)
  tickAssignment(run, t + 2649)
  assert.equal(run.score, 0)
  tickAssignment(run, t + 2650)
  fire.move(122,88)
  tickAssignment(run, t + 3750)
  assert.equal(run.score, 1)
  assert.equal(fire.held, false)
})

test('fire completion before zero survives a delayed frame, exactly zero times out', () => {
  for (const end of [9999, 10000]) {
    const fire = new Fire(0)
    const run = hazardRun(fire)
    fire.press(49, 116)
    run.release(timing.command + 1100)
    fire.press(122,88)
    run.release(timing.command + 2200)
    run.tick(timing.command + end - 1100)
    fire.press(130, 187)
    tickAssignment(run, timing.command + 10010)
    assert.equal(run.score, Number(end < 10000))
    assert.equal(run.strikes, Number(end === 10000))
  }
})

test('weak or slow throws bounce back, cancelled throws stay put, diagonal flicks count', () => {
  const a = new Accounting(0)
  for (const [x, y, ms] of [[90, 250, 20], [90, 211, 1000], [170, 230, 80]]) {
    assert.ok(a.press(90, 256))
    a.move(x, y)
    a.advance(ms)
    a.release(false)
    a.advance(210)
    assert.equal(a.flight.good, false)
    assert.equal(a.flight.y, 166)
    assert.equal(a.press(90, 256), false)
    a.advance(210)
    assert.equal(a.flight, null)
    assert.equal(a.remaining, 7)
    assert.equal(a.item, 0)
  }
  a.press(90, 256)
  a.move(55, 205)
  a.release(true)
  assert.equal(a.flight, null)
  a.press(90, 256)
  a.move(55, 205)
  a.advance(140)
  a.release(false)
  a.advance(177)
  assert.ok(a.flight.good && a.flight.y < 91)
  a.advance(90)
  assert.ok(a.flight.y > 90 && a.entry > 0)
  a.advance(73)
  assert.equal(a.item, 1)
  assert.equal(a.remaining, 6)
  a.advance(180)
  assert.equal(a.entry, 1)
})

test('last catch wins after flight, even when a valid flick has only 1ms left', () => {
  for (const end of [4000, 9999, 10000]) {
    const a = new Accounting(0)
    const run = hazardRun(a)
    for (const at of [120, 660, 1200, 1740, 2280, 2820, end]) {
      run.tick(timing.command + at - 120)
      assert.ok(a.press(90, 256))
      a.move(90, 175)
      run.release(timing.command + at)
    }
    assert.equal(run.score, 0)
    tickAssignment(run, timing.command + end + 420)
    assert.equal(run.score, Number(end < 10000))
    assert.equal(run.strikes, Number(end === 10000))
  }
})

test('void ignores gaps and retains progress on a 300ms input lock', () => {
  const v = new VoidTask(0, () => 0)
  const run = hazardRun(v)
  assert.equal(v.press(90, 256), false)
  v.press(51, 228)
  run.release(timing.command)
  v.press(51, 284)
  run.release(timing.command)
  run.tick(timing.command + 299)
  assert.equal(v.press(129,228), false)
  assert.equal(v.wrong, 2)
  assert.equal(v.index, 1)
  run.tick(timing.command + 300)
  assert.equal(v.wrong, -1)
  for (const id of [1,2,3,0,1,2,3,0,1]) {
    assert.equal(run.score, 0)
    v.press(id % 2 ? 129 : 51, id >= 2 ? 284 : 228)
    run.release(timing.command + 300)
  }
  assert.equal(run.score, 1)
  assert.equal(run.strikes, 0)
})

test('introduction pacing, cooldowns and independent win tiers across 10000 shifts', () => {
  const slots = [0,0,0]
  let total = 0, preferred = 0
  for (let seed=0;seed<10000;seed++) {
    let state=seed
    const next=createShift(()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32))
    const seen = [], wins = {}, counts = {}
    let fresh = 0, familiar = 0, won = false
    for(let i=0;i<32;i++){
      const {kind,appearance,tier} = next(won)
      assert.ok(jobs.includes(kind))
      assert.equal(appearance,counts[kind] ?? 0)
      assert.equal(tier, Math.min(3,wins[kind] ?? 0))
      assert.ok(!seen.slice(-2).includes(kind))
      assert.ok(!['formsfolders','foldersforms'].includes(seen.at(-1)+kind))
      if (i<19) assert.ok(appearance<3)
      if (Object.keys(counts).length < jobs.length) {
        assert.ok(appearance<2)
        if(i>=3){
          fresh = appearance ? 0 : fresh+1
          familiar = appearance ? familiar+1 : 0
          assert.ok(fresh<=2 && familiar<=3)
        }
      } else if(i<19) {
        total++
        if(appearance===1) preferred++
      }
      seen.push(kind)
      counts[kind]=appearance+1
      won=i!==1 && i!==5
      if(won) wins[kind]=(wins[kind] ?? 0)+1
    }
    assert.equal(seen[0],'coffee')
    assert.deepEqual(new Set(seen.slice(0,3)),new Set(jobs.slice(0,3)))
    assert.deepEqual(new Set(seen.slice(0,8)),new Set(jobs.slice(0,6)))
    assert.deepEqual(new Set(seen.slice(0,13)),new Set(jobs.slice(0,8)))
    const index=seen.findIndex(job => jobs.slice(8).includes(job))
    assert.ok(index>=13 && index<=15)
    assert.equal(new Set(seen.slice(0,index+5)).size,11)
    slots[index-13]++
  }
  assert.ok(slots.every(n=>n>3100 && n<3600))
  assert.ok(preferred/total>0.28)
})

test('a timeout keeps coffee at level one until the next success', () => {
  const next = createShift(()=>0)
  const run = new Run(0, (_,won)=>({
    ...next(won), advance() {}, release(cancel) { return !cancel }
  }))
  assert.equal(run.job.kind, 'coffee')
  run.tick(0,true)
  run.tick(timing.command)
  run.tick(timing.command+timing.play)
  run.tick(timing.command+timing.play+timing.warning)
  assert.equal(run.job.kind,'forms')
  let now = timing.command+timing.play+timing.warning
  for (let i=0;i<2;i++) {
    run.tick(now,true)
    now += timing.command
    run.tick(now)
    run.release(now)
    now += timing.success
    run.tick(now)
  }
  assert.equal(run.job.kind,'coffee')
  assert.equal(run.job.appearance,1)
  assert.equal(run.job.tier,0)
  assert.equal(run.score,2)
})

test('score records persist and tolerate ties, damaged and unavailable storage', () => {
  let data = 'bad json'
  const storage = () => ({getItem:()=>data,setItem:(_,v)=>{ data=v }})
  const best = createRecords(storage)
  assert.equal(best.record(7),true)
  assert.equal(best.record(7),false)
  assert.equal(best.record(4),false)
  const again = createRecords(storage)
  assert.equal(again.score,7)
  assert.deepEqual(JSON.parse(data), {score:7})
  data = JSON.stringify({score:9, seconds:80})
  assert.equal(createRecords(storage).score,9)
  const blocked = createRecords(()=>{throw Error('blocked')})
  assert.ok(blocked.record(3))
  assert.equal(blocked.score,3)
})

test('local top ten keeps earlier ties and signing only affects the current shift', async () => {
  const { employee } = await import('./src/employee.ts')
  const person = employee()
  person.finish(6)
  person.rename(' Max ', true)
  person.rename('Ada', false)
  for (let i = 0; i < 11; i++) person.finish(i)
  assert.equal(person.shifts, 12)
  assert.equal(person.tasks, 61)
  assert.equal(person.top.length, 10)
  assert.equal(person.top[0].score, 10)
  assert.deepEqual(person.top.filter(r => r.score === 6).map(r => r.name), ['Max','Ada'])
})

test('wearStage maps completed tasks to stages 0..5 at 0/5/10/15/20/25+', () => {
  const cases = [[0,0],[4,0],[5,1],[9,1],[10,2],[14,2],[15,3],[19,3],[20,4],[24,4],[25,5],[40,5]]
  for (const [done, stage] of cases) assert.equal(wearStage(done), stage)
  assert.deepEqual(
    [0,5,10,15,20,25].map(wearFrame),
    ['./art/office/clockin-5.png','./art/office/wear-1.png','./art/office/wear-2.png','./art/office/wear-3.png','./art/office/wear-4.png','./art/office/wear-5.png']
  )
  assert.deepEqual(
    [0,5,10,15,20,25].map(wearTurnFrame),
    ['./art/office/clockin-5-turn.png','./art/office/wear-1-turn.png','./art/office/wear-2-turn.png','./art/office/wear-3-turn.png','./art/office/wear-4-turn.png','./art/office/wear-5.png']
  )
})

test('internReply rotates approved pools and locks to ellipsis at stage 5', () => {
  assert.deepEqual([0,1,2,3].map(t => internReply(0, t)), ['On it!', 'Right away!', 'Happy to help!', 'On it!'])
  assert.deepEqual([0,1,2].map(t => internReply(10, t)), ['Okay.', "I'll handle it.", 'Okay.'])
  assert.deepEqual([0,1,2].map(t => internReply(15, t)), ['Fine.', 'Sure.', 'Fine.'])
  assert.deepEqual([0,1,2].map(t => internReply(20, t)), ['Again?', 'Alright...', 'This is normal.'])
  assert.deepEqual([0,1,2].map(t => internReply(25, t)), ['...', '...', '...'])
})

test('a misrouted load bursts and each tier can recover inside ten seconds', () => {
  for(let tier=0;tier<4;tier++) {
    const job = new Waste(tier,()=>.8)
    const run = new Run(0,()=>job)
    run.tick(0,true)
    let now=timing.command
    run.tick(now)
    assert.equal(job.elapsed,0)
    assert.equal(job.untilFork,2000)
    const before = job.queue.slice()
    const wrong = job.queue[0]
    assert.notEqual(job.selected,wrong)
    run.tick(now+=job.untilFork)
    assert.deepEqual(job.queue.slice(0,3),before.slice(1,4))
    assert.equal(job.cleared,0)
    for(let i=0;i<job.total;i++) {
      job.press(90,225)
      job.move(90,job.stopY(job.queue[0]))
      run.release(now)
      now += job.interval
      tickAssignment(run,i===job.total-1 ? now+3000 : now)
    }
    assert.equal(run.score,1)
    assert.equal(run.strikes,0)
    assert.equal(job.cleared,job.total)
  }
})

test('four-way aim, missed shots, cooldown and all four saucer formations', () => {
  for(const random of [0,.9]) for(let tier=0;tier<4;tier++){
    const job=new Invasion(tier,()=>random)
    assert.equal(job.targets.length,tier+3)
    job.fire()
    job.fire()
    assert.equal(job.shots,1)
    job.advance(280)
    let time=280
    for(const ship of job.targets) {
      for(const axis of [1,2]){
        const delta = axis===1 ? ship.homeX-job.aimX : ship.homeY-job.aimY
        if(Math.abs(delta)<6) continue
        job.steer('pad',axis*Math.sign(delta))
        const ms=(Math.abs(delta)-6)/.115
        job.advance(ms)
        time+=ms
        job.stop()
      }
      job.fire()
      assert.equal(ship.alive,false)
    }
    assert.ok(time<10000)
    assert.ok(job.release(false))
  }
})

test('achievements unlock all 14 milestones, enforce rules, and persist equipped cosmetics', async () => {
  const map = new Map()
  globalThis.localStorage = {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v) },
    removeItem: k => { map.delete(k) },
  }
  const { createAchievements } = await import('./src/achievements.ts')
  const store = createAchievements()
  assert.equal(store.unlockedCount(), 0)

  // 3x3 phone should NOT unlock hot-line, only first-cup
  assert.deepEqual(store.recordWin({ kind: 'phone', score: 1, strikes: 0, phoneSize: 3 }).map(a => a.id), ['first-cup'])
  // 4x4 phone unlocks hot-line
  assert.deepEqual(store.recordWin({ kind: 'phone', score: 2, strikes: 0, phoneSize: 4 }).map(a => a.id), ['hot-line'])
  // Score 10 with 1 strike does NOT unlock clean-desk
  assert.deepEqual(store.recordWin({ kind: 'forms', score: 10, strikes: 1 }).map(a => a.id), ['paper-pusher'])
  // Score 10 with 0 strikes unlocks clean-desk
  assert.deepEqual(store.recordWin({ kind: 'waste', score: 10, strikes: 0 }).map(a => a.id), ['hazardous-duty', 'clean-desk'])
  // Remaining task & score milestones
  store.recordWin({ kind: 'fire', score: 15, strikes: 0 })
  store.recordWin({ kind: 'hamster', score: 25, strikes: 1 })
  store.recordWin({ kind: 'accounting', score: 35, strikes: 2 })
  store.recordWin({ kind: 'signal', score: 36, strikes: 2 })
  store.recordWin({ kind: 'void', score: 37, strikes: 2 })
  store.recordWin({ kind: 'invasion', score: 38, strikes: 2 })
  assert.equal(store.unlockedCount(), 14)

  assert.equal(store.equip('mug', 'mug-red'), true)
  assert.equal(store.equip('badge', 'badge-one'), true)
  assert.equal(store.equipped('mug'), 'mug-red')

  // Reload from storage and verify persistence
  const reloaded = createAchievements()
  assert.equal(reloaded.unlockedCount(), 14)
  assert.equal(reloaded.equipped('mug'), 'mug-red')
  assert.equal(reloaded.equipped('badge'), 'badge-one')

  // Damaged storage recovers safely
  globalThis.localStorage = { getItem: () => '{bad', setItem: () => { throw Error('full') } }
  const safe = createAchievements()
  assert.equal(safe.unlockedCount(), 0)
  assert.equal(safe.equip('mug', 'mug-red'), false)
})
