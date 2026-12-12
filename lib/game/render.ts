export function hexToRgba(hex: string, alpha: number): string {
  const raw = hex.replace('#', '')
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw
  const num = Number.parseInt(full, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

/**
 * Tile de hexágonos repetido como pattern. O pattern fica ancorado na origem
 * do espaço do usuário, então basta desenhar em coordenadas de mundo.
 */
export function createHexPattern(
  ctx: CanvasRenderingContext2D,
  size: number,
): CanvasPattern | null {
  const s = size
  const tileW = 3 * s
  const tileH = Math.sqrt(3) * s
  const scale = 2

  const tile = document.createElement('canvas')
  tile.width = Math.ceil(tileW * scale)
  tile.height = Math.ceil(tileH * scale)
  const tctx = tile.getContext('2d')
  if (!tctx) return null

  tctx.scale(scale, scale)
  tctx.strokeStyle = 'rgba(126, 156, 210, 0.08)'
  tctx.lineWidth = 1

  const rowH = Math.sqrt(3) * s
  const drawHex = (cx: number, cy: number) => {
    tctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i
      const x = cx + Math.cos(a) * s
      const y = cy + Math.sin(a) * s
      if (i === 0) tctx.moveTo(x, y)
      else tctx.lineTo(x, y)
    }
    tctx.closePath()
    tctx.stroke()
  }

  for (let col = -1; col <= 2; col++) {
    for (let row = -1; row <= 2; row++) {
      const cx = col * 1.5 * s
      const cy = row * rowH + (Math.abs(col % 2) === 1 ? rowH / 2 : 0)
      drawHex(cx, cy)
    }
  }

  const pattern = ctx.createPattern(tile, 'repeat')
  if (pattern) {
    try {
      pattern.setTransform(new DOMMatrix().scale(1 / scale))
    } catch {
      // setTransform indisponível: o pattern fica levemente suavizado
    }
  }
  return pattern
}

export type Point = { x: number; y: number }

export function drawSnakeBody(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  color: string,
  dark: string,
  radius: number,
  glow = 20,
) {
  if (pts.length < 2) return

  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'

  ctx.save()
  ctx.shadowColor = color
  ctx.shadowBlur = glow
  ctx.strokeStyle = color
  ctx.lineWidth = radius * 2
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  ctx.stroke()
  ctx.restore()

  ctx.fillStyle = hexToRgba(dark, 0.5)
  for (let i = 2; i < pts.length; i += 4) {
    const p = pts[i]
    const t = i / pts.length
    const rr = Math.max(1.6, radius * (0.52 - t * 0.18))
    ctx.beginPath()
    ctx.arc(p.x, p.y, rr, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.lineWidth = radius * 0.5
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
  ctx.stroke()
}

export function drawSnakeHead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  color: string,
) {
  ctx.save()
  ctx.shadowColor = color
  ctx.shadowBlur = 18
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius * 1.06, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  const ex = Math.cos(angle)
  const ey = Math.sin(angle)
  const px = -ey
  const py = ex

  for (const side of [-1, 1]) {
    const cx = x + ex * radius * 0.34 + px * side * radius * 0.5
    const cy = y + ey * radius * 0.34 + py * side * radius * 0.5
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(cx, cy, radius * 0.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#0b1020'
    ctx.beginPath()
    ctx.arc(cx + ex * radius * 0.15, cy + ey * radius * 0.15, radius * 0.19, 0, Math.PI * 2)
    ctx.fill()
  }
}

/**
 * Bolinha em três camadas: halo suave, anel de contorno e núcleo com brilho.
 * O núcleo nítido é o que faz a bolinha ler bem mesmo em telas pequenas.
 */
export function createOrbSprite(color: string): HTMLCanvasElement {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const c = size / 2

  const halo = ctx.createRadialGradient(c, c, 0, c, c, c)
  halo.addColorStop(0, hexToRgba(color, 0.5))
  halo.addColorStop(0.3, hexToRgba(color, 0.2))
  halo.addColorStop(0.62, hexToRgba(color, 0.05))
  halo.addColorStop(1, hexToRgba(color, 0))
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(c, c, c, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = hexToRgba(color, 0.6)
  ctx.lineWidth = size * 0.022
  ctx.beginPath()
  ctx.arc(c, c, c * 0.5, 0, Math.PI * 2)
  ctx.stroke()

  const core = ctx.createRadialGradient(c - c * 0.1, c - c * 0.12, 0, c, c, c * 0.42)
  core.addColorStop(0, 'rgba(255,255,255,0.98)')
  core.addColorStop(0.4, color)
  core.addColorStop(1, hexToRgba(color, 0.92))
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(c, c, c * 0.42, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.beginPath()
  ctx.arc(c - c * 0.13, c - c * 0.15, c * 0.09, 0, Math.PI * 2)
  ctx.fill()

  return canvas
}
