import { ctx, ink, white, gold, pill, rect, star, text } from './pixels'
import type { Forms } from './forms'

export const sheet = { x: 21, y: 56, w: 138, h: 164 }
export const stamp = { x: 32, y: 246, w: 116, h: 54 }

const memos = [
  ['LAB ACCESS', 'Let the hamster', 'roam free.', '#ffad43'],
  ['PURCHASING', 'Buy a desktop', 'black hole.', '#ad8fff'],
  ['ENGINEERING', 'Cool reactor', 'with desk fan.', '#ff7776'],
  ['OFFICE SUPPLY', 'Print on', 'cheese slices.', '#ffdc34'],
  ['FACILITIES', 'Store waste in', 'the break room.', '#59e1ba'],
  ['CATERING', 'Feed the thing', 'in accounting.', '#ff8bbd'],
  ['TELECOM', 'Route calls', 'via pigeon.', '#ffad43'],
  ['SECURITY', 'Issue keys to', 'all raccoons.', '#ad8fff'],
  ['PAYROLL', 'Pay wages in', 'paper clips.', '#59e1ba'],
  ['IT SUPPORT', 'Restart the', 'entire moon.', '#ff7776']
] as const

function documentFace(index: number) {
  const [department, first, second, color] = memos[index % memos.length]
  const { x, y, w, h } = sheet
  rect(x, y, w, h)
  rect(x + 2, y + 2, w - 4, h - 4, '#fff9e6')
  rect(x + 4, y + 4, w - 8, 60, white)
  rect(30, 65, 120, 19)
  rect(33, 68, 4, 13, color)
  text('COMPANY CO.', 94, 75, 8, white)
  text(department, 90, 95, 6, '#5a466e')
  rect(31, 103, 118, 1, '#9589a4')
  text(first, 90, 119, 7.5)
  text(second, 90, 132, 7.5)
  // Keep the imprint well clear of the request, even when angled.
  rect(31, 147, 118, 46, '#f3e9d7')
  for (const sx of [0, 1]) for (const sy of [0, 1]) {
    rect(31 + sx * 111, 147 + sy * 45, 7, 1, '#b69891')
    rect(31 + sx * 117, 147 + sy * 39, 1, 7, '#b69891')
  }
  // Filing marks and a department tab distinguish successive pages.
  let bar = 31
  for (const width of [1, 2, 1, 4, 1, 1, 3, 1, 3, 2, 1, 1]) {
    rect(bar, 201, width, 9, '#4f435f')
    bar += width + 2
  }
  rect(88, 202, 60, 2, '#beafaa')
  rect(88, 207, 42, 2, '#beafaa')
  rect(146, 86, 17, 14)
  rect(148, 88, 13, 10, color)
  rect(148, 88, 3, 10, '#25184433')
}

function impression(age: number) {
  ctx.save()
  ctx.translate(90, 170)
  ctx.rotate(-0.105)
  const impact = 1 + 0.14 * Math.max(0, 1 - age / 110)
  ctx.scale(impact, impact)
  const green = '#007648'
  for (const [inset, color] of [[0, green], [3, white], [5, green], [6, white]] as const) {
    rect(-59 + inset, -18 + inset, 118 - 2 * inset, 36 - 2 * inset, color)
  }
  text('APPROVED', 0, 1, 12, green)
  ctx.restore()
}

function stampButton(down: boolean) {
  const { x, y, w, h } = stamp
  const face = y + (down ? 5 : 0)
  pill(x, y + 3, w, h, 9, ink)
  pill(x + 2, y + 5, w - 4, h - 5, 8, '#05546a')
  pill(x, face, w, h - 6, 9, ink)
  pill(x + 3, face + 3, w - 6, h - 12, 6, '#15c583')
  pill(x + 4, face + 4, w - 8, h - 18, 5, '#6dffb3')
  rect(x + 10, face + 4, w - 20, 2, white)
  const cy = face + 24
  // Rubber stamp with a lacquered knob and brass base.
  rect(45, cy + 5, 26, 9)
  rect(48, cy + 7, 20, 3, gold)
  rect(54, cy - 4, 8, 10)
  pill(49, cy - 15, 18, 15, 6, ink)
  pill(52, cy - 13, 12, 9, 4, '#e7425e')
  rect(54, cy - 12, 6, 2, white)
  text('APPROVE', 111, cy, 9)
}

export function drawForms(view: Forms, time: number, playing: boolean) {
  const { index, remaining, approved, pressed, dx, dy } = view
  const stampAge = time - view.approvedAt
  if (!remaining) return
  const { x, y, w, h } = sheet
  const stack = remaining - (dx || dy ? 1 : 0)
  if (stack > 0) {
    rect(x + 3, y + 5, w, h + (stack - 1) * 2, '#54194566')
    for (let i = stack - 1; i > 0; i--) {
      rect(x, y + i * 2, w, h)
      rect(x + 2, y + i * 2 + 2, w - 4, h - 3, '#e7d8c5')
    }
    if (dx || dy) documentFace(index + 1)
  }
  ctx.save()
  ctx.translate(dx, dy)
  rect(x + 3, y + 4, w, h, '#54194544')
  documentFace(index)
  if (approved) impression(playing ? stampAge : 200)
  ctx.restore()
  stampButton(pressed)
  if (!playing) return
  if (!approved) {
    const size = 4 + Math.round(Math.sin(time / 120))
    star(30, 254, size)
    star(151, 289, size)
  } else if (!dx && !dy && stampAge > 110) {
    // Sweeping star trails invite a swipe without a written instruction.
    const travel = Math.round(4 * (1 - Math.cos((stampAge - 110) / 140)))
    for (const side of [-1, 1]) {
      const tip = 90 + side * (77 + travel)
      for (let j = -3; j <= 3; j++) {
        const x = tip - side * Math.abs(j) * 3
        rect(x - 3, 165 + j * 3, 7, 7)
      }
      for (let j = -3; j <= 3; j++) {
        const x = tip - side * Math.abs(j) * 3
        rect(x - 1, 167 + j * 3, 3, 3, white)
      }
      star(tip - side * 9, 169, 3)
    }
  }
}
