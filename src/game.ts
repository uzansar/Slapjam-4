export const timing = {
  request: 2400,
  command: 1000,
  play: 10000,
  success: 1050,
  warning: 1650
}

export interface Job {
  advance(ms: number): void
  release(cancel: boolean): boolean
}

type Phase = 'request' | 'command' | 'play' | 'result' | 'end'

export class Run<T extends Job> {
  phase: Phase = 'request'
  jobs = 0
  strikes = 0
  won = false
  job: T
  readonly start: number
  private since: number
  private last: number
  private makeJob: () => T

  constructor(now: number, makeJob: () => T) {
    this.start = this.since = this.last = now
    this.makeJob = makeJob
    this.job = makeJob()
  }

  get elapsed() { return this.last - this.since }
  get employed() { return this.last - this.start }
  get remaining() { return Math.max(0, timing.play - this.elapsed) }

  private enter(phase: Phase) {
    this.phase = phase
    this.since = this.last
  }

  private finish(won: boolean) {
    this.won = won
    if (won) this.jobs++
    else this.strikes++
    this.enter(this.strikes === 3 ? 'end' : 'result')
  }

  // Each new phase starts when shown. A slow frame during the reveal
  // must never borrow time from the playable window.
  tick(now: number, skipRequest = false) {
    if (this.phase === 'end') return
    const delta = now - this.last
    const remaining = this.remaining
    this.last = now
    switch (this.phase) {
      case 'request':
        if (skipRequest || this.elapsed >= timing.request) this.enter('command')
        break
      case 'command':
        if (this.elapsed >= timing.command) this.enter('play')
        break
      case 'play':
        this.job.advance(Math.min(delta, remaining))
        if (this.remaining <= 0) {
          this.job.release(true)
          this.finish(false)
        }
        break
      case 'result':
        if (this.elapsed >= (this.won ? timing.success : timing.warning)) {
          this.job = this.makeJob()
          this.enter('request')
        }
    }
  }

  release(now: number, cancel = false) {
    if (this.phase !== 'play') return
    this.tick(now)
    if (this.phase === 'play' && this.job.release(cancel)) this.finish(true)
  }
}
