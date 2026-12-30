import { ctx, gold, ink, pill, rect, star, white } from './pixels'
import type { Accounting, Fire, VoidTask } from './hazards'

const steel = '#757eac', ice = '#d0dbf5', navy = '#393960'
const teal = '#137989', mint = '#82ece1', coral = '#ff4d54'

function box(x:number,y:number,w:number,h:number,color:string,r=3) {
  pill(x,y,w,h,r,ink)
  pill(x+2,y+2,w-4,h-4,Math.max(0,r-2),color)
}

function disc(x:number,y:number,r:number,c:string) {
  pill(x-r,y-r,r*2+1,r*2+1,r,c)
}

// Draw angled edges in whole logical pixels, including on moving objects.
function polygon(points:number[],color:string) {
  let top=Infinity, bottom=-Infinity
  for(let i=1;i<points.length;i+=2) {
    top=Math.min(top,points[i])
    bottom=Math.max(bottom,points[i])
  }
  const cuts:number[]=[]
  for(let y=Math.round(top);y<Math.round(bottom);y++) {
    cuts.length=0
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
      const a=points[i+1], b=points[j+1]
      if((a>y+0.5)!==(b>y+0.5)) {
        cuts.push(Math.round(points[i]+(points[j]-points[i])*(y+0.5-a)/(b-a)))
      }
    }
    cuts.sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i+=2) rect(cuts[i-1],y,cuts[i]-cuts[i-1],1,color)
  }
}

function daylight() {
  rect(0,0,180,320,'#82e6db')
  rect(0,49,180,121,'#399eb2')
  rect(0,53,180,105,'#77e2fa')
  for(const x of [3,98,149]){
    rect(x,74,29,3,white)
    rect(x+5,71,18,3,white)
    rect(x+10,68,9,3,white)
  }
  for(let i=0;i<7;i++){
    const x=i*28-7,y=86+(i*19)%31
    rect(x,y,26,55,'#58b9e5')
    rect(x+19,y,7,55,'#449bc9')
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)rect(x+3+5*j,y+4+8*k,3,5,'#a5e4f5')
  }
  for(const x of [6,57,119,170]){
    rect(x,52,5,109,'#3487ae')
    rect(x,53,2,107,'#5ec4d4')
  }
  rect(0,137,180,22,'#d1fff2')
  rect(0,142,180,54,'#62bfc7')
}

function copier() {
  daylight()
  rect(0,189,180,131,'#77d8ce')
  rect(0,189,180,6,teal)
  for(const y of [243,301]) rect(0,y,180,2,'#51bdbe')
  pill(9,237,162,21,9,'#3e979d')
  for(const x of [33,126])box(x,237,20,14,navy)
  // Automatic feeder, loose originals and scanner bed
  box(35,78,71,25,steel,6)
  polygon([57,88,78,61,147,61,139,88],ink)
  polygon([62,86,79,63,144,63,137,86],white)
  for(let i=0;i<3;i++)rect(86-i*3,68+i*5,38-i*5,2,'#9ea5c4')
  box(22,83,137,26,steel,6)
  rect(28,85,125,9,ice)
  rect(33,85,108,3,white)
  rect(50,92,81,5,navy)
  box(18,98,145,12,navy)
  rect(24,101,133,3,'#59f9ec')
  box(20,110,140,135,steel,5)
  rect(26,115,128,125,ice)
  rect(27,128,125,46,navy)
  rect(30,133,117,24)
  rect(110,132,39,43,steel)
  rect(111,132,30,43,ice)
  for(let i=0;i<4;i++)rect(117,141+i*5,18,2,navy)
  box(11,106,158,28,steel,5)
  rect(14,108,152,19,'#e3eafa')
  rect(16,108,146,3,white)
  box(28,113,45,12,teal,2)
  rect(32,116,22,3,mint)
  rect(32,121,13,1,mint)
  for(let i=0;i<8;i++)rect(84+i%4*7,114+Math.floor(i/4)*6,5,4,navy)
  for(const x of [127,146]){
    disc(x,119,7,ink)
    disc(x,119,5,x===127?'#ee7181':'#38d6a1')
    rect(x-3,116,4,2,white)
  }
  for(const y of [176,208]){
    box(28,y,124,32,'#a8b3d8')
    rect(31,y+2,118,21,'#e4e9fa')
    rect(32,y+2,116,3,white)
    box(72,y+7,36,10,steel)
    rect(76,y+12,28,3,navy)
  }
  box(4,159,104,12,steel)
  rect(7,161,98,3,ice)
  polygon([9,161,42,144,102,144,92,161],ink)
  polygon([17,159,43,146,99,146,91,159],white)
  for(let i=0;i<3;i++)rect(45-5*i,149+3*i,38,1,'#b7b7d5')
}

