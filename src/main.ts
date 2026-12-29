import '@fontsource/press-start-2p/latin.css'
import { Run } from './game'
import { draw, canvas } from './paint'

const font = document.fonts.load('32px "Press Start 2P"')
let run = new Run(performance.now())
let pointer: number | undefined
function frame() {
  run.tick(performance.now())
  draw(run)
  requestAnimationFrame(frame)
}
canvas.oncontextmenu = e => e.preventDefault()
canvas.onpointerdown = e => {
  if (pointer !== undefined || e.button !== 0) return
  const rect = canvas.getBoundingClientRect()
  const x = (e.clientX - rect.left)*180/rect.width
  const y = (e.clientY - rect.top)*320/rect.height
  const now = performance.now()
  if (run.phase === 'end' && x>=10 && x<=170 && y>=241 && y<=286) {
    run = new Run(now)
  } else if (run.phase === 'play' && x>=19 && x<=161 && y>=247 && y<=310) {
    run.tick(now)
    if (run.phase !== 'play' || run.coffee.draining) return
    canvas.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    run.coffee.pouring = true
  }
}
function release(e?: PointerEvent) {
  if (pointer === undefined || (e && pointer !== e.pointerId)) return
  pointer = undefined
  run.release(performance.now(),e?.type !== 'pointerup')
}
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release
window.onblur = () => release()
font.then(() => {
  run = new Run(performance.now())
  frame()
})
