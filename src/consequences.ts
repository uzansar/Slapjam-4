import type { jobs } from './progression'
import { daylightStage } from './daylight'

type Kind = typeof jobs[number]
type Crop = [number, number, number, number]
function sheet(name:string) {
  const img = new Image()
  img.src = './art/office/' + name + '.png'
  return img
}
const props = sheet('incidents'), loose = sheet('loose-objects')
export const incidentImages = [props, loose]

// The coordinates below use the original 720 x 1280 painting. The right
// partition starts at (640, 592), the aisle widens below (502, 648).
const sprites: Record<Kind, Crop> = {
  coffee: [23,82,363,303],
  phone: [425,130,395,241],
  folders: [856,60,377,329],
  hamster: [55,533,316,229],
  accounting: [422,447,397,346],
  fire: [875,413,364,398],
  waste: [15,909,389,314],
  signal: [433,846,350,390],
  invasion: [851,916,390,239],
  forms: [892,220,818,560],
  void: [140,82,670,762]
}

function paint(ctx:CanvasRenderingContext2D, kind:Kind, stage:number, tick:number) {
  const night = stage >= 4 && stage <= 6
  const step = [0,1,2,2,1,0,-1,-1][tick%8]
  const dark = '#27154955'
  function sprite(x:number,y:number,width:number) {
    const [sx,sy,w,h] = sprites[kind]
    const sheet = kind==='forms' || kind==='void' ? loose : props
    ctx.drawImage(sheet,sx,sy,w,h,x,y,width,Math.round(width*h/w))
  }
  function ellipse(x:number,y:number,w:number,h:number,color:string) {
    ctx.fillStyle=color
    for(let j=0;j<h;j+=4) {
      const radius=2*Math.round(w/4*Math.sqrt(Math.max(0,1-((j+2)/h*2-1)**2)))
      ctx.fillRect(x-radius,y+j,radius*2,4)
    }
  }
  function mote(x:number,y:number,color:string) {
    ctx.fillStyle=color
    ctx.fillRect(x-2,y-6,4,12)
    ctx.fillRect(x-6,y-2,12,4)
  }
  function page(x:number,y:number,angle:number,scale:number) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.scale(scale,scale)
    ctx.fillStyle='#322650'
    ctx.fillRect(-20,-24,40,48)
    ctx.fillStyle='#fff8db'
    ctx.fillRect(-17,-21,34,42)
    ctx.fillStyle='#85789e'
    for(const j of [-12,-4,4])ctx.fillRect(-11,j,22,3)
    ctx.restore()
  }

  switch(kind) {
    case 'coffee':
      // The cup has rolled away from the cabinet, leaving a trail.
      for (const [x,y,w] of [[517,778,8],[533,788,12],[547,809,8]])
        ellipse(x,y,w,Math.max(4,w*.7),'#713522')
      sprite(514,738,144)
      break
    case 'forms':
      page(549,742,-.42,.67)
      page(648,768,.28,.8)
      ellipse(582,842,158,28,dark)
      sprite(488,760,192)
      break
    case 'phone':
      ellipse(588,812,146,28,dark)
      sprite(498,742,184)
      if(tick%7===0)mote(606,839,'#fff483')
      break
    case 'folders':
      ellipse(590,762,136,38,dark)
      sprite(498,672,178)
      break
    case 'hamster':
      // Paws hang a few pixels over the near divider. Crop the lower part
      // during the duck so it disappears behind the panel.
      ctx.save()
      ctx.beginPath()
      ctx.rect(624,508,66,90)
      ctx.clip()
      sprite(628,552+[0,0,0,4,12,20,12,4,0,0,0,0][tick%12],68)
      ctx.restore()
      break
    case 'signal':
      // Television is wedged against the row of partitions.
      ellipse(610,724,98,16,dark)
      sprite(548,610,130)
      if(tick%5<2)mote(568,656,'#ffef6d')
      break
    case 'fire':
      ellipse(582,738,184,44,'#ff80304a')
      ellipse(582,742,144,28,'#ffec794d')
      ellipse(580,748,112,16,dark)
      for(let i=0;i<4;i++){
        const rise=(tick*6+i*18)%72
        const size=22+rise/2
        ellipse(596+Math.round(rise/4)+i%2*12,576-rise,size,size*.78,'#44365358')
      }
      sprite(484,542,202)
      for(let i=0;i<5;i++){
        const rise=(tick*8+i*16)%80
        ctx.fillStyle=i%2?'#ff9a34':'#ffe672'
        ctx.fillRect(550+i*26+step*3,594-rise,4,8)
      }
      break
    case 'accounting':
      // Hide the bases behind the three actual cubicle edges.
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(550,420)
      ctx.lineTo(720,420)
      ctx.lineTo(720,574)
      ctx.lineTo(690,574)
      ctx.lineTo(690,592)
      ctx.lineTo(640,592)
      ctx.lineTo(640,570)
      ctx.lineTo(550,570)
      ctx.closePath()
      ctx.clip()
      sprite(552+step*2,454-step*2,172)
      ctx.restore()
      break
    case 'void':
      // Gravity has let go of the furniture. Keep its shadow on the floor.
      ellipse(586,798,112,22,'#23154a45')
      sprite(504,520-step*6,154)
      page(494,500-step*4,-.61+step*.06,.72)
      page(676,566-step*6,.55+step*.1,.85)
      page(559,726-step*7,.28-step*.09,.8)
      break
    case 'waste':
      ellipse(584,744,174,54,'#adff4840')
      sprite(500,660,166)
      for(let i=0;i<3;i++){
        const rise=(tick*4+i*12)%36
        ellipse(614+16*i,782-rise,8,8,'#bdff3c')
      }
      break
    case 'invasion':
      // Outside the glass, in the second pane from the right.
      for(let j=0;j<60;j+=4){
        ctx.fillStyle='#adff984a'
        ctx.fillRect(546-j/2,490+j,34+j,4)
      }
      sprite(500,422+step*2,122)
      break
  }

  if (night && kind!=='invasion') {
    ctx.save()
    ctx.globalCompositeOperation='source-atop'
    ctx.fillStyle=kind==='fire'||kind==='waste'?'#44459a14':'#1f297035'
    ctx.fillRect(0,0,720,1280)
    ctx.restore()
  }
}

export function officeDamage(request:HTMLElement) {
  const layer=document.createElement('canvas')
  layer.width=360
  layer.height=640
  layer.id='office-damage'
  layer.setAttribute('aria-hidden','true')
  // First child, no z-index. Coworkers and speech always paint in front.
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  request.prepend(layer)
  const ctx=layer.getContext('2d')!
  ctx.scale(.5,.5)
  ctx.imageSmoothingQuality='high'
  let latest:Kind|undefined
  let previous=-1
  function reset(){
    latest=undefined
    previous=-1
    ctx.clearRect(0,0,720,1280)
  }
  return {
    warning(kind:Kind) {
      reset()
      latest=kind
    },
    show(score:number,elapsed:number) {
      if(!latest)return
      const stage=daylightStage(score)
      const still=latest==='coffee'||latest==='folders'||latest==='forms'
      const tick=still?0:Math.floor(elapsed/140)
      const key=stage+8*tick
      if(previous===key)return
      previous=key
      ctx.clearRect(0,0,720,1280)
      paint(ctx,latest,stage,tick)
    },
    reset
  }
}
