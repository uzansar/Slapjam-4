import type { Invasion } from './invasion'
import { ctx, gold, ink, pill, rect, star, white } from './pixels'

const navy = '#393960', steel = '#757eac', ice = '#d0dbf5'
const teal = '#137989', aqua = '#3ed9de', mint = '#a8fff0'
const cherry = '#a52355', coral = '#ff4d54', orange = '#ff9e27'

function disc(x: number, y: number, r: number, color = ink) {
  pill(x - r, y - r, r * 2 + 1, r * 2 + 1, r, color)
}

function skyline() {
  rect(0, 0, 180, 320, '#5359ac')
  // Terraced sunset behind the glass office towers.
  const sky = ['#6767bf','#8076d2','#937cd7','#b182d9','#d68bd4','#f197c3','#ffadb1','#ffbe99','#ffda98']
  sky.forEach((color, i) => rect(0, 33 + 17 * i, 180, 17, color))
  disc(125, 172, 23, '#fff3ae')
  for (let i = 0; i < 4; i++) rect(101, 165 + 6 * i, 48, i + 1, '#ffbf95')
  for (const [x, y, w] of [[-8,94,42],[137,75,60],[53,119,40],[145,137,46],[-12,151,74]]) {
    rect(x, y, w, 2, '#ffd0d1')
    rect(x + 8, y - 2, w - 17, 2, '#ffd0d1')
    rect(x + 12, y - 4, 9, 2, '#ffd0d1')
    rect(x + w - 7, y + 5, 14, 1, '#ffe4cf')
  }
  for (const [x,y] of [[12,64],[58,82],[116,58],[151,112],[31,127],[89,140]]) {
    rect(x, y - 2, 1, 5, '#ffdcec')
    rect(x - 1, y, 3, 1, '#ffdcec')
  }
  for (let i = 0; i < 15; i++) {
    const x = i * 13 - 4, y = 161 + i * 17 % 23
    rect(x, y, 14, 52, '#bb7096')
    rect(x + 2, y - 3, 6, 4, '#bb7096')
    rect(x, y, 3, 42, '#d47995')
  }
  for (const [x,y,w] of [[-7,144,26],[21,172,19],[39,190,29],[68,175,15],[86,193,28],[116,187,22],[144,164,22],[165,133,20]]) {
    rect(x + 3, y - 5, w - 7, 7, '#574579')
    rect(x + 6, y - 14, 1, 10, '#574579')
    rect(x + 5, y - 15, 3, 2, '#ff618d')
    rect(x, y, w, 222 - y, '#594582')
    rect(x, y, w - 5, 222 - y, '#7861a1')
    rect(x, y, w - 5, 2, '#e39bac')
    for (let j = y + 5; j < 215; j += 7) {
      for (let k = x + 2; k < x + w - 7; k += 5) {
        rect(k, j, 3, 4, (k * 7 + j) % 9 < 4 ? '#ffcb90' : '#554c8c')
      }
    }
  }
  // Foreground parapet and warning stripes.
  rect(0, 209, 180, 38)
  rect(0, 211, 180, 3, ice)
  rect(0, 214, 180, 5, steel)
  rect(0, 221, 180, 17, navy)
  for (let i = 0; i < 184; i += 11) {
    for (let j = 0; j < 5; j++) rect(i-j, 225+j, 5, 1, '#ffbb41')
  }
}

function saucer(x: number, y: number, locked: boolean, pulse: boolean) {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  // Little pilots under glass.
  pill(-9,-10,18,16,7,ink)
  pill(-7,-8,14,11,5,aqua)
  pill(-5,-6,10,10,4,ink)
  pill(-4,-5,8,7,3,'#a9f449')
  rect(-3,-3,2,3)
  rect(1,-3,2,3)
  rect(-5,-6,2,2,white)
  rect(-3,-7,4,1,white)
  rect(5,-4,1,3,mint)
  // Bevelled chrome hull with alternating hot running lights.
  pill(-8,4,16,6,3,ink)
  rect(-5,7,10,2, pulse ? mint : aqua)
  pill(-14,0,28,7,3,ink)
  rect(-10,-1,20,3)
  pill(-12,1,24,4,2,steel)
  rect(-9,1,18,1,ice)
  rect(-7,1,6,1,white)
  for (const pos of [-9,-3,3,9]) {
    rect(pos-2,3,4,3)
    rect(pos-1,3,2,2,(pos % 9 === 0) === pulse ? gold : coral)
  }
  if (locked) {
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const a = 16*i, b = 12*j
      rect(a - (i > 0 ? 5 : 0) - 1,b-2,8,4)
      rect(a-2,b-(j>0 ? 5 : 0)-1,4,8)
      rect(a - (i > 0 ? 5 : 0),b-1,6,2,gold)
      rect(a-1,b-(j>0 ? 5 : 0),2,6,gold)
    }
  }
  ctx.restore()
}

function burst(x: number, y: number, remaining: number) {
  const radius = Math.round(14 * remaining)
  if (radius > 2) {
    disc(x,y,radius,coral)
    disc(x,y,radius-2,gold)
    star(x,y,radius + 2)
  }
  for (let i=0;i<8;i++) {
    const a = i*Math.PI/4, d = 26-radius
    const dx = x+Math.round(d*Math.cos(a)), dy = y+Math.round(d*Math.sin(a))
    if (i%2) star(dx,dy,Math.max(1,Math.round(radius/3)))
    else rect(dx,dy,3,3,gold)
  }
}