function foam(x:number,y:number,r:number) {
  disc(x,y,r,'#6eaddf')
  disc(x,y-1,r-1,'#b3eeff')
  if(r>=4)disc(x-1,y-2,r-3,white)
}

function blaze(x:number,y:number,heat:number) {
  const cooled=1-heat
  if(cooled>0) {
    const size=2+Math.round(cooled*6)
    for(const i of [-1,1,0])foam(x+i*size,y+11-Math.abs(i)*2,size)
    rect(x-3,y+8,5,2,white)
  }
  if(heat<=0)return
  const scale=.38+.62*heat
  const base=y+Math.round(15*scale)
  function tongue(points:number[],color:string) {
    polygon(points.map((v,i)=>Math.round(v*scale)+(i%2?base:x)),color)
  }
  tongue([-10,2,-18,-5,-19,-17,-15,-26,-10,-20,-7,-31,-11,-43,2,-36,8,-26,13,-35,17,-25,16,-19,21,-23,19,-7,11,2],ink)
  tongue([-9,0,-16,-6,-17,-16,-15,-22,-9,-16,-5,-30,-8,-39,1,-34,7,-21,13,-30,14,-23,12,-14,18,-18,17,-8,10,0],'#f73d2e')
  tongue([-8,-1,-14,-8,-12,-16,-8,-10,-1,-24,-2,-31,6,-19,7,-11,14,-15,12,-5,8,-1],'#ff9514')
  tongue([-7,0,-10,-7,-5,-5,1,-20,5,-8,9,-10,7,-2,4,0],gold)
  tongue([-4,0,1,-10,4,-4,3,0],'#fffbc5')
  if(heat>.55){
    rect(x-17,y-19,3,5,'#ff7024')
    rect(x+9,y-26,3,4,'#ff7024')
  }
}

function drawFire(job:Fire) {
  copier()
  for(const site of job.fires)blaze(site.x,site.y,site.heat)
  // Hose runs out of the brass valve into the movable spray horn.
  const tx=job.held?Math.round(job.x):66,ty=job.held?Math.round(job.y):164
  const dx=tx-67,dy=ty-269,length=Math.max(1,Math.hypot(dx,dy))
  const ux=dx/length,uy=dy/length
  if(job.held){
    for(let d=17;d<length;d+=3){
      const r=2+Math.floor(d/length*4)
      const offset=((d*13)%9-4)*d/length
      disc(67+ux*d-uy*offset,269+uy*d+ux*offset,r,d%2?white:'#b6efff')
    }
    foam(tx,ty,5)
    for(const i of [-1,1])foam(tx+i*8,ty+i*4,3)
  }
  for(const [r,c] of [[6,ink],[4,navy]] as const){
    for(let t=0;t<=32;t++)disc(67+t,269+Math.round(26*Math.sin(t*Math.PI/32)),r,c)
  }
  for(let j=0;j<=18;j++)disc(67+j*ux,269+j*uy,4+Math.floor(j/5),ink)
  for(let j=0;j<=16;j++)disc(67+j*ux,269+j*uy,2+Math.floor(j/5),steel)
  disc(67+18*ux,269+18*uy,5,navy)
  box(88,261,28,29,'#c37a39')
  rect(91,266,22,4,gold)
  box(94,253,42,9,steel)
  polygon([103,261,135,264,134,270,105,267],ink)
  disc(96,268,9,ink);disc(96,268,7,white)
  rect(92,263,8,2,'#36d998')
  rect(95,264,2,6)
  box(76,279,54,57,'#af2442',13)
  pill(79,282,43,55,10,coral)
  rect(85,289,5,29,'#ffaaaa')
  rect(82,296,41,18,ink)
  rect(84,298,37,14,white)
  for(let i=0;i<3;i++)polygon([88+i*10,310,94+i*10,300,100+i*10,300,94+i*10,310],coral)
}

