import { gold, ink, pill, rect, star, white } from './pixels'
import type { Waste } from './waste'

const steel = '#7586b8', navy = '#383769', ice = '#c8d8fc'
const teal = '#256287', aqua = '#52d4cf', mint = '#afffdf'
const paint = ['#83f449', '#d093ff', '#ffb632', '#70ecff']
const shade = ['#329956', '#884dce', '#e46728', '#298bc9']
const shine = ['#e4ffab', '#ffd2ff', '#fff28d', '#d9feff']

function frame(x:number,y:number,w:number,h:number,c:string,r=4) {
  pill(x,y,w,h,r,ink)
  pill(x+2,y+2,w-4,h-4,r-2,c)
}

function bolt(x:number,y:number) {
  rect(x-2,y-2,5,5,navy)
  rect(x-2,y-2,4,4,ice)
  rect(x-1,y,3,1,steel)
}

// The same silhouette is printed on each incoming load, its hatch and its control.
const marks = [
  ['..#####..', '...###...', '....#....', '.........', '##..#..##', '###...###', '.###.###.', '..#...#..', '.........'],
  ['..#####..','.#######.','#########','##..#..##','##..#..##','#########','#########','###.#.###','.#.....#.'],
  ['....###..','...###...','..###....','.#######.','.######..','....##...','...##....','..##.....','..#......'],
  ['....#....','.#..#..#.','..#.#.#..','...###...','#########','...###...','..#.#.#..','.#..#..#.','....#....']
]
function mark(x:number,y:number,id:number) {
  marks[id].forEach((line,j)=>{
    for(let i=0;i<9;i++) if(line[i]==='#') rect(x+i-4,y+j-4,1,1)
  })
}

function load(x:number,y:number,id:number) {
  const light=shine[id], dark=shade[id], c=paint[id]
  if(id===1) {
    // Haunted jelly with a wispy tail and bright eyes.
    pill(x-12,y-14,24,25,11,ink)
    rect(x-12,y-3,24,13)
    for (let dx=-8;dx<=8;dx+=8) {
      pill(x+dx-4,y+5,8,9,4,ink)
      rect(x+dx-2,y+5,4,7,dark)
    }
    pill(x-10,y-12,20,21,9,c)
    rect(x-10,y-1,20,9,c)
    rect(x+7,y-6,3,14,dark)
    rect(x-6,y-9,6,2,light)
    rect(x-8,y-7,3,3,light)
    for(const dx of [-5,2]) {
      rect(x+dx-1,y-4,5,7,white)
      rect(x+dx,y-3,3,5)
    }
    rect(x-2,y+4,4,3)
    return
  }
  if(id===2) {
    for(const dx of [-8,3]) frame(x+dx,y-14,6,7,ice,2)
  }
  frame(x-11,y-11,22,24,dark,id===3?7:3)
  pill(x-9,y-9,16,19,3,c)
  rect(x-8,y-6,2,13,light)
  if(id===0) {
    for(const dy of [-14,7]) {
      frame(x-13,y+dy,26,7,dark,3)
      rect(x-10,y+dy+2,19,2,c)
      rect(x-9,y+dy+2,6,2,light)
    }
  } else if(id===3) {
    star(x-8,y-9,3)
    rect(x+5,y+6,2,2,white)
  }
  mark(x,y,id)
}

function wall(job: Waste) {
  rect(0,0,180,320,'#7ce3d4')
  for(let x=9;x<180;x+=41){
    rect(x,0,2,60,'#46b5b8')
    rect(x+2,0,1,60,mint)
  }
  rect(0,49,180,166)
  rect(0,51,180,162,teal)
  rect(0,51,180,3,aqua)
  for(let x=7;x<180;x+=20)rect(x,54,2,150,'#22557e')
  for(let y=65;y<205;y+=29)rect(0,y,180,2,'#22557e')
  // The hatches mount to one common riser, even on the two-way machine.
  frame(148,50,27,165,steel)
  rect(151,53,4,145,ice)
  rect(165,53,6,145,navy)
  for(let y=71;y<194;y+=19) {
    rect(149,y,25,3,navy)
    rect(149,y+3,25,2,ice)
  }
  // Steel feed cabinet, inspection slats and progress lamps.
  frame(-6,58,79,45,steel)
  rect(0,61,69,4,ice)
  frame(4,66,63,17,navy)
  for(let i=0;i<job.total;i++) {
    const w = Math.floor(56/job.total)
    const x = 36-Math.floor(w*job.total/2)+i*w
    rect(x,70,w-2,9,i<job.cleared ? '#7bff7f' : ink)
    rect(x,70,w-2,2,i<job.cleared ? white : steel)
  }
  for(let x=8;x<64;x+=6) rect(x,88,3,8,navy)
  for(const x of [5,48]) {
    rect(x,155,14,53)
    rect(x+2,155,10,53,steel)
    rect(x+4,155,3,53,ice)
    frame(x-3,180,20,9,teal,2)
  }
  frame(18,156,25,52,navy)
  for(let y=160;y<203;y+=7)rect(21,y,19,3,steel)
  // Yellow hazard tape on the loading throat.
  rect(0,99,67,8)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)rect(3+13*i+j,101+j,7,1,gold)
}

