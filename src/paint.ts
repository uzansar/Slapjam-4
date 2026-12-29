import type { Run } from './game'
import type { Coffee } from './coffee'
import { ctx, gold, headline, ink, pill, rect, star, text, white } from './pixels'

// coffee.png is 936×1664. Artwork coordinates below use its 180×320 pixel grid.
const glass = { left: 51, right: 129, top: 155, bottom: 216, nozzleX: 90, nozzleY: 125 }
const plate = document.getElementById('machine') as HTMLImageElement
export const buttons = {
  pour: { x: 13, y: 247, w: 72, h: 45 },
  siphon: { x: 95, y: 247, w: 72, h: 45 }
}

function liquid(cup: Coffee, time: number) {
  const { left, right, top, bottom, nozzleX: x, nozzleY: y } = glass
  const width = right - left
  const at = (level: number) => bottom - Math.round((bottom - top) * level)
  const surface = at(cup.level)
  const pouring = cup.held === 'pour'
  const pulling = cup.held === 'siphon' && cup.level > 0

  if (pouring || pulling) {
    // Moving highlights follow the direction of flow. The returning stream
    // oscillates away from the nozzle, but stays anchored at its tip.
    for (let row = y; row < surface; row++) {
      const wave = pulling ? 2 * Math.sin((row - y) / 6 + time / 94) * Math.min(1, (row - y) / 9) : 0
      const glint = (row + Math.floor(time / 19) * (pulling ? 1 : -1)) % 13
      rect(x + wave - (pulling ? 2 : 4), row, pulling ? 4 : 8, 1, '#602614')
      rect(x + wave - (pulling ? 1 : 3), row, pulling ? 2 : 5, 1, '#ad531e')
      if (Math.abs(glint) < 5) rect(x + wave - (pulling ? 1 : 2), row, 1, 1, '#ffd17a')
    }
    // The front lip passes in front of the stream.
    ctx.drawImage(plate, 420, 792, 96, 13, 420 / 5.2, 792 / 5.2, 96 / 5.2, 13 / 5.2)
  }

  if (surface < bottom) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, surface, width, bottom - surface)
    ctx.clip()
    rect(left, surface, width, bottom - surface, '#612811')
    rect(left, surface, 11, bottom - surface, '#89411e')
    rect(right - 6, surface, 6, bottom - surface, '#48202a')
    rect(left, bottom - 3, width, 3, '#451e20')
    rect(left, surface, width, 8, '#ac511c')
    rect(left, surface, width, 4, '#fba44d')
    rect(left, surface, width, 2, '#ffdc86')
    for (let i = 0; i < 12; i++) {
      rect(left + 2 + i * 6, surface + (i * 7 % 5), i % 3 + 2, 2, '#ffdc86')
      rect(left + 3 + i * 6, surface + 6 + (i * 3 % 5), 3, 2, '#ac511c')
    }
    rect(left + 7, surface + 9, 2, 4, '#e68839')
    rect(left + 7, surface + 15, 2, 2, '#e68839')
    // Bring back the glass highlights in front of the drink.
    for (const [sx, sy, w, h] of [[271,820,21,70], [292,820,22,33], [271,955,20,119],
      [654,820,15,68], [654,1073,15,53]]) {
      ctx.drawImage(plate, sx, sy, w, h, sx / 5.2, sy / 5.2, w / 5.2, h / 5.2)
    }
    ctx.restore()
  }
  if (pouring && surface > top + 6) {
    for (let i = -4; i <= 4; i++) {
      const height = 2 + Math.round(2 * Math.cos(time / 77 + i * 2))
      rect(x + i * 4 - 2, surface - height, 4, height + 1, '#ffdc86')
    }
    for (let i = 0; i < 8; i++) {
      const p = ((time + 71 * i) % 460) / 460
      const side = i % 2 ? 1 : -1
      rect(x + side * (4 + p * (10 + i)), surface - Math.sin(p * Math.PI) * (4 + i % 4),
        2, 2, i % 3 ? '#ffda80' : '#ce6823')
    }
  }

  const high = at(cup.high), low = at(cup.low)
  const color = cup.ready ? '#51ff86' : '#ff405d'
  for (let row = high; row < low; row++) {
    for (let col = left + (low - row) % 9; col < right; col += 9) {
      rect(col, row, Math.min(3, right - col), 1, '#ffffff42')
    }
  }
  for (const line of [high, low]) {
    rect(left - 4, line - 2, width + 8, 4, white)
    rect(left - 4, line - 1, width + 8, 2, color)
  }
  for (const edge of [left - 4, right + 1]) rect(edge, high, 3, low - high, color)
}

// The symbols use 2×2 blocks, with a dark stepped keyline.
const droplet = [
  '......##......',
  '.....####.....',
  '.....####.....',
  '....######....',
  '...########...',
  '..##########..',
  '.############.',
  '.############.',
  '##############',
  '##############',
  '##############',
  '.############.',
  '..##########..',
  '...########...',
  '.....####.....'
]
const spiral = [
  '....########...',
  '..############.',
  '.####......####',
  '###...####...##',
  '##..########..#',
  '##.###....###..',
  '##.##..##..###.',
  '##.##..###..##.',
  '##.###..##..##.',
  '##..######..##.',
  '###..####..###.',
  '.###......###..',
  '..##########...',
  '....######.....'
]