// Accounting takes staplers, mugs, calculators, binders and pencil pots.
function stationery(id:number,x:number,y:number,scale:number) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale,scale)
  switch(id){
    case 0:
      box(-31,9,62,11,navy)
      rect(-25,10,24,3,ice)
      rect(13,-5,14,20)
      rect(16,0,7,10,steel)
      polygon([-30,-10,23,-6,20,7,-30,0],ink)
      polygon([-28,-8,21,-4,18,4,-28,-2],ice)
      polygon([-32,-18,-26,-22,24,-15,30,-8,30,2,-32,-6],ink)
      polygon([-30,-17,-25,-20,23,-13,28,-7,28,0,-30,-8],'#bc204b')
      polygon([-30,-17,-25,-20,23,-13,27,-6,-30,-13],coral)
      rect(-25,-18,13,2,'#ffc2a5')
      disc(20,-5,4,ink);disc(20,-5,2,steel)
      break
    case 1:
      box(8,-14,23,31,ice,8)
      box(13,-8,12,19,'#79bbbf',4)
      box(-26,-23,45,47,steel,7)
      pill(-24,-21,37,41,5,white)
      pill(-24,-22,41,9,4,ice)
      pill(-20,-20,33,5,2,'#724452')
      // The office fish printed on a mug
      polygon([-18,-2,-10,1,-3,-4,5,-3,10,3,3,9,-5,9,-10,5,-18,8],'#fb7546')
      rect(2,0,3,3);rect(-14,12,21,2,'#46c3ea')
      break
    case 2:
      box(-22,-28,44,57,navy,5)
      rect(-19,-25,38,47,steel)
      box(-17,-22,34,13,'#acf1bd',2)
      for(let i=0;i<3;i++)rect(3+i*4,-18,2,5,'#327572')
      for(let i=0;i<16;i++){
        const a=-17+i%4*9,b=-6+Math.floor(i/4)*7
        rect(a,b,7,6)
        rect(a,b,7,4,i===15?gold:i%4===3?coral:ice)
      }
      break
    case 3:
      box(-24,-27,48,54,'#794381')
      rect(-22,-21,44,43,'#fff6cb')
      rect(-20,-17,44,2,'#c8a6b5')
      box(-24,-18,49,46,'#ab578e')
      rect(-20,-16,3,42,'#713675')
      rect(-9,-9,26,14,white)
      rect(-6,-5,18,2,navy);rect(-6,-1,12,2,steel)
      rect(19,11,10,7,gold)
      break
    case 4:
      for(const side of [-1,0,1]){
        ctx.save()
        ctx.translate(side*8,4)
        ctx.rotate(side*.26)
        box(-5,-33,10,40,[gold,coral,'#64a5ff'][side+1],2)
        rect(-3,-29,6,4,ice)
        ctx.restore()
      }
      box(-20,-6,40,34,teal,5)
      rect(-18,-4,30,28,'#20cbc1')
      rect(-18,-3,36,4,mint)
      rect(-15,4,4,16,'#89f4da')
  }
  ctx.restore()
}

function tentacle(side:number,reach:number,target:number){
  const root=90+side*59
  const tip=root-side*25+(target+side*11-root+side*25)*reach
  const points:{x:number,y:number,r:number}[]=[]
  for(let i=0;i<=40;i++){
    const t=i/40,s=1-t
    const x=root*s*s*s+3*(root+side*15)*s*s*t+3*(tip+side*4)*s*t*t+tip*t*t*t
    const y=165*s*s*s+3*104*s*s*t+3*(69-reach*10)*s*t*t+(109-reach*16)*t*t*t
    points.push({x:Math.round(x),y:Math.round(y),r:Math.round(12-9*t)})
  }
  for(const {x,y,r} of points)disc(x,y,r+2,ink)
  for(const {x,y,r} of points)disc(x,y,r,'#70339c')
  for(const {x,y,r} of points)disc(x-1,y-2,r-1,'#b654cf')
  for(let i=6;i<39;i+=5){
    const {x,y,r}=points[i]
    const a=x-side*Math.round(r*.55),b=y+2,k=r>6?4:2
    disc(a,b,k,'#ff9dce')
    disc(a,b,k-2,'#a33a92')
    rect(x+side*Math.floor(r/2)-2,y-4,3,2,'#e78de8')
  }
}

