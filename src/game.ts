export class Coffee {
  low = 0.56
  high = 0.82
  level = 0
  pouring = false
  draining = false
  constructor(workload: number, choice: number) {
    this.fillMs = 2600 * workload + choice * 200
  }
  fillMs: number
  get ready() {
    return this.level >= this.low && this.level <= this.high
  }
  advance(ms: number) {
    if (this.draining) {
      this.level = Math.max(.28, this.level - ms / 900)
      if (this.level <= .28) this.draining = false
    } else if (this.pouring) {
      this.level = Math.min(1, this.level + ms / this.fillMs)
      if (this.level >= 1) {
        this.pouring = false
        this.draining = true
      }
    }
  }
}

export class Run {
  jobs = 0
  strikes = 0
  phase: 'desk'|'command'|'play'|'result'|'end' = 'desk'
  won = false
  since: number
  last: number
  start: number
  coffee = new Coffee(1,0)
  private random: () => number

  constructor(now: number, random = Math.random) {
    this.start = this.last = this.since = now
    this.random = random
  }
  get elapsed() { return this.last - this.since }
  finish(ok: boolean) {
    this.coffee.pouring = false
    this.won = ok
    if (ok) this.jobs++
    else this.strikes++
    this.since = this.last
    this.phase = this.strikes === 3 ? 'end' : 'result'
  }
  tick(now: number) {
    if (this.phase === 'end') return
    const delta = now - this.last
    this.last = now
    if (this.phase === 'play') {
      if (this.elapsed >= 10000) this.finish(false)
      else this.coffee.advance(delta)
      return
    }
    if (this.phase === 'result' && this.elapsed >= 500) {
      this.phase = 'desk'
      this.since += 500
    }
    if (this.phase === 'desk' && this.elapsed >= 800) {
      this.phase = 'command'
      this.since += 800
    }
    if (this.phase === 'command' && this.elapsed >= 600) {
      this.phase = 'play'
      this.since = now
      this.coffee = new Coffee(1,this.random())
    }
  }
  release(now: number, cancel = false) {
    this.tick(now)
    const cup = this.coffee
    if (this.phase !== 'play' || !cup.pouring) return
    cup.pouring = false
    if (!cancel && cup.ready) this.finish(true)
  }
}
