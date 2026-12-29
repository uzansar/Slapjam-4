import type { Run } from './game'

export const canvas = document.querySelector('canvas')!
const c = canvas.getContext('2d')!
const ink='#241642', white='#fffef1', gold='#ffdf30', pink='#ff5164', mint='#76edda'
const r=(x:number,y:number,w:number,h:number,color=ink)=>{
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
function box(x:number,y:number,w:number,h:number,col:string,b=2) {
  r(x+b,y,w-2*b,h)
  r(x,y+b,w,h-2*b)
  r(x+b,y+b,w-2*b,h-4*b,col)
}
function label(s:string,x:number,y:number,size:number,color=ink,edge=0) {
  c.font=size+'px "Press Start 2P"'
  c.textAlign='center'
  c.textBaseline='middle'
  if(edge) {
    c.strokeStyle=ink
    c.lineWidth=edge
    c.lineJoin='round'
    c.strokeText(s,x,y+1)
    c.strokeText(s,x,y)
  }
  c.fillStyle=color
  c.fillText(s,x,y)
}
function shine(x:number,y:number,k:number) {
  r(x-1,y-k,2,k*2,white)
  r(x-k,y-1,k*2,2,white)
  r(x-2,y-2,4,4,white)
}
function room(){
  r(0,0,180,320,mint)
  r(0,28,180,104,'#258794')
  r(0,32,180,94,'#56dafa')
  for(let x=-20;x<180;x+=50){
    r(x,61,40,5,white)
    r(x+8,56,19,6,white)
    r(x+12,52,10,4,white)
    const y=76+Math.abs(x%30)
    r(x,y,36,126-y,'#528edc')
    for(let i=0;i<4;i++)for(let j=y+5;j<120;j+=11)r(x+4+i*8,j,4,6,'#9bdeff')
    r(x+38,32,5,95,'#237693')
  }
  r(0,132,180,4,'#b3ffee')
  for(let i=0;i<4;i++)r(0,195+i*35,180,2,'#55c8c2')
  for(let x=4;x<180;x+=58) {
    r(x,0,2,13,'#368692')
    box(x-20,10,48,8,white,1)
  }
}
function hud(g:Run){
  box(4,5,58,19,'#423464')
  label('JOBS '+g.jobs,33,15,6,white)
  box(118,5,58,19,'#423464')
  label('HR',130,15,6,white)
  for(let i=0;i<3;i++) {
    box(139+i*11,10,9,9,i<g.strikes?pink:'#796d96',1)
    if(i<g.strikes)label('X',144+i*11,15,5,white)
  }
}
function machine(g:Run){
  const cup=g.coffee, t=g.elapsed
  r(0,0,180,320,'#41d6ce')
  for(let i=0;i<180;i+=36){
    r(i,0,2,320,'#27b4b9')
    r(i+2,0,2,320,'#80f3e1')
  }
  for(let i=0;i<320;i+=36)r(0,i,180,2,'#27b4b9')
  box(7,76,166,226,'#0096aa',3)
  r(12,92,156,184,'#00ceca')
  box(21,99,138,140,'#125585')
  r(23,103,134,26,'#0d3964')
  r(26,129,5,96,'#1c7194')
  box(4,55,172,54,'#008497',3)
  r(7,61,166,39,'#00c5c3')
  r(10,58,160,7,'#5ff5df')
  r(16,59,106,2,white)
  for(let i=0;i<3;i++){
    box(18,68+10*i,15,8,[cup.pouring?pink:'#9ef75b',gold,'#94fb66'][i],1)
    r(20,69+10*i,8,2,white)
  }
  box(132,69,29,28,'#6873a0')
  r(136,71,21,5,white)
  for(let i=0;i<6;i++)r(135+i*3,89-i*3,7,4,'#c3ccef')
  box(64,66,52,31,'#fff2cc')
  for(let i=-3;i<=3;i++)r(89+i*7,70+i*i,2,4)
  c.save()
  c.translate(90,90)
  c.rotate(-1+cup.level*2)
  r(-1,-18,3,19,pink)
  c.restore()
  box(86,86,8,8,pink,1)
  box(61,106,58,14,'#8791be')
  box(78,118,24,10,'#8791be')
  r(66,108,8,10,white)
  r(81,120,6,6,white)
  r(92,108,17,10,'#ccd6ed')
  box(3,221,174,83,'#008699',3)
  r(6,228,168,69,'#00babb')
  box(5,222,170,19,'#c6dafa')
  for(let i=0;i<15;i++)for(let j=0;j<4;j++)r(15+i*11-j,227+j*2,6,2,'#454574')
  r(9,239,162,2,white)
  // Glass, handle and liquid
  box(125,159,31,51,white)
  box(129,168,18,32,'#125585')
  box(45,141,90,91,white)
  r(52,230,76,2,'#a3acd6')
  r(50,146,80,80,'#528cc3')
  r(57,146,11,80,'#81b9e4')
  const top=226-Math.round(80*cup.level)
  if(cup.pouring) {
    r(86,128,8,top-128,'#833716')
    r(87,128,2,top-128,'#de792d')
    for(let i=0;i<5;i++)r(74+i*8,top-4-Math.round(5*Math.sin(t/50+i)),2,3,'#ffc571')
  }
  if(top<226){
    r(50,top,80,226-top,'#632617')
    r(50,top,80,Math.min(10,226-top),'#ac4c1d')
    r(50,top,80,Math.min(4,226-top),'#ffbf64')
    for(let i=0;i<8;i++)r(52+i*10,top-i%3,6,2,'#ffe5a0')
  }
  r(48,144,84,2,white)
  r(54,149,3,13,white)
  r(54,199,3,18,white)
  r(124,148,2,71,'#ffffff77')
  const a=226-Math.round(cup.high*80), b=226-Math.round(cup.low*80)
  const target=cup.ready&&!cup.draining?'#79ff78':gold
  for(let i=0;i<b-a;i++){
    for(let j=0;j<7;j++)r(50+j*12+(b-a-i)%12,a+i,4,1,'#ffffff45')
  }
  for(const y of [a,b]) {
    r(44,y-1,92,3,ink)
    r(44,y,92,1,target)
  }
  for(let i=0;i<6;i++)r(35+i*2,a+4+i,2,13-2*i,target)
  if(cup.draining)label('OVERFLOW!',90,193,9,white,3)
  const down=cup.pouring
  const y=down?255:250
  box(29,y,122,295-y,'#a42450',3)
  box(29,y,122,39,down?'#e63554':pink,3)
  r(33,y+6,3,23,'#ff8782')
  r(36,y+3,108,3,'#ffbca7')
  label(cup.draining?'WAIT':down?(cup.ready?'RELEASE!':cup.level>cup.high?'TOO FAR':'HOLD...'):'HOLD',90,y+21,down?11:14,white,3)
  for(const x of [19,161]){
    shine(x,269,5+Math.round(2*Math.sin(t/125)))
    shine(x+4,282,3)
  }
  hud(g)
  box(84,1,12,9,gold)
  box(65,7,12,10,gold)
  box(103,7,12,10,gold)
  box(68,7,44,44,gold,3)
  r(74,13,32,32,white)
  label(String(Math.ceil((10000-t)/1000)),90,31,14,t>=7000?pink:ink)
  r(16,39,48,6)
  r(18,41,Math.ceil(44*(1-t/10000)),2,gold)
  r(116,39,48,6)
  r(162-Math.ceil(44*(1-t/10000)),41,Math.ceil(44*(1-t/10000)),2,gold)
}

const skin='#ffcca0'
function intern(smile:boolean) {
  box(-19,0,39,39,'#eeeaff')
  box(-26,6,11,26,white)
  box(17,4,13,24,white)
  box(20,23,12,11,skin)
  r(-4,4,7,25,pink)
  r(-6,22,10,7,pink)
  box(5,15,11,13,white,1)
  r(7,18,6,5,'#7896dd')
  box(-20,-34,43,40,skin)
  box(-25,-16,9,12,skin)
  const hair='#553047'
  for(const [x,y,w,h] of [[-25,-37,17,24],[-31,-33,14,9],[-19,-43,22,20],[-9,-49,11,15],[-4,-40,25,12],[13,-36,15,15],[8,-34,9,14],[-16,-32,17,13]])box(x,y,w,h,hair)
  r(-16,-39,12,3,'#915059')
  r(-20,-32,7,3,'#915059')
  for(const x of [-7,10]){
    r(x,-17,9,10,white)
    r(x+4,-17,4,9)
    r(x-3,-6,6,2,'#ff957c')
  }
  if(smile){
    r(1,-6,2,2)
    r(10,-6,2,2)
    r(3,-4,7,2)
  } else box(3,-6,9,7,pink,1)
}
function desk(g:Run) {
  room()
  // Fish poster
  box(112,33,58,68,white)
  r(117,38,48,58,gold)
  for(let j=0;j<6;j++)r(117+j*8,79-j%2*3,8,10,'#2397cf')
  box(127,55,29,15,'#fa6941')
  box(144,49,15,14,'#fa6941')
  r(151,53,3,3)
  r(130,63,16,4,'#ffbb73')
  r(133,52,7,4,pink)
  r(154,43,3,3,white)
  r(149,46,2,2,white)
  r(125,61,6,11,pink)
  label('SWIM!',141,90,5)
  // Chair
  box(61,165,48,51,'#3156b3')
  r(65,169,37,7,'#668eff')
  box(54,216,63,16,'#577cff')
  r(81,231,8,20)
  r(62,249,48,5)
  for(const x of [59,80,103])box(x,251,10,11,'#52547a')
  const sit=Math.min(1,g.elapsed/450)
  c.save()
  c.translate(41+Math.round(sit*14),155+Math.round(sit*16))
  for(const x of [-14,4]){
    box(x,35,15,48,'#383770')
    box(x,78,22,10,'#683b4e')
  }
  intern(false)
  c.restore()
  // Coworker and paperwork
  c.save()
  c.translate(Math.max(0,66-Math.floor(g.elapsed/5)),0)
  box(158,176,15,58,'#4c3655')
  box(152,230,22,10,'#533151')
  box(136,177,19,68,'#362743')
  box(129,240,27,10,'#533151')
  box(133,136,31,59,'#76507b')
  box(146,93,23,25,'#532f52')
  box(122,105,43,39,'#432644')
  box(119,115,34,27,skin)
  r(122,122,26,3)
  r(127,125,3,4)
  r(140,125,3,4)
  r(127,135,7,2)
  box(97,175,55,12,skin)
  for(let i=0;i<14;i++){
    const x=81+(i*7)%6,y=170-i*6
    box(x,y,38,8,white,1)
    r(x+2,y+4,26,2,'#c8aed3')
    if(i%4===0)box(x+6,y+2,10,8,i===8?pink:gold,1)
  }
  c.restore()
  r(0,277,180,43,'#ec9559')
  r(0,279,180,4,'#ffcc80')
  box(3,261,99,52,'#964566')
  r(12,272,88,34,white)
  label('EMPLOYEE',55,282,8)
  label('HANDBOOK',55,296,8)
  box(154,282,16,19,white)
  box(123,270,35,39,white)
  r(128,274,25,5,'#793b25')
  if(g.elapsed>270)label('INTERN!',81,81,12,gold,4)
  hud(g)
}
function letter(g:Run){
  room()
  box(7,24,166,273,white)
  label('COMPANY CO.',90,48,11)
  label('HUMAN RESOURCES',90,65,6)
  r(18,76,144,2)
  label('TERMINATED',90,94,12,'#d63354')
  ;['Your employment has been','terminated effective','immediately.','','Unauthorized distribution','of decaffeinated','beverages.'].forEach((s,i)=>label(s,90,114+i*12,5.5))
  label('JOBS COMPLETED  '+g.jobs,90,208,7)
  label('TIME EMPLOYED  '+Math.floor((g.last-g.start)/1000)+'s',90,224,7)
  box(13,242,154,42,pink)
  label('REAPPLY FOR',90,256,9,white,2)
  label('INTERNSHIP',90,272,9,white,2)
}
export function draw(g:Run){
  c.setTransform(4,0,0,4,0,0)
  canvas.dataset.phase=g.phase
  if(g.phase==='end') return letter(g)
  if(g.phase==='desk') return desk(g)
  if(g.phase==='play') return machine(g)
  room()
  hud(g)
  if(g.phase==='command'){
    label('FILL THE',90,136,18,gold,5)
    label('CUP!',90,178,29,gold,6)
    shine(17,177,6)
    shine(162,177,6)
  } else if(g.won){
    c.translate(87,165)
    c.scale(2,2)
    intern(true)
    label('+1 JOB!',2,51,10,gold,3)
  } else {
    label('HR '+g.strikes+'/3',90,125,17,pink,5)
    label(g.strikes===1?'VERBAL':'FINAL WRITTEN',90,161,11,white,4)
    label('WARNING!',90,182,14,gold,4)
  }
}
