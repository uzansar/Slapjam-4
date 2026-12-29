import { ctx, ink, white, gold, rect, pill, text } from './pixels'
import type { Phone } from './phone'

export const board = { x: 15, y: 107, width: 150 }

export function drawPhone(phone: Phone, time: number) {
  const n = phone.size, step = board.width / n
  // The open mint switchboard sits under a red handset.
  pill(5, 69, 170, 232, 12, ink)
  pill(8, 72, 164, 224, 10, '#087081')
  pill(8, 71, 164, 219, 10, '#31d6c9')
  pill(11, 73, 158, 204, 9, '#91f9db')
  pill(20, 75, 140, 19, 8, '#16818d')
  pill(26, 52, 128, 25, 11, ink)
  pill(29, 55, 122, 19, 9, '#bb2752')
  pill(32, 55, 116, 13, 7, '#ff515e')
  rect(45, 57, 90, 3, '#ffac89')
  for (const x of [20, 123]) {
    pill(x, 58, 37, 36, 10, ink)
    pill(x+3, 60, 31, 31, 8, '#b41c50')
    pill(x+3, 60, 31, 23, 7, '#ff5960')
    rect(x+8, 62, 16, 3, '#ffb698')
    for (let i=0;i<3;i++) rect(x+10+i*7, 73, 4, 6, '#8e234a')
  }
  pill(11, 103, 158, 158, 4, ink)
  for (let i=0;i<n*n;i++) {
    const x=board.x+(i%n)*step, y=board.y+Math.floor(i/n)*step
    const mask=phone.tiles[i], on=phone.lit.has(i)
    if (!mask) {
      rect(x+1,y+1,step-2,step-2,'#25415d')
      pill(x+step/2-4,y+step/2-4,8,8,3,'#58768b')
      rect(x+step/2-3,y+step/2-1,6,2)
      continue
    }
    pill(x+1,y+1,step-2,step-2,3,'#285884')
    pill(x+1,y+1,step-2,step-5,3,on?'#167873':'#447bac')
    rect(x+4,y+2,step-8,1,'#75bad1')
    const color=on?gold:'#c8e7ff'
    ctx.save()
    ctx.translate(x+step/2,y+step/2)
    for(let d=0; d<4; d++) {
      if(mask & (1<<d)) {
        rect(-6,-step/2,12,step/2+2)
        rect(-4,-step/2,8,step/2+2,color)
        rect(-2,-step/2,2,step/2,white)
      }
      ctx.rotate(Math.PI/2)
    }
    pill(-7,-7,14,14,5,ink)
    pill(-5,-5,10,10,4,color)
    rect(-2,-2,4,4,on?white:'#7693bd')
    ctx.restore()
  }
  for(const [x,y,lit] of [[0,107+step/2,1],[165,257-step/2,Number(phone.connected)]]) {
    rect(x,y-7,15,14)
    rect(x,y-4,15,8,lit?gold:'#a4b9d8')
    rect(x+4,y-9,6,18,ink)
    rect(x+5,y-6,4,12,lit?'#78ff74':'#fa4261')
  }
  pill(23,265,134,21,4,ink)
  rect(28,271,6,8,phone.connected?'#67ff90':Math.sin(time/190)>0?gold:'#be7627')
  text(phone.connected?'CONNECTED':'TAP TO TURN',96,276,9,white)
}