function branchY(job:Waste,i:number) {
  return Math.round(72 + i * 113 / (job.routes - 1))
}

function chutes(job: Waste, time: number) {
  // Draw the active rail last so it remains continuous across the fork.
  for(let n=0;n<job.routes;n++) {
    const id=(1+job.selected+n)%job.routes, active=id===job.selected
    const end=branchY(job,id)
    for(const pad of [10,8,5]) {
      const c=pad===10?ink:pad===8?(active?white:steel):(active?paint[id]:navy)
      for(let dx=0;dx<67;dx++) {
        const y=Math.round(128+(end-128)*Math.min(1,dx/54))
        rect(76+dx,y-pad,1,pad*2,c)
      }
    }
    if(active) {
      for(let x=14+Math.floor(time/32)%18;x<58;x+=18){
        const y=Math.round(128+(end-128)*Math.min(1,x/54))
        rect(75+x,y-1,3,3,white)
      }
    }
    frame(136,end-16,50,32,active?white:navy,6)
    frame(140,end-12,42,24,shade[id])
    rect(142,end-9,10,18)
    rect(154,end-10,26,18,paint[id])
    rect(154,end-10,26,2,shine[id])
    mark(166,end,id)
  }
}

function belt(job:Waste, time:number) {
  frame(-8,140,95,21,navy)
  rect(0,142,83,3,ice)
  for(let x=-12;x<76;x+=12) {
    const center=x+Math.floor(time*34/job.interval)%12
    pill(center-4,146,9,10,4,ink)
    pill(center-3,147,7,7,3,steel)
    rect(center-2,148,4,2,ice)
  }
  frame(60,112,32,33,paint[job.selected],10)
  pill(64,116,24,25,8,navy)
  const gap=Math.min(34,job.interval/30)
  job.queue.slice(0,4).forEach((id,i)=>{
    const x=Math.round(76-gap*(job.untilFork/job.interval+i))
    if(x>=-14)load(x,126,id)
  })
  const last=job.last
  if(last && last.age<520) {
    const t=Math.min(1,last.age/360)
    const end=branchY(job,last.route)
    if(t<1)load(Math.round(76+68*t),Math.round(128+Math.min(1,t*1.25)*(end-128)),last.item)
    else if(last.item===last.route)star(143,end,6)
    else {
      for(let i=-6;i<=6;i++) {
        rect(141+i,end+i-1,4,4,'#ff4859')
        rect(141+i,end-i-1,4,4,'#ff4859')
      }
    }
  }
}

function lever(job: Waste) {
  frame(1,205,178,119,teal,7)
  rect(6,208,168,3,mint)
  frame(12,212,156,102,'#438aac',6)
  frame(81,216,18,95,navy)
  rect(87,220,6,85)
  for(const x of [7,172])for(const y of [218,307])bolt(x,y)
  for(let i=0;i<job.routes-1;i++) {
    const middle=(job.stopY(i)+job.stopY(i+1))>>1
    for(const x of [68,101]) {
      rect(x,middle,11,2,teal)
      rect(x,middle+2,11,1,aqua)
    }
    if(job.routes===2) {
      for(const x of [21,123]) {
        bolt(x+18,middle)
        for(const gap of [-15,12]) {
          rect(x,middle+gap,36,4,teal)
          rect(x,middle+gap+4,36,1,aqua)
        }
      }
    }
  }
  for(let i=0;i<job.routes;i++){
    const y=job.stopY(i)
    const active=i===job.selected
    for(const x of [18,120]){
      frame(x,y-11,42,22,active?white:navy)
      pill(x+3,y-8,36,16,3,shade[i])
      rect(x+5,y-8,32,13,paint[i])
      rect(x+5,y-8,32,2,shine[i])
      mark(x+21,y,i)
    }
    for(const x of [60,99]) {
      rect(x,y-3,21,6)
      rect(x,y-1,21,2,active?white:steel)
    }
  }
  const y=job.stopY(job.selected)
  frame(69,y-10,42,25,navy,7)
  const h=y+(job.held?2:0)
  frame(65,h-11,50,22,'#eb7415',6)
  pill(67,h-9,46,13,4,gold)
  rect(70,h-9,39,3,'#fff59b')
  for(const x of [80,89,98]) {
    rect(x,h-4,3,9,'#ad4a26')
    rect(x+3,h-4,2,8,'#fff59b')
  }
}

export function drawWaste(job: Waste,time: number) {
  wall(job)
  chutes(job,time)
  belt(job,time)
  lever(job)
}
