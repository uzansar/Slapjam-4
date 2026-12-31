export function wearStage(completed: number): number {
  return Math.min(5, Math.floor(Math.max(0, completed) / 5))
}

export const wearAssets = [
  './art/office/clockin-5.png',
  './art/office/wear-1.png',
  './art/office/wear-2.png',
  './art/office/wear-3.png',
  './art/office/wear-4.png',
  './art/office/wear-5.png',
] as const

export function wearFrame(completed: number): string {
  return wearAssets[wearStage(completed)]
}

export const wearTurnAssets = [
  './art/office/clockin-5-turn.png',
  './art/office/wear-1-turn.png',
  './art/office/wear-2-turn.png',
  './art/office/wear-3-turn.png',
  './art/office/wear-4-turn.png',
  './art/office/wear-5.png',
] as const

export function wearTurnFrame(completed: number): string {
  return wearTurnAssets[wearStage(completed)]
}

export const replyPools: readonly (readonly string[])[] = [
  ['On it!', 'Right away!', 'Happy to help!'],
  ['Sure thing!', 'Got it.', 'Can do!'],
  ['Okay.', "I'll handle it."],
  ['Fine.', 'Sure.'],
  ['Again?', 'Alright...', 'This is normal.'],
  ['...'],
]

export function internReply(completed: number, turn = 0): string {
  const pool = replyPools[wearStage(completed)]
  return pool[Math.abs(turn) % pool.length]
}
