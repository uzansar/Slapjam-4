import { ctx, ink, white, gold, pill, rect, text } from './pixels'
import { drawer, type Folders, type Signal, type Hamster } from './assignments'

const colors = ['#ff5269','#3897ff','#22ce90','#ffce32']
function badge(x:number,y:number,i:number) {
  pill(x-19,y-7,38,14,3,ink)
  rect(x-17,y-5,34,10,colors[i])
  for(let k=-1;k<=1;k++) {
    const a=x+k*10
    if(i===0) rect(a-3,y-1,6,2)
    if(i===1) pill(a-2,y-2,5,5,2,ink)
    if(i===2) for(let r=0;r<6;r++) rect(a+1-Math.floor(r/2),y-3+r,2,1)
    if(i===3) {rect(a-3,y-3,3,3);rect(a,y,3,3)}
  }
}

export function drawFolders(job:Folders) {
  pill(4,55,172,162,5,ink)
  rect(7,58,166,154,'#547da9')
  for(let i=0;i<4;i++){
    const x=9+i%2*82, y=60+Math.floor(i/2)*76
    const over=job.active>=0 && drawer(job.x,job.y)===i
    rect(x,y,80,74,over?white:ink)
    rect(x+2,y+2,76,69,over?gold:'#addfee')
    rect(x+5,y+5,70,30)
    rect(x+8,y+9,64,23,'#343059')
    for(let j=0;j<3;j++) {
      rect(x+10,y+17+j*6,60,6,['#a27588','#d88768','#ffbe64'][j])
      rect(x+10+j*18,y+14+j*6,15,3,'#ffe08b')
    }
    rect(x+3,y+34,74,34,'#78bfd5')
    rect(x+3,y+34,74,3,white)
    rect(x+3,y+66,74,4,'#44749b')
    badge(x+40,y+47,i)
    rect(x+24,y+57,32,6)
    rect(x+26,y+57,28,3,white)
  }
  const item = job.current
  if (!item) return
  const dragging = job.active >= 0
  const x = dragging ? job.x : 90
  const y = dragging ? job.y - 15 : 268
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  if (dragging) ctx.scale(0.62,0.62)
  pill(-64,-28,136,74,4,'#47184477')
  pill(-68,-42,54,22,4,ink)
  rect(-65,-39,48,13,'#ffd276')
  pill(-68,-32,136,73,4,ink)
  rect(-65,-29,130,67,'#e68c43')
  rect(-59,-27,118,14,white)
  rect(-65,-22,130,55,'#ffda83')
  rect(-65,-22,130,3,'#fff5b2')
  badge(-40,-31,item.color)
  rect(-55,-12,110,39,'#fffae4')
  const words=item.name.split(' ')
  const lines=words.length>2 ? [words.slice(0,-1).join(' '),words.at(-1)!] : words
  lines.forEach((line,j)=>text(line,0,-2+j*18,Math.min(10,102/line.length)))
  rect(-57,30,114,1,'#eda354')
  ctx.restore()
}

function hamster(x:number,y:number,dir:number,walk:number) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(dir,1)
  pill(-18,0,10,8,4,ink)
  rect(-16,2,6,4,'#ffa4a0')
  for(const i of [-1,1]){
    const a=i*8+walk
    pill(a-4,8,9,6,2,ink)
    rect(a-2,10,5,2,'#ff9a87')
    pill(i*9-5,-14,11,12,5,ink)
    pill(i*9-3,-12,7,8,3,'#ff9597')
  }
  pill(-16,-10,32,22,9,ink)
  pill(-14,-8,28,18,7,'#ff9b36')
  pill(-11,-8,21,4,2,'#ffe576')
  pill(-12,0,25,10,5,'#fff2cd')
  for(const a of [-5,9]){
    rect(a-1,-4,4,6)
    rect(a,-4,2,2,white)
    rect(a-2,3,5,2,'#ffada0')
  }
  rect(1,0,4,3)
  rect(2,0,2,1,'#ff8f9f')
  ctx.restore()
}

