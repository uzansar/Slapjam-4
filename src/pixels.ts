// One logical pixel is 4×4 canvas pixels, matching the 180×320 scene grid.
export const ctx = document.querySelector('canvas')!.getContext('2d')!
ctx.scale(4, 4)
ctx.imageSmoothingEnabled = false
export const ink = '#200e41'
export const white = '#fffef5'
export const gold = '#ffe624'

export function rect(x: number, y: number, w: number, h: number, color = ink) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

// Stepped, rounded silhouette. Filling scanlines keeps the edges on the pixel grid.
export function pill(x: number, y: number, w: number, h: number, radius: number, color: string) {
  for (let i = 0; i < h; i++) {
    const dy = Math.max(0, radius - Math.min(i, h - i - 1) - 0.5)
    const inset = Math.round(radius - Math.sqrt(radius * radius - dy * dy))
    rect(x + inset, y + i, w - 2 * inset, 1, color)
  }
}

export function text(value: string, x: number, y: number, size: number, color = ink) {
  ctx.font = size + 'px "Press Start 2P"'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

export function star(x: number, y: number, size: number) {
  rect(x - size, y - 1, size * 2, 2, white)
  rect(x - 1, y - size, 2, size * 2, white)
  if (size >= 4) rect(x - 2, y - 2, 4, 4, white)
}

// White keyline, indigo extrusion and a tilted yellow face.
export function headline(value: string, y: number, size: number, color = gold) {
  ctx.save()
  ctx.translate(90, y)
  ctx.transform(0.94, 0, -0.12, 1.12, 0, 0)
  ctx.font = size + 'px "Press Start 2P"'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  for (const [width, paint, offset] of [
    [8, white, 2], [8, white, 0], [5.5, ink, 2], [5.5, ink, 0], [1.2, color, 0]
  ] as const) {
    ctx.lineWidth = width
    ctx.strokeStyle = paint
    ctx.strokeText(value, 0, offset)
  }
  ctx.fillStyle = color
  ctx.fillText(value, 0, 0)
  ctx.restore()
}
