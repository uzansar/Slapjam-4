// IDs are shared with the local picker. Only the normal shift uses this schedule.
export const jobs = ['coffee','forms','phone','signal','hamster','folders','fire','accounting','void'] as const
type Kind = typeof jobs[number]

export function createShift(random = Math.random) {
  const counts = new Map<Kind, number>()
  const recent: Kind[] = []
  let queue: Kind[] = []
  let stage = 0

  function shuffle(items: readonly Kind[]) {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      const temp = result[i]
      result[i] = result[j]
      result[j] = temp
    }
    return result
  }

  // Search a small shuffled pool instead of retrying random draws indefinitely.
  // Keep two intervening tasks, and separate the two paper gestures.
  function arrange(pool: Kind[], prefix: Kind[] = []): Kind[] | undefined {
    if (!pool.length) return prefix
    const last = [...recent, ...prefix].slice(-2)
    for (const kind of pool) {
      if (last.includes(kind)) continue
      if ((kind === 'forms' && last[1] === 'folders') ||
          (kind === 'folders' && last[1] === 'forms')) continue
      // Introduce the black hole at 14–16, before any fourth appearance.
      if (stage === 3 && pool.includes('void') && kind !== 'void' &&
          (prefix.length === 2 || (counts.get(kind) ?? 0) >= 3)) continue
      const result = arrange(pool.filter(k => k !== kind), [...prefix, kind])
      if (result) return result
    }
  }

  function nextStage(): Kind[] {
    if (stage === 0) return ['coffee', ...shuffle(['forms','phone'])]
    // Each of the two introduction stages also brings back familiar work.
    const pool = stage === 1 ? [...jobs.slice(3,6), ...shuffle(jobs.slice(0,3)).slice(0,2)]
      : stage === 2 ? [...jobs.slice(6,8), ...shuffle(jobs.slice(0,6)).slice(0,3)]
      : jobs
    const order = arrange(shuffle(pool))
    if (!order) throw Error('No valid assignment order')
    return order
  }

  return () => {
    if (!queue.length) {
      queue = nextStage()
      stage++
    }
    const kind = queue.shift()!
    recent.push(kind)
    if (recent.length > 2) recent.shift()
    const repeat = counts.get(kind) ?? 0
    counts.set(kind, repeat + 1)
    return { kind, repeat }
  }
}