function button(action: keyof typeof buttons, down: boolean) {
  const { x, y, w, h } = buttons[action]
  const red = action === 'pour'
  const face = y + (down ? 5 : 0)
  pill(x, y + 3, w, h - 1, 15, '#163358')
  pill(x, y, w, h, 15, ink)
  pill(x + 2, y + 2, w - 4, h - 4, 14, red ? '#ad224e' : '#2339a1')
  pill(x + 2, face + 2, w - 4, h - 10, 14, red ? '#f24355' : '#3775ed')
  pill(x + 3, face + 2, w - 6, h - 14, 12, red ? '#ff7476' : '#55adff')
  pill(x + 8, face + 3, w - 16, 5, 2, red ? '#ffb1a0' : '#a8eaff')
  rect(x + 13, face + 2, w - 26, 2, white)
  rect(x + 7, face + 7, 4, 3, white)
  rect(x + 5, face + 10, 2, 5, white)
  const sprite = red ? droplet : spiral
  const startX = x + w / 2 - sprite[0].length
  const startY = face + 20 - sprite.length
  for (const border of [true, false]) {
    sprite.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '.') continue
        const u = startX + i * 2, v = startY + j * 2
        if (border) rect(u - 1, v - 1, 4, 5, ink)
        else rect(u, v, 2, 2, white)
      }
    })
  }
  if (red) {
    rect(startX + 5, startY + 16, 3, 5, '#ff9497')
    rect(startX + 8, startY + 21, 4, 2, '#ff9497')
  }
}

function stars(t: number) {
  const { x, y, w, h } = buttons.pour
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4
    const pulse = Math.sin(t / 155 + i * 1.57)
    const diagonal = i % 2 === 1
    star(x + w / 2 + Math.cos(angle) * ((diagonal ? 47 : 41) + pulse),
      y + h / 2 + Math.sin(angle) * ((diagonal ? 34 : 28) + pulse), 4 + Math.round(pulse))
  }
}

function hud(run: Run<Coffee>) {
  // Stopwatch
  const seconds = run.phase === 'result' ? (run.won ? null : 0) : Math.ceil(run.remaining / 1000)
  const accent = seconds === null ? '#64ff93' : seconds <= 3 ? '#ff5261' : gold
  rect(86, 4, 8, 6)
  pill(83, 1, 14, 6, 2, ink)
  rect(85, 3, 10, 2, accent)
  for (const x of [66, 102]) {
    pill(x, 6, 12, 11, 4, ink)
    pill(x + 2, 8, 8, 7, 2, accent)
  }
  pill(68, 7, 44, 38, 16, ink)
  pill(70, 9, 40, 33, 15, accent)
  pill(73, 12, 34, 27, 12, white)
  if (seconds === null) {
    for (let i = 0; i < 6; i++) rect(80 + i, 24 + i, 4, 4, '#009660')
    for (let i = 0; i < 13; i++) rect(86 + i, 30 - i, 4, 4, '#009660')
  } else {
    text(String(seconds), 90, 27, 14)
  }
  for (const side of [-1, 1]) {
    for (const i of [-1, 0, 1]) {
      ctx.save()
      ctx.translate(90 + side * (30 - Math.abs(i) * 2), 25 + i * 9)
      ctx.rotate(side * i * .52)
      rect(-5, -3, 10, 6, '#147b91')
      rect(-4, -2, 8, 4, accent)
      ctx.restore()
    }
  }
  if (run.phase === 'command') return
  // Recessed job and HR indicators on the machine face.
  pill(22, 69, 114, 24, 4, '#78ffe5')
  pill(22, 68, 114, 24, 4, ink)
  pill(24, 70, 110, 19, 3, '#303064')
  text('JOBS', 40, 81, 6, white)
  text(String(run.jobs).padStart(2,'0'), 65, 81, run.jobs > 99 ? 7 : 9, gold)
  rect(79, 72, 1, 15, '#6f6a99')
  text('HR', 90, 81, 6, white)
  for (let i = 0; i < 3; i++) {
    const x = 99 + i * 11
    pill(x, 75, 10, 10, 2, ink)
    rect(x + 1, 76, 8, 8, i < run.strikes ? '#ff3d5f' : '#716fa0')
    if (i < run.strikes) text('X', x + 5, 81, 6, white)
  }
}

export function draw(run: Run<Coffee>) {
  ctx.clearRect(0, 0, 180, 320)
  if (run.phase === 'end') return
  const cup = run.job
  liquid(cup, run.elapsed)
  button('pour', cup.held === 'pour')
  button('siphon', cup.held === 'siphon')
  hud(run)
  if (run.phase === 'command') {
    headline('FILL THE', 68, 19)
    headline('CUP!', 103, 29)
  } else if (run.phase === 'play' && cup.hint) {
    stars(run.elapsed)
  } else if (run.phase === 'result') {
    if (run.won) {
      headline('+1 JOB!', 116, 18)
      star(32, 141, 5)
      star(142, 151, 4)
      star(44, 156, 3)
    } else {
      headline(run.strikes === 1 ? 'VERBAL' : 'FINAL WRITTEN', 109, run.strikes === 1 ? 16 : 12, '#ff6976')
      headline('WARNING!', 132, 18)
    }
  }
}
