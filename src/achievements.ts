export type Slot =
  | 'mug'
  | 'handbook'
  | 'trophy'
  | 'monitor'
  | 'telephone'
  | 'calendar'
  | 'radio'
  | 'badge'

export interface Cosmetic {
  id: string
  slot: Slot
  name: string
  asset: string
  left: number
  top: number
  width: number
  height: number
}

export interface Achievement {
  id: string
  name: string
  condition: string
  subtitle: string
  cosmetic: Cosmetic
}

export const slotNames: Record<Slot, string> = {
  mug: 'MUG',
  handbook: 'HANDBOOK',
  trophy: 'TROPHY',
  monitor: 'COMPUTER',
  telephone: 'TELEPHONE',
  calendar: 'CALENDAR',
  radio: 'RADIO',
  badge: 'ID BADGE',
}

export const slots: readonly Slot[] = [
  'mug',
  'handbook',
  'trophy',
  'monitor',
  'telephone',
  'calendar',
  'radio',
  'badge',
]

// Exact 720x1280 pixel bounding boxes mapped to percentages of #office.
function box(
  id: string,
  slot: Slot,
  name: string,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): Cosmetic {
  return {
    id,
    slot,
    name,
    asset: `./art/cosmetics/${id}.png`,
    left: (x0 / 720) * 100,
    top: (y0 / 1280) * 100,
    width: ((x1 - x0) / 720) * 100,
    height: ((y1 - y0) / 1280) * 100,
  }
}

export const achievements: readonly Achievement[] = [
  {
    id: 'first-cup',
    name: 'First Cup',
    condition: 'Complete your first task',
    subtitle: 'Welcome to Company Co.',
    cosmetic: box('mug-red', 'mug', 'Red #1 Mug', 585, 955, 712, 1100),
  },
  {
    id: 'fire-marshal',
    name: 'Fire Marshal',
    condition: 'Put out the photocopier fire',
    subtitle: 'Slight issue resolved.',
    cosmetic: box('mug-scorched', 'mug', 'Scorched Mug', 585, 932, 712, 1100),
  },
  {
    id: 'paper-pusher',
    name: 'Paper Pusher',
    condition: 'Stamp and approve the forms',
    subtitle: 'Filed in triplicate.',
    cosmetic: box('handbook-red', 'handbook', 'Red Handbook', 0, 965, 162, 1125),
  },
  {
    id: 'hazardous-duty',
    name: 'Hazardous Duty',
    condition: 'Sort the toxic waste',
    subtitle: 'Gloves sold separately.',
    cosmetic: box('handbook-bio', 'handbook', 'Biohazard Manual', 0, 965, 162, 1125),
  },
  {
    id: 'score-15',
    name: 'Overtime Material',
    condition: 'Complete 15 tasks in one shift',
    subtitle: 'HR recommends blinking.',
    cosmetic: box('trophy-platinum', 'trophy', 'Platinum Trophy', 45, 1100, 195, 1265),
  },
  {
    id: 'score-25',
    name: 'Company Veteran',
    condition: 'Complete 25 tasks in one shift',
    subtitle: 'Exceeding expectations.',
    cosmetic: box('trophy-diamond', 'trophy', 'Diamond Trophy', 45, 1095, 195, 1265),
  },
  {
    id: 'score-35',
    name: 'Thousand-Yard Intern',
    condition: 'Complete 35 tasks in one shift',
    subtitle: '...',
    cosmetic: box('trophy-ruby', 'trophy', 'Ruby Trophy', 45, 1100, 195, 1265),
  },
  {
    id: 'clean-desk',
    name: 'Clean Desk Policy',
    condition: 'Reach 10 tasks with 0 HR strikes',
    subtitle: 'Suspiciously competent.',
    cosmetic: box('monitor-black', 'monitor', 'Black Computer', 205, 1100, 500, 1280),
  },
  {
    id: 'hot-line',
    name: 'Hot Line',
    condition: 'Fix a 4x4 or 5x5 phone switchboard',
    subtitle: 'Please hold indefinitely.',
    cosmetic: box('phone-red', 'telephone', 'Red Phone', 495, 1090, 715, 1270),
  },
  {
    id: 'hamster-catcher',
    name: 'Who Signed This?',
    condition: 'Catch the escaped hamster',
    subtitle: 'Liability contained.',
    cosmetic: box('calendar-gold', 'calendar', 'Gold Calendar', 25, 385, 165, 545),
  },
  {
    id: 'lunch-rush',
    name: 'Lunch Rush',
    condition: 'Feed Accounting',
    subtitle: 'Payroll remains intact.',
    cosmetic: box('calendar-violet', 'calendar', 'Accounting Calendar', 25, 385, 165, 545),
  },
  {
    id: 'fine-tuned',
    name: 'Fine Tuned',
    condition: 'Fix the TV signal',
    subtitle: 'It worked yesterday.',
    cosmetic: box('radio-gold', 'radio', 'Gold Radio', 5, 608, 128, 695),
  },
  {
    id: 'still-exists',
    name: 'Still Exists',
    condition: 'Stabilize the black hole',
    subtitle: 'Company Co. continues to exist.',
    cosmetic: box('radio-void', 'radio', 'Void Radio', 5, 608, 128, 695),
  },
  {
    id: 'repel-invasion',
    name: 'First Contact',
    condition: 'Repel the saucer invasion',
    subtitle: 'Interplanetary relations: stable.',
    cosmetic: box('badge-one', 'badge', '#1 Gold Badge', 248, 898, 336, 958),
  },
]

