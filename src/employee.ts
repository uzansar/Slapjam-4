type Entry = { name: string, score: number, shift: number }
const key = 'company-co.employee.v1'
function count(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}
export function employee() {
  let name = '', shifts = 0, tasks = 0
  let top: Entry[] = []
  try {
    const data = JSON.parse(localStorage.getItem(key) || '{}')
    if (typeof data.name === 'string') name = data.name.slice(0, 16)
    if (count(data.shifts)) shifts = data.shifts
    if (count(data.tasks)) tasks = data.tasks
    if (Array.isArray(data.top)) top = data.top.filter((r: Entry) =>
      r && count(r.score) && count(r.shift) && typeof r.name === 'string').slice(0, 10)
  } catch { /* Continue without storage. */ }

  function save() {
    try { localStorage.setItem(key, JSON.stringify({name, shifts, tasks, top})) }
    catch { /* Keep the current session usable. */ }
  }

  return {
    get name() { return name },
    get top() { return top },
    get shifts() { return shifts },
    get tasks() { return tasks },
    rename(value: string, signLast: boolean) {
      name = value.trim().slice(0, 16)
      const entry = top.find(r => r.shift === shifts)
      if (entry && signLast) entry.name = name
      save()
    },
    finish(score: number) {
      shifts++
      tasks += score
      top.push({name, score, shift: shifts})
      top.sort((a, b) => b.score - a.score)
      top = top.slice(0, 10)
      save()
    }
  }
}
