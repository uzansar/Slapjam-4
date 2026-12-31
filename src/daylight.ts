// Each completed block changes the scenery on the next office visit.
export const daylightStage = (score: number) => Math.floor(score / 4) % 8

const width = 720, height = 984
const scenes = ['sunset', 'midnight'].map(name => {
  const image = new Image()
  image.src = './art/office/' + name + '.png'
  return image
})

export function officeLight(room: HTMLImageElement) {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  layer.setAttribute('aria-hidden', 'true')
  layer.id = 'daylight'
  layer.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:76.875%;pointer-events:none'
  room.after(layer)
  const ctx = layer.getContext('2d', {willReadFrequently:true})!
  let stage = 0
  layer.hidden = true

  function pixels(image: HTMLImageElement) {
    ctx.drawImage(image, 0, 0, width, 1280)
    return ctx.getImageData(0,0,width,height)
  }

  function render() {
    const night = stage >= 4 && stage <= 6
    const image = scenes[Number(night)]
    if (!stage || !room.naturalWidth || !image.naturalWidth) return
    const pose = pixels(room).data
    const frame = pixels(image)
    const out = frame.data
    for (let y=0;y<height;y++) {
      // From the neck down, keep the full span between the ink outlines.
      const outline = (x:number) => {
        const i = (y*width+x)*4
        return pose[i]<82 && pose[i+1]<72 && pose[i+2]<125
      }
      let left = y<705 ? 161 : 79, right = y<705 ? 423 : 497
      if (y>=625) {
        while (left<258 && !outline(left)) left++
        while (right>305 && !outline(right)) right--
      }
      for (let x=0;x<width;x++) {
        const i = (y*width+x)*4
        const r=pose[i], g=pose[i+1], b=pose[i+2]
        // Cut out the moving silhouette, props on the desk and chair.
        const head = y>=445 && y<711 && x>=125 && x<450
        const hair = r>g+10 || (g<70 && b<110)
        const body = y>=625 && x>=left && x<=right
        const prop = y>=954 && ((x<102 && (g<119 || r>g)) ||
          (x>=584 && x<690 && (g<140 || r>g-36)))
        if ((head && hair) || body || prop) {
          out[i+3]=0
          continue
        }
        const sky = y>=390 && y<568 && x>=176
        // Where a turned head reveals more scenery than the study, shade
        // the actual background instead of showing the study's hair.
        if (head && y>=460 && (out[i]>out[i+1]+10 && out[i+1]<115 || out[i+1]<40 && out[i+2]<70)) {
          if (sky && b>170 && g>148 && r<156) {
            const t = Math.min(1,(y-460)/92)
            out[i]=night ? 28+14*t : 255
            out[i+1]=night ? 36+13*t : 143+48*t
            out[i+2]=night ? 112+18*t : 121
          } else {
            out[i]=r*(night ? .52 : 1)
            out[i+1]=g*(night ? .46 : 1)
            out[i+2]=b*(night ? .72 : 1)
          }
        }
        switch(stage) {
          case 1: // Noon
            out[i]=r+(sky?-30:12)
            out[i+1]=g+(sky?-16:5)
            out[i+2]=b+14
            break
          case 2: // Late afternoon
            out[i]=r*.78+out[i]*.22+16
            out[i+1]=g*.78+out[i+1]*.22+4
            out[i+2]=b*.78+out[i+2]*.22-12
            break
          case 4: // Twilight
            out[i]=out[i]*.85+r*.15+(sky?60:20)
            out[i+1]=out[i+1]*.86+g*.14
            out[i+2]=out[i+2]*.8+b*.2+18
            break
          case 6: // Deep night. Only a few neighbours are still working.
            if (sky && y>451 && out[i]>155 && out[i+1]>130 && (x+y<930 || x>641)) {
              out[i]=38; out[i+1]=46; out[i+2]=97
            }
            out[i]*=.72
            out[i+1]*=.78
            out[i+2]*=.9
            break
          case 7: // Dawn
            out[i]=out[i]*.65+102
            out[i+1]=out[i+1]*.73+38
            out[i+2]=out[i+2]*.64+91
        }
      }
    }
    ctx.putImageData(frame,0,0)
    layer.hidden=false
  }
  room.addEventListener('load',render)
  for (const scene of scenes) scene.addEventListener('load',render)
  return (score:number) => {
    stage=daylightStage(score)
    layer.hidden=!stage
    if (stage && room.complete) render()
  }
}