export type WinInfo = {
  kind: string
  score: number
  strikes: number
  phoneSize?: number
}

const storageKey = 'company-co.achievements.v1'

export function createAchievements() {
  const unlocked = new Set<string>()
  const equipped: Partial<Record<Slot, string>> = {}

  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '{}')
    if (Array.isArray(raw.unlocked)) {
      for (const id of raw.unlocked) {
        if (typeof id === 'string' && achievements.some(a => a.id === id)) unlocked.add(id)
      }
    }
    if (raw.equipped && typeof raw.equipped === 'object') {
      for (const slot of slots) {
        const cid = raw.equipped[slot]
        if (typeof cid === 'string') {
          const owner = achievements.find(a => a.cosmetic.id === cid && a.cosmetic.slot === slot)
          if (owner && unlocked.has(owner.id)) equipped[slot] = cid
        }
      }
    }
  } catch { /* Continue without storage. */ }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        unlocked: Array.from(unlocked),
        equipped,
      }))
    } catch { /* Keep current session usable. */ }
  }

  function matches(id: string, info: WinInfo): boolean {
    switch (id) {
      case 'first-cup': return info.score >= 1
      case 'fire-marshal': return info.kind === 'fire'
      case 'paper-pusher': return info.kind === 'forms'
      case 'hazardous-duty': return info.kind === 'waste'
      case 'score-15': return info.score >= 15
      case 'score-25': return info.score >= 25
      case 'score-35': return info.score >= 35
      case 'clean-desk': return info.score >= 10 && info.strikes === 0
      case 'hot-line': return info.kind === 'phone' && (info.phoneSize ?? 0) >= 4
      case 'hamster-catcher': return info.kind === 'hamster'
      case 'lunch-rush': return info.kind === 'accounting'
      case 'fine-tuned': return info.kind === 'signal'
      case 'still-exists': return info.kind === 'void'
      case 'repel-invasion': return info.kind === 'invasion'
      default: return false
    }
  }

  return {
    isUnlocked(id: string) {
      return unlocked.has(id)
    },
    unlockedCount() {
      return unlocked.size
    },
    equipped(slot: Slot): string {
      return equipped[slot] ?? ''
    },
    equippedCosmetics(): Cosmetic[] {
      const list: Cosmetic[] = []
      for (const slot of slots) {
        const cid = equipped[slot]
        if (!cid) continue
        const ach = achievements.find(a => a.cosmetic.id === cid)
        if (ach) list.push(ach.cosmetic)
      }
      return list
    },
    equip(slot: Slot, cosmeticId: string): boolean {
      if (cosmeticId === '') {
        delete equipped[slot]
      } else {
        const ach = achievements.find(a => a.cosmetic.id === cosmeticId && a.cosmetic.slot === slot)
        if (!ach || !unlocked.has(ach.id)) return false
        equipped[slot] = cosmeticId
      }
      save()
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('cosmeticschange'))
      return true
    },
    recordWin(info: WinInfo): Achievement[] {
      const fresh: Achievement[] = []
      for (const ach of achievements) {
        if (!unlocked.has(ach.id) && matches(ach.id, info)) {
          unlocked.add(ach.id)
          fresh.push(ach)
        }
      }
      if (fresh.length) save()
      return fresh
    },
  }
}

export const achievementStore = createAchievements()
