type Store = Pick<Storage, 'getItem' | 'setItem'>
const key = 'company-co.best.v1'

function valid(value: unknown): number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : 0
}

// Storage can be unavailable in an embedded game. Keep session records regardless.
export function createRecords(storage: () => Store = () => localStorage) {
  let score = 0, seconds = 0
  function read() {
    try {
      const saved = JSON.parse(storage().getItem(key) || '{}')
      score = Math.max(score, valid(saved?.score))
      seconds = Math.max(seconds, valid(saved?.seconds))
    } catch { /* Blocked storage or malformed data. */ }
  }
  read()
  return {
    get score() { return score },
    get seconds() { return seconds },
    record(points: number, duration = 0) {
      if (points <= score && duration <= seconds) return false
      read()
      const improved = points > score
      score = Math.max(score, points)
      seconds = Math.max(seconds, duration)
      try { storage().setItem(key, JSON.stringify({ score, seconds })) } catch { /* Session only. */ }
      return improved
    }
  }
}
