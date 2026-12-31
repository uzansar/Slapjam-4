// IDs are shared with the local picker. Only the normal shift uses this schedule.
export const jobs = ['coffee','forms','phone','signal','hamster','folders','fire','accounting','void','waste','invasion'] as const
const earlyJobs = jobs.slice(0,8)
type Kind = typeof jobs[number]

function allowed(kind: Kind, recent: Kind[]) {
  if (recent.includes(kind)) return false
  const last = recent.at(-1)
  return !(kind === 'forms' && last === 'folders' || kind === 'folders' && last === 'forms')
}

// Plan the short introduction before play. Choose the late phase start independently
// so that the number of legal permutations cannot bias it towards slot 16.
function opening(random: () => number) {
  const finale = 14 + Math.floor(random() * 3)
  const path: Kind[] = ['coffee']
  const seen = new Map<Kind,number>([['coffee',1]])

  function fill(newStreak: number, repeatStreak: number): boolean {
    const slot = path.length + 1
    if (slot === finale) {
      return seen.size === earlyJobs.length && newStreak < 2
    }
    // All middle jobs debut by 8 and both hazards by 13. Leave room for
    // the remaining introductions if the next choice is a repeat.
    const limit = slot <= 3 ? 3 : slot <= 8 ? 6 : earlyJobs.length
    const deadline = slot <= 3 ? 3 : slot <= 8 ? 8 : 13
    const mustIntroduce = seen.size < limit && limit - seen.size > deadline - slot
    const choices = earlyJobs.slice(0, limit).filter(kind => {
      if (!allowed(kind, path.slice(-2))) return false
      const n = seen.get(kind) ?? 0
      if (n === 0) return slot <= 3 || newStreak < 2
      const familiar = earlyJobs.indexOf(kind) < (slot <= 8 ? 3 : slot <= 13 ? 6 : earlyJobs.length)
      return familiar && !mustIntroduce && repeatStreak < 3 && n < 2
    })
    while (choices.length) {
      const [kind] = choices.splice(Math.floor(random()*choices.length), 1)
      const n = seen.get(kind) ?? 0
      path.push(kind)
      seen.set(kind,n+1)
      // The three orientation tasks are exempt from the consecutive debut cap.
      if (fill(slot <= 3 || n ? 0 : newStreak+1, n ? repeatStreak+1 : 0)) return true
      path.pop()
      if (n) seen.set(kind,n)
      else seen.delete(kind)
    }
    return false
  }
  if (!fill(0,0)) throw Error('No valid opening')
  // Shuffle the three emergencies equally. Use familiar jobs between debuts
  // while any can repeat without a third appearance or breaking cooldown.
  const late = jobs.slice(8)
  while (late.length) {
    path.push(late.splice(Math.floor(random() * late.length),1)[0])
    if (!late.length) break
    const pool = earlyJobs.filter(k => seen.get(k) === 1 && allowed(k,path.slice(-2)))
    if (!pool.length) continue
    const bridge = pool[Math.floor(random() * pool.length)]
    path.push(bridge)
    seen.set(bridge,2)
  }
  return path
}

export function createShift(random = Math.random) {
  const intro = opening(random)
  const appearances = new Map<Kind, number>()
  const wins = new Map<Kind, number>()
  const recent: Kind[] = []
  let assigned = 0
  const count = (kind: Kind) => appearances.get(kind) ?? 0

  function choose() {
    // Keep fourth appearances for slot 20 onwards. After all debuts,
    // a less-played job gets better odds without imposing a fixed rotation.
    const pool = jobs.filter(k => allowed(k,recent) && (assigned >= 19 || count(k) < 3))
    const least = Math.min(...pool.map(count))
    const weights = pool.map(k => 1 / (1 + count(k) - least) ** 2)
    let ticket = random() * weights.reduce((a,b) => a+b,0)
    for (const [i,weight] of weights.entries()) {
      ticket -= weight
      if (ticket < 0) return pool[i]
    }
    return pool[pool.length-1]
  }

  return (previousWon: boolean) => {
    const previous = recent.at(-1)
    if (previous && previousWon) wins.set(previous, (wins.get(previous) ?? 0) + 1)
    const kind = intro[assigned] ?? choose()
    assigned++
    const appearance = count(kind)
    appearances.set(kind, appearance + 1)
    recent.push(kind)
    if (recent.length > 2) recent.shift()
    return { kind, appearance, tier: Math.min(3, wins.get(kind) ?? 0) }
  }
}
