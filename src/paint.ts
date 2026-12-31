import { drawWaste } from './waste-art'
import { drawInvasion } from './invasion-art'
import type { Hazard } from './hazards'
import { drawHazard } from './hazard-art'
import type { Folders, Signal, Hamster } from './assignments'
import { drawFolders, drawSignal, drawHamster } from './assignment-art'
import type { Phone } from './phone'
import { drawPhone } from './phone-art'
import type { Run } from './game'
import type { Coffee } from './coffee'
import type { Forms } from './forms'
import { drawForms } from './forms-art'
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
  const at = (level: number) => bottom - Math.round((bottom - top) * level * 4) / 4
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
    // Snap the coffee edge to the 720p backing grid, keeping all five
    // logical pixels of the narrower target visible between its rails.
    const offset = surface - Math.round(surface)
    ctx.rect(left, surface, width, bottom - surface)
    ctx.clip()
    rect(left, top, width, bottom - top, '#612811')
    rect(left, top, 11, bottom - top, '#89411e')
    rect(right - 6, top, 6, bottom - top, '#48202a')
    rect(left, bottom - 3, width, 3, '#451e20')
    ctx.translate(0, offset)
    rect(left, surface, width, 8, '#ac511c')
    rect(left, surface, width, 4, '#fba44d')
    rect(left, surface, width, 1, '#ffe595')
    for (let i = 0; i < 12; i++) {
      rect(left + 2 + i * 6, surface + (i * 7 % 5), i % 3 + 2, 2, '#ffdc86')
      rect(left + 3 + i * 6, surface + 6 + (i * 3 % 5), 3, 2, '#ac511c')
    }
    rect(left + 7, surface + 9, 2, 4, '#e68839')
    rect(left + 7, surface + 15, 2, 2, '#e68839')
    ctx.translate(0, -offset)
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
  const color = cup.ready ? '#55ff8a' : '#ff405d'
  for (let row = Math.ceil(high); row < Math.floor(low); row++) {
    for (let col = left + (low - row) % 9; col < right; col += 9) {
      rect(col, row, Math.min(3, right - col), 1, '#ffffff52')
    }
  }
  for (const rail of [high - 2, low]) {
    ctx.fillStyle = white
    ctx.fillRect(left - 4, rail, width + 8, 2)
    ctx.fillStyle = color
    ctx.fillRect(left - 4, rail + 0.5, width + 8, 1)
  }
  for (const edge of [left - 8, right + 1]) {
    rect(edge, high - 3, 7, 11, ink)
    rect(edge + 1, high - 2, 5, 9, color)
    rect(edge + 2, high + 1, 3, 3, white)
  }
}