function drawAccounting(job:Accounting) {
  daylight()
  const f=job.flight
  const reach=f?.good?Math.max(0,(f.progress-.25)/.75):0
  for(const side of [-1,1])tentacle(side,reach,f?.x??90)
  // Partition lip occludes both roots.
  rect(0,147,180,90)
  rect(0,149,180,71,teal)
  rect(0,149,180,4,mint)
  rect(0,157,180,60,'#53b6b5')
  rect(0,158,180,4,'#33959f')
  for(const x of [11,154]){
    rect(x,150,14,65,'#418799')
    rect(x+2,150,9,65,'#83d8cb')
    rect(x+2,150,9,3,white)
  }
  for(const [x,y,c] of [[47,172,'#ffdc71'],[128,165,'#f6a5b0']] as const){
    rect(x+2,y+3,25,26,'#318794')
    rect(x,y,25,25,c)
    polygon([x+17,y+25,x+25,y+17,x+25,y+25],white)
    rect(x+4,y+8,15,2,'#99616f');rect(x+4,y+13,10,2,'#99616f')
    disc(x+11,y,4,navy);disc(x+11,y-1,3,coral);rect(x+10,y-3,2,2,white)
  }
  rect(0,214,180,106)
  rect(0,217,180,103,'#ffa35c')
  rect(0,217,180,4,'#ffce7c')
  for(let i=0;i<18;i++)rect((i*71)%189-12,224+i*23%94,12+(i%4)*6,2,'#e98750')
  // Monitor cropped at the edge of the player's workstation.
  box(-42,168,74,65,navy,5)
  rect(0,172,28,48,'#15244c')
  rect(0,176,24,36,'#406795')
  rect(0,176,24,5,ice)
  for(let i=0;i<4;i++)rect(0,185+i*6,18-i%2*8,2,mint)
  rect(18,225,5,2,'#63ea9c')
  box(-16,231,30,13,steel)
  box(-20,239,46,7,navy)
  if(job.remaining>1){
    const q=-51+70*job.entry
    pill(q-23,287,48,9,4,'#bf624a')
    stationery(job.next,q,273,.72)
  }
  if(!job.remaining)return
  const x=f?.x??(-31+121*job.entry), y=f?.y??(273-17*job.entry)
  const scale=1-.38*reach
  const w=Math.round(33-Math.max(0,256-y)*.14)
  pill(x-w,281,2*w,9,4,'#b44b4377')
  stationery(job.item,x,y,scale)
  if(reach>.65){
    for(const side of [-1,1]){
      const a=x+side*12
      disc(a,y+5,6,ink);disc(a,y+5,4,'#cc62d8')
      disc(a-side,y+4,2,'#ffafd2')
    }
  }
}

const pigments = ['#ff4f59','#388aff','#3bdf85','#ffdf2b']
const glints = ['#ffae96','#92e3ff','#a8ffba','#fff796']

function glyph(id:number,x:number,y:number,r:number,color:string) {
  if(id===0)polygon([x,y-r-1,x+r+1,y+r-1,x-r-1,y+r-1],color)
  if(id===1)disc(x,y,r,color)
  if(id===2)rect(x-r+1,y-r+1,r*2-1,r*2-1,color)
  if(id===3){
    const path:number[]=[]
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, radius=i%2?r*.54:r+1
      path.push(x+.5+Math.sin(a)*radius,y+.5-Math.cos(a)*radius)
    }
    polygon(path,color)
  }
}

