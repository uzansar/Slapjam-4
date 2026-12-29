import { ctx, ink, white, gold, pill, rect, text, star } from './pixels'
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
  function folder(i:number,x:number,y:number) {
    const item=job.slots[i]
    if(!item) return
    pill(x-25,y-29,55,68,3,'#47184477')
    pill(x-28,y-34,29,18,3,ink)
    rect(x-26,y-32,25,10,'#ffd276')
    pill(x-28,y-28,56,64,3,ink)
    rect(x-26,y-26,52,59,'#e68c43')
    rect(x-23,y-24,46,14,white)
    rect(x-26,y-20,52,49,'#ffda83')
    rect(x-26,y-20,52,2,'#fff5b2')
    badge(x,y-10,item.color)
    rect(x-24,y+1,48,24,'#fffae4')
    item.name.split(' ').forEach((word,j)=>text(word,x,y+6+j*7,Math.min(5.5,46/word.length)))
    rect(x-22,y+28,44,1,'#eda354')
  }
  for(let i=0;i<3;i++) if(job.active!==i) folder(i,30+i*60,268)
  if(job.active>=0) folder(job.active,job.x,job.y-15)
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
  const [snow,roll,tint=0,dark=0] = job.dials.map(d=>Math.abs(d.value-d.goal))
  ctx.save()
  ctx.beginPath()
  ctx.rect(20,88,140,102)
  ctx.clip()
  rect(20,88,140,102,'#203054')
  const shift = roll ? Math.round((time/18*roll)%102) : 0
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
  if(tint) rect(20,88,140,102,'#d025b9aa')
  if(dark) rect(20,88,140,102,'#100824aa')
  for(let y=88;y<190;y+=3) rect(20,y,140,1,'#19153a22')
  let seed = Math.floor(time/60)+1
  for(let i=0;i<snow*430;i++){
    seed = (seed*16807)%2147483647
    rect(20+seed%140,88+Math.floor(seed/151)%102,5,2,seed%2?white:ink)
  }
  ctx.restore()
  rect(11,203,158,76,ink)
  rect(13,205,154,72,'#383261')
  job.dials.forEach(({x,y,value,locked},i)=>{
    const r=job.dials.length===2?22:16
    pill(x-7,207,14,11,5,ink)
    pill(x-5,209,10,7,3,locked?'#58ff83':'#ff3958')
    rect(x-3,210,3,2,white)
    for(let j=-5;j<=5;j++) rect(x+Math.sin(j/2)*(r+3)-1,y-Math.cos(j/2)*(r+3),2,2,white)
    pill(x-r,y-r,2*r,2*r,r,ink)
    pill(x-r+2,y-r+2,2*r-4,2*r-4,r-2,'#8693bc')
    pill(x-r+3,y-r+2,2*r-6,2*r-8,r-4,locked?'#69ffc0':'#e8f8ff')
    for(let k=4;k<r-3;k++) rect(x+Math.sin(value)*k-1,y-Math.cos(value)*k-2,3,3)
    pill(x-4,y-4,8,8,4,colors[i])
  })
}

export function drawHamster(job:Hamster,time:number) {
  rect(0,0,180,320,'#80dfd8')
  for(let x=0;x<180;x+=30) rect(x,0,2,320,'#52c0c1')
  for(let i=0;i<job.rows;i++){
    const y=job.shelf(i)
    rect(0,y-224/job.rows+11,180,224/job.rows-11,'#38648a')
    for(let k=0;k<6;k++){
      const x=6+29*k
      const h=job.rows===2?65:32
      if((i+k)%3===0){
        rect(x,y-h,23,h,'#244669')
        rect(x+2,y-h+2,19,h-3,'#9a7476')
        rect(x+9,y-h+2,5,10,'#f5b880')
        rect(x+4,y-h+15,12,5,'#ffdaa0')
      } else {
        rect(x+7,y-h,10,h,'#233861')
        rect(x+5,y-h,14,5,'#9dafc6')
        pill(x,y-h+10,24,h-10,6,'#243960')
        pill(x+2,y-h+12,20,h-15,4,'#91dada')
        rect(x+3,y-16,18,11,(k+i)%2?'#a370d3':'#6bd9ad')
        rect(x+5,y-h+15,3,8,white)
      }
    }
    rect(0,y-224/job.rows+11,180,224/job.rows-11,'#20174952')
    rect(0,y,180,11)
    rect(0,y+2,180,5,'#ff9851')
    rect(0,y+2,180,2,'#ffeb9a')
  }
  const x=job.x,y=job.y
  if(!job.caught) hamster(x,y,job.direction,Math.floor(time/70)%2?2:-2)
  if(job.caught || job.miss){
    const a=job.miss?.x??x,b=job.miss?.y??y
    rect(a-21,b-15,42,31)
    rect(a-19,b-13,38,27,'#e7984b')
    rect(a-5,b-13,10,27,'#ffdc96')
    if(job.caught){
      hamster(a,b-13,1,0)
      rect(a-19,b-5,38,7,'#ffc46c')
      star(a-20,b-24,4)
      star(a+18,b-29,3)
    }
  }
}