// The symbols use 2×2 blocks, with a dark stepped keyline.
const droplet = [
  '.....#.....',
  '.....#.....',
  '....###....',
  '....###....',
  '...#####...',
  '..#######..',
  '..#######..',
  '.#########.',
  '###########',
  '###########',
  '###########',
  '###########',
  '.#########.',
  '.#########.',
  '..#######..',
  '....###....'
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
    rect(startX + 2, startY + 21, 18, 3, '#bcecff')
    rect(startX + 4, startY + 24, 14, 4, '#bcecff')
    rect(startX + 6, startY + 28, 10, 2, '#bcecff')
    rect(startX + 12, startY + 24, 5, 2, white)
    rect(startX + 4, startY + 16, 4, 7, '#4c9fe8')
    rect(startX + 6, startY + 14, 4, 3, '#4c9fe8')
    rect(startX + 6, startY + 20, 2, 2, white)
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

function hud(run: Run<Coffee | Forms | Phone | Folders | Signal | Hamster | Hazard>) {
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
  // Leave the machine face free. The two panels flank the stopwatch.
  for (const x of [4, 128]) {
    pill(x, 8, 48, 33, 5, '#36b9b3')
    pill(x, 6, 48, 33, 5, ink)
    pill(x + 2, 8, 44, 28, 4, '#363269')
    rect(x + 5, 8, 38, 1, '#6863a3')
  }
  text('SCORE', 28, 16, 7, white)
  text(String(run.score).padStart(2, '0'), 28, 29, run.score > 999 ? 8 : 10, gold)
  text('HR', 152, 16, 7, white)
  for (let i = 0; i < 3; i++) {
    const x = 133 + i * 13
    pill(x, 22, 12, 12, 2, ink)
    rect(x + 1, 23, 10, 10, i < run.strikes ? '#ef3156' : '#736fa0')
    if (i < run.strikes) {
      for (let j = 0; j <= 6; j++) {
        rect(x + 2 + j, 24 + j, 2, 2, white)
        rect(x + 8 - j, 24 + j, 2, 2, white)
      }
    }
  }
}

const praise = ['GREAT!', 'NICE!', 'WELL DONE!', 'AMAZING!']

// Keep the command and feedback distinct from the memo text beneath them.
function taskBanner(y: number, height: number) {
  pill(4, y + 3, 172, height, 5, '#29133655')
  pill(4, y, 172, height, 5, ink)
  pill(6, y + 2, 168, height - 4, 4, '#413a78')
}

export function draw(run: Run<Coffee | Forms | Phone | Folders | Signal | Hamster | Hazard>) {
  ctx.clearRect(0, 0, 180, 320)
  const job = run.job
  const hazard = job.kind === 'fire' || job.kind === 'accounting' || job.kind === 'void' || job.kind === 'waste' || job.kind === 'invasion'
  if (job.kind === 'waste') drawWaste(job, run.phase === 'result' ? run.elapsed : 0)
  else if (job.kind === 'invasion') drawInvasion(job, run.elapsed)
  else if (hazard) drawHazard(job, run.elapsed)
  if (run.phase === 'end') {
    if (job.kind === 'hamster') drawHamster(job, 0)
    return
  }
  if (job.kind === 'folders') drawFolders(job)
  else if (job.kind === 'signal') drawSignal(job, run.elapsed)
  else if (job.kind === 'hamster') drawHamster(job, run.elapsed)
  else if (job.kind === 'phone') drawPhone(job, run.elapsed)
  else if (job.kind === 'forms') {
    drawForms(job, run.elapsed, run.phase === 'play')
  } else if (job.kind === 'coffee') {
    liquid(job, run.elapsed)
    button('pour', job.held === 'pour')
    button('siphon', job.held === 'siphon')
  }
  hud(run)
  if (run.phase === 'command') {
    if (hazard) {
      const [first, second] = {
        fire: ['PUT IT', 'OUT!'],
        accounting: ['FEED', 'ACCOUNTING!'],
        waste: ['SORT THE', 'WASTE!'],
        invasion: ['REPEL THE', 'INVASION!'],
        void: ['STABILIZE', 'THE BLACK HOLE!']
      }[job.kind]
      taskBanner(101, 66)
      headline(first, 118, Math.min(19, Math.floor(158 / first.length)))
      headline(second, 147, Math.min(21, Math.floor(158 / second.length)))
    } else if (job.kind === 'folders' || job.kind === 'signal' || job.kind === 'hamster') {
      const [first, second] = { folders: ['FILE THE','FOLDERS!'], signal: ['FIX THE','SIGNAL!'], hamster: ['CATCH THE','HAMSTER!'] }[job.kind]
      taskBanner(101,66)
      headline(first,118,17)
      headline(second,147,19)
    } else if (job.kind === 'phone') {
      taskBanner(101, 66)
      headline('CONNECT', 118, 19)
      headline('THE PHONE!', 147, 15)
    } else if (job.kind === 'forms') {
      taskBanner(101, 66)
      headline('STAMP THE', 118, 18)
      headline('FORMS!', 147, 23)
    } else {
      headline('FILL THE', 68, 19)
      headline('CUP!', 103, 29)
    }
  } else if (run.phase === 'play' && job.kind === 'coffee' && job.hint) {
    stars(run.elapsed)
  } else if (run.phase === 'result') {
    if (run.won) {
      const phrase = praise[(run.score - 1) % praise.length]
      // Keep praise off the sequence, catch, and extinguished hotspots.
      let y = 82
      if (job.kind === 'forms') y = 145
      if (job.kind === 'hamster' && job.y < 140) y = 204
      if (job.kind === 'fire') y = 66
      if (job.kind === 'accounting') y = 205
      if (job.kind === 'void') y = 155
      headline(phrase, y, Math.min(23, Math.floor(160 / phrase.length)))
      if (hazard) return
      if (job.kind === 'hamster') {
        star(32, y - 26, 5)
        star(142, y + 26, 4)
      } else if (job.kind === 'forms') {
        star(32, 117, 5)
        star(142, 173, 4)
        star(44, 108, 3)
      } else {
        star(32, 141, 5)
        star(142, 151, 4)
        star(44, 156, 3)
      }
    } else {
      if (job.kind !== 'coffee') taskBanner(52, 60)
      headline(run.strikes === 1 ? 'VERBAL' : 'FINAL WRITTEN', 68, run.strikes === 1 ? 16 : 12, '#ff8590')
      headline('WARNING!', 95, 18)
    }
  }
}