export function drawSignal(job:Signal,time:number) {
  for(let i=0;i<2;i++){
    rect(22+i*111,288,25,12)
    for(let k=0;k<30;k++) rect(86+(i?1:-1)*k,81-k,5,4)
  }
  pill(5,68,170,225,13,ink)
  pill(8,71,164,218,11,'#ae3857')
  pill(8,71,164,211,11,'#ff7352')
  pill(12,73,156,8,4,'#ffbb65')
  pill(12,80,156,120,15,ink)
  pill(15,83,150,113,12,'#545078')
  const [snow,roll,tint=0,dark=0] = job.dials.map((_,i)=>job.error(i))
  ctx.save()
  ctx.beginPath()
  ctx.rect(20,88,140,102)
  ctx.clip()
  rect(20,88,140,102,'#203054')
  const shift = roll ? Math.round(job.roll) : 0
  for(const y of [88+shift,shift-14]) {
    rect(20,y,140,102,'#53daca')
    for(let i=0;i<8;i++) rect(20+i*18,y+23+i%3*6,15,55,'#33acbd')
    rect(20,y,140,17)
    text('CO. NEWS',67,y+9,8,white)
    rect(119,y+2,36,13,'#ec3558')
    text('LIVE',137,y+9,7,white)
    ctx.save()
    ctx.translate(90,y+48)
    ctx.scale(1.7,1.7)
    hamster(0,0,1,0)
    ctx.restore()
    rect(20,y+64,140,8)
    rect(20,y+67,140,5,'#895489')
    rect(20,y+72,140,30,gold)
    text('EXTRA WORK?',90,y+81,9)
    text('ASK THE INTERN!',90,y+94,8)
  }
  ctx.globalAlpha = Math.min(0.86,tint*0.39)
  rect(20,88,140,102,'#d025b9')
  ctx.globalAlpha = Math.min(0.86,dark*0.39)
  rect(20,88,140,102,'#100824')
  ctx.globalAlpha = 1
  for(let y=88;y<190;y+=3) rect(20,y,140,1,'#19153a22')
  let seed = Math.floor(time/60)+1
  for(let i=0;i<Math.min(2.5,snow)*320;i++){
    seed = (seed*16807)%2147483647
    rect(20+seed%140,88+Math.floor(seed/151)%102,5,2,seed%2?white:ink)
  }
  ctx.restore()
  rect(11,203,158,76,ink)
  rect(13,205,154,72,'#383261')
  job.dials.forEach(({x,y,value,locked},i)=>{
    const r=job.dials.length===2?22:16
    pill(x-7,207,14,11,5,ink)
    pill(x-5,209,10,7,3,!job.error(i)?'#58ff83':'#ff3958')
    rect(x-3,210,3,2,white)
    for(let j=-5;j<=5;j++) rect(x+Math.sin(j/2)*(r+3)-1,y-Math.cos(j/2)*(r+3),2,2,white)
    pill(x-r,y-r,2*r,2*r,r,ink)
    pill(x-r+2,y-r+2,2*r-4,2*r-4,r-2,'#8693bc')
    pill(x-r+3,y-r+2,2*r-6,2*r-8,r-4,locked?'#69ffc0':'#e8f8ff')
    for(let k=4;k<r-3;k++) rect(x+Math.sin(value)*k-1,y-Math.cos(value)*k-2,3,3)
    pill(x-4,y-4,8,8,4,colors[i])
  })
}

function labImage(name: string) {
  const image = new Image()
  image.src = './art/lab/' + name + '.png'
  return image
}

const scenes = [2, 3, 4].map(n => labImage('lab' + n))
const frames = [0, 1, 2, 3].map(n => labImage('run' + n))
const caught = labImage('caught')
const glass = labImage('glass')
export const labImages = [...scenes, ...frames, caught, glass]

function shadow(x: number, bottom: number) {
  pill(x - 18, bottom - 2, 36, 4, 2, '#170e414f')
  rect(x - 12, bottom - 1, 24, 2, '#170e414f')
}

function drop(x: number, bottom: number, age: number, duration: number) {
  const progress = Math.min(1, age / duration)
  const height = Math.round(30 * (1 - progress * progress))
  ctx.drawImage(glass, x - 22, bottom - 40 - height, 44, 40)
}

export function drawHamster(job: Hamster, resultTime: number) {
  ctx.drawImage(scenes[job.rows - 2], 0, 0, 180, 320)
  const x = Math.round(job.caught ? job.catchX : job.x)
  const bottom = job.shelf(job.row)
  shadow(x, bottom)
  if (job.caught && resultTime >= 240) {
    ctx.drawImage(caught, x - 22, bottom - 40, 44, 40)
  } else {
    // Job time is paused during the command and frozen on capture.
    const frame = Math.floor(job.elapsed / 70) % frames.length
    ctx.save()
    ctx.translate(x, bottom)
    ctx.scale(job.direction, 1)
    ctx.drawImage(frames[frame], -22, -40, 44, 40)
    ctx.restore()
  }
  if (job.caught) {
    drop(x, bottom, resultTime, 165)
  } else if (job.miss) {
    const miss = job.miss
    shadow(miss.x, miss.bottom)
    drop(miss.x, miss.bottom, miss.age, 115)
  }
}
