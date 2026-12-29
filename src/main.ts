import '@fontsource/press-start-2p/latin.css'
import './office.css'

const office = document.querySelector<HTMLElement>('#office')!

if (new URLSearchParams(location.search).get('prototype') === 'coffee') {
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 1280
  canvas.setAttribute('aria-label', 'Hold to pour coffee. Release in the striped zone.')
  office.replaceWith(canvas)
  void import('./prototype')
} else {
  const menu = document.querySelector<HTMLElement>('#menu')!
  const request = document.querySelector<HTMLElement>('#request')!
  const speech = document.querySelector<HTMLElement>('#speech')!

  // Preload the manager so changing the scene doesn't start another request.
  document.querySelector<HTMLImageElement>('#room')!.src = './art/office.png'
  document.querySelector<HTMLImageElement>('#title')!.src = './art/title.png'
  document.querySelector<HTMLImageElement>('#manager')!.src = './art/manager.png'

  document.querySelector('#clock-in')!.addEventListener('click', () => {
    menu.hidden = true
    request.hidden = false
    speech.focus({preventScroll: true})
  }, {once: true})
}