// A ray starts at the cannon pivot. Stop at the HUD edge.
function ray(angle: number, beam: number, range: number) {
  const dx = Math.sin(angle), dy = -Math.cos(angle)
  for (const [r,color] of [[Math.ceil(beam*4),'#ff4282'],[1,white]] as const) {
    for (let i=36; i<range; i++) {
      const x = Math.round(90+dx*i), y = Math.round(217+dy*i)
      if (y<49 || x < 0 || x>180) break
      rect(x-r,y-r,2*r+1,2*r+1,color)
    }
  }
}

function cannon(angle: number, firing: boolean) {
  pill(58,216,64,32,8,ink)
  pill(61,219,58,30,6,steel)
  rect(64,222,52,4,ice)
  rect(61,230,58,6,navy)
  // Layered slices rotate on the logical grid without antialiased edges.
  const dx = Math.sin(angle), dy = -Math.cos(angle)
  const recoil = firing ? 3 : 0
  function rail(l: number, h: number, offset: number, r: number, color: string) {
    for (let k=l-recoil;k<=h-recoil;k++) {
      rect(90+dx*k-dy*offset-r,217+dy*k+dx*offset-r,2*r+1,2*r+1,color)
    }
  }
  rail(0,38,0,7,ink)
  rail(0,38,0,5,teal)
  rail(5,38,-2,3,aqua)
  rail(8,38,-4,1,mint)
  rail(35,38,0,5,ink)
  rail(35,38,5,5,ink)
  rail(35,38,-5,5,ink)
  rail(35,38,0,3,orange)
  rail(35,38,5,3,orange)
  rail(35,38,-5,3,gold)
  rail(36,39,0,2,gold)
  rail(38,40,-4,1,white)
  rail(22,23,0,6,navy)
  rail(22,23,0,4,steel)
  rail(22,23,-3,1,ice)
  disc(90,217,18)
  disc(90,217,15,teal)
  disc(90,215,13,aqua)
  disc(90,217,10)
  disc(90,217,7,orange)
  disc(90,216,6,gold)
  rect(86,212,5,3,white)
}

function controls(job: Invasion) {
  pill(0,235,180,96,8,ink)
  pill(3,238,174,90,6,teal)
  rect(7,238,166,3,mint)
  for (const [offset, r, color] of [[2,15,ink],[3,12,'#3762b2'],[-1,12,ice]] as const) {
    pill(48-r,253-r+offset,2*r+1,47+2*r,4,color)
    pill(22-r,276-r+offset,53+2*r,2*r+1,4,color)
  }
  disc(48,275,8,steel)
  disc(48,277,6,navy)
  for (const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
    const down = dx ? job.dx === dx : job.dy === dy
    const x = 48+dx*26, y = 275+dy*23+(down ? 2 : 0)
    if (down) pill(x-11,y-11,23,22,3,aqua)
    else rect(x-10,y-11,21,2,white)
    for (let i=0;i<9;i++) {
      if (dx) rect(x+(5-i)*dx,y-i,1,2*i+1)
      else rect(x-i,y+(5-i)*dy,2*i+1,1)
    }
  }
  // A raised ruby fire switch with a lightning-bolt cutout.
  const y = job.cooldown > 120 ? 277 : 273
  disc(140,275,33)
  disc(140,275,30,steel)
  disc(140,275,27)
  disc(140,278,25,cherry)
  disc(140,y,24,coral)
  pill(126,y-18,18,4,2,'#ffadb1')
  for (const layer of [2, 0]) {
    const color = layer ? cherry : white
    for (let i=0; i<15; i++) {
      rect(140-Math.floor(i*.76),y-15+i+layer,11,1,color)
      rect(139-Math.floor(i*.36),y+i+layer,11-Math.floor(i*.7),1,color)
    }
    rect(129,y-3+layer,21,5,color)
  }
  for (let i=0;i<6;i++) {
    rect(115+i*9,310,8,5)
    rect(116+i*9,311,6,3,job.cooldown <= (5-i)*48 ? mint : navy)
  }
  for (let y=254;y<300;y+=8) rect(94,y,5,4,navy)
}

export function drawInvasion(job: Invasion, time: number) {
  skyline()
  if (job.beam) ray(job.shotAngle, job.beam, job.shotRange)
  const aimed = job.aimed
  job.targets.forEach((ship,i) => {
    if (ship.alive) saucer(ship.x,ship.y,i === aimed,Math.floor(time/300+i)%2===0)
    else if (ship.burst > 0) burst(ship.x,ship.y,ship.burst)
  })
  cannon(job.angle, job.beam > .45)
  const x = Math.round(job.aimX), y = Math.round(job.aimY)
  for (const i of [-1,1]) {
    const a = i<0 ? -11 : 6
    rect(x+a-1,y-2,7,5)
    rect(x-2,y+a-1,5,7)
    rect(x+a,y-1,5,3,aimed >= 0 ? gold : white)
    rect(x-1,y+a,3,5,aimed >= 0 ? gold : white)
  }
  rect(x-1,y-1,3,3)
  rect(x,y,1,1,white)
  controls(job)
}