function containment(job:VoidTask){
  rect(0,0,180,320,'#71e0d3')
  for(let x=8;x<180;x+=40)rect(x,0,2,200,'#46b6b9')
  rect(0,74,180,160,'#11304c')
  for(const side of [-1,1]){
    const x=90+side*69
    box(x-11,85,22,132,'#37517c')
    rect(x-7,106,5,90,'#83acc6')
    for(const y of [112,128,174,189])box(x-14,y,28,9,steel,2)
    box(x-9,138,18,32,teal)
    for(let i=0;i<4;i++)rect(x-5,142+i*7,10,4,mint)
  }
  // Reinforced containment collar and inward-curving energy bands.
  for(const [radius,color] of [[59,ink],[56,teal],[52,mint],[49,'#405681'],[45,ink],[42,'#34245f']] as const){
    disc(90,155,radius,color)
  }
  for(const side of [-1,1]){
    for(const dy of [-24,24]){
      const x=90+side*46
      disc(x,155+dy,4,ink);disc(x,155+dy,2,ice)
    }
    rect(90+side*52-2,149,5,12,white)
  }
  const size=1-job.index/job.sequence.length
  const radius=Math.round(8+32*size)
  if(size>0){
    disc(90,155,radius,'#58209c')
    for(let arm=0;arm<4;arm++){
      for(let j=0;j<36;j++){
        const t=j/36,a=arm*Math.PI/2+2.8*t
        const r=radius*(1-.71*t),k=1+Math.round(radius*.15*t)
        const x=90+Math.round(Math.cos(a)*r),y=155+Math.round(Math.sin(a)*r)
        rect(x-k,y-k,2*k+1,2*k+1,t<.3?'#8330cf':t<.6?'#c757fa':'#ffabfa')
      }
    }
    const core=Math.round(radius*.43)
    disc(90,155,core+2,'#ffdaff')
    disc(90,155,core,'#100725')
  }
  for(const [x,y] of [[61,136],[113,129],[121,167],[71,185],[80,122]])star(x,y,2)
}

function drawVoid(job:VoidTask){
  containment(job)
  box(3,50,174,61,teal,6)
  rect(9,52,162,3,mint)
  box(7,55,166,52,navy,4)
  const rows=Math.ceil(job.sequence.length/7)
  job.sequence.forEach((id,i)=>{
    const row=Math.floor(i/7),count=Math.min(7,job.sequence.length-row*7)
    const x=90+(i%7-(count-1)/2)*23,y=rows===1?81:69+row*24
    const current=i===job.index
    pill(x-11,y-11,22,22,4,current?white:ink)
    pill(x-9,y-9,18,18,3,current?'#42315e':'#222047')
    if(i<job.index){
      polygon([x-7,y,x-5,y-2,x-2,y+1,x+5,y-6,x+7,y-4,x-2,y+6],mint)
    }else{
      glyph(id,x,y,7,pigments[id])
      if(current)rect(x-7,y+9,14,2,gold)
    }
  })
  // Handheld controller rests over the bottom of the machine.
  box(2,195,176,139,'#25537a',12)
  pill(5,198,170,130,9,'#62ded4')
  pill(8,201,164,115,7,teal)
  for(const x of [8,168])rect(x,215,4,82,'#2c8da0')
  for(let id=0;id<4;id++){
    const x=id%2?129:51,y=id<2?228:284
    const wrong=job.wrong===id
    const lift=wrong?4:0
    pill(x-36,y-25,72,50,7,wrong?coral:ink)
    pill(x-33,y-22+lift,66,44-lift,5,wrong?'#8a214d':navy)
    pill(x-33,y-22+lift,66,37,5,wrong?'#ff8391':ice)
    rect(x-28,y-21+lift,56,3,white)
    rect(x-28,y+14+lift,56,3,steel)
    glyph(id,x,y-3+lift,17,ink)
    glyph(id,x,y-4+lift,14,glints[id])
    glyph(id,x,y-2+lift,13,pigments[id])
    if(wrong){
      for(let j=-8;j<=8;j++){
        rect(x+j-1,y+j-1,4,4,white)
        rect(x-j-1,y+j-1,4,4,white)
      }
    }
  }
}

export function drawHazard(job:Fire|Accounting|VoidTask,_time:number):void {
  if(job.kind==='fire')drawFire(job)
  else if(job.kind==='accounting')drawAccounting(job)
  else drawVoid(job)
}
