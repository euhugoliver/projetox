import {
  BASE_ROUND_VALUE,
  BASE_SPEED,
  BOT_COUNT,
  BOT_NAMES,
  BOOST_SPEED,
  HEX_SIZE,
  MAX_DPR,
  MAX_LENGTH,
  MIN_LENGTH,
  MULT_CAP,
  MULT_FLOOR,
  ORB_COLORS,
  ORB_COUNT,
  ORB_GAIN_CHANCE,
  ORB_WEIGHTS,
  PLAYER_SKIN,
  QUOTE_DRIFT,
  QUOTE_HISTORY,
  QUOTE_INTERVAL,
  QUOTE_SWING,
  SEG_SPACING,
  SNAKE_SKINS,
  START_LENGTH,
  WORLD_RADIUS,
} from './constants'
import { formatSignedBRL } from './format'
import {
  createHexPattern,
  createOrbSprite,
  drawSnakeBody,
  drawSnakeHead,
  hexToRgba,
  roundRect,
  type Point,
} from './render'

type Vec = { x: number; y: number }

type Orb = {
  x: number
  y: number
  r: number
  color: string
  phase: number
  /** Peso sorteado: quanto esta bolinha soma ou subtrai do multiplicador. */
  value: number
}

type Popup = {
  x: number
  y: number
  life: number
  text: string
  color: string
}

type Snake = {
  id: number
  name: string
  isPlayer: boolean
  color: string
  dark: string
  x: number
  y: number
  angle: number
  targetAngle: number
  trail: Vec[]
  length: number
  radius: number
  boosting: boolean
  alive: boolean
  wander: number
  dropTimer: number
  respawn: number
}

export type DeathCause = 'wall' | 'snake'

export type GameStats = {
  value: number
  multiplier: number
  orbs: number
  boosting: boolean
  length: number
  rank: number
  total: number
  elapsed: number
  cause: DeathCause | null
  seed: string
  /** Último ajuste da cotação, em multiplicador. */
  delta: number
  peak: number
  low: number
  ticks: number
  history: number[]
}

export type EngineOptions = {
  canvas: HTMLCanvasElement
  minimap: HTMLCanvasElement | null
  playerName: string
  /** Valor da rodada em R$ (a aposta). Padrão: BASE_ROUND_VALUE. */
  baseValue?: number
  onStats: (stats: GameStats) => void
  onDeath: (stats: GameStats) => void
  onCollect: () => void
  isSoundOn: () => boolean
}

function angleDiff(target: number, current: number) {
  let d = target - current
  while (d > Math.PI) d -= Math.PI * 2
  while (d < -Math.PI) d += Math.PI * 2
  return d
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}

function createSeed() {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** Sorteia o peso da bolinha respeitando a tabela fixa de probabilidades. */
function drawOrbValue(): number {
  const roll = Math.random() * 100
  let acc = 0
  for (const orb of ORB_WEIGHTS) {
    acc += orb.weight
    if (roll < acc) return orb.value
  }
  return ORB_WEIGHTS[ORB_WEIGHTS.length - 1].value
}

/** Bolinha maior = peso maior: o tamanho já avisa o tamanho do swing. */
function orbRadius(value: number): number {
  const index = ORB_WEIGHTS.findIndex((orb) => orb.value === value)
  return 3.8 + Math.max(0, index) * 1.1
}

export class SnakeGame {
  private opts: EngineOptions
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private minimap: HTMLCanvasElement | null
  private mctx: CanvasRenderingContext2D | null
  private dpr = 1
  private w = 0
  private h = 0
  private raf = 0
  private last = 0
  private running = false
  private snakes: Snake[] = []
  private player: Snake | null = null
  private orbs: Orb[] = []
  private clusters: { x: number; y: number; color: string }[] = []
  private popups: Popup[] = []
  private cam = { x: 0, y: 0, zoom: 1 }
  private pointer = { x: 0, y: 0, has: false }
  private boostInput = false
  private orbsCollected = 0
  private multiplier = 1
  private baseValue = BASE_ROUND_VALUE
  private value = BASE_ROUND_VALUE
  private quoteTimer = 0
  private lastDelta = 0
  private peak = 1
  private low = 1
  private ticks = 0
  private history: number[] = [1]
  private dead = false
  private hexPattern: CanvasPattern | null = null
  private orbSprites = new Map<string, HTMLCanvasElement>()
  private audio: AudioContext | null = null
  private lastBlip = 0
  private statsAccum = 0
  private minimapAccum = 0
  private nextId = 1
  private elapsed = 0
  private cause: DeathCause | null = null
  private seed = createSeed()
  private observer: ResizeObserver | null = null
  private autoPaused = false
  private onVisibility: (() => void) | null = null

  constructor(opts: EngineOptions) {
    this.opts = opts
    this.baseValue = opts.baseValue && opts.baseValue > 0 ? opts.baseValue : BASE_ROUND_VALUE
    this.value = this.baseValue
    this.canvas = opts.canvas
    const ctx = this.canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D não suportado neste navegador')
    this.ctx = ctx
    this.minimap = opts.minimap
    this.mctx = opts.minimap ? opts.minimap.getContext('2d') : null

    for (const color of ORB_COLORS) {
      this.orbSprites.set(color, createOrbSprite(color))
    }
    this.hexPattern = createHexPattern(ctx, HEX_SIZE)

    this.resize()
    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(this.canvas)

    // Fora de foco a arena não precisa desenhar: economiza bateria e CPU.
    this.onVisibility = () => {
      if (document.hidden) {
        if (this.running) {
          this.autoPaused = true
          this.pause()
        }
      } else if (this.autoPaused) {
        this.autoPaused = false
        this.resume()
      }
    }
    document.addEventListener('visibilitychange', this.onVisibility)

    this.initWorld()
  }

  /* ---------------------------------------------------------------- setup */

  private resize() {
    const rect = this.canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    this.dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1)
    this.w = w
    this.h = h
    this.canvas.width = Math.round(w * this.dpr)
    this.canvas.height = Math.round(h * this.dpr)

    if (this.minimap) {
      const mrect = this.minimap.getBoundingClientRect()
      const size = Math.max(1, Math.round(mrect.width))
      this.minimap.width = Math.round(size * this.dpr)
      this.minimap.height = Math.round(size * this.dpr)
    }
  }

  private randomPoint(minDist: number): Vec {
    const maxR = WORLD_RADIUS - 150
    const a = Math.random() * Math.PI * 2
    // sqrt garante distribuição uniforme por área, sem concentrar no centro
    const r = Math.sqrt(
      Math.random() * (maxR * maxR - minDist * minDist) + minDist * minDist,
    )
    return { x: Math.cos(a) * r, y: Math.sin(a) * r }
  }

  private createSnake(
    name: string,
    isPlayer: boolean,
    skin: { color: string; dark: string },
    pos: Vec,
    angle: number,
  ): Snake {
    const trail: Vec[] = []
    for (let i = 0; i < START_LENGTH + 6; i++) {
      trail.push({
        x: pos.x - Math.cos(angle) * i * SEG_SPACING,
        y: pos.y - Math.sin(angle) * i * SEG_SPACING,
      })
    }
    return {
      id: this.nextId++,
      name,
      isPlayer,
      color: skin.color,
      dark: skin.dark,
      x: pos.x,
      y: pos.y,
      angle,
      targetAngle: angle,
      trail,
      length: START_LENGTH,
      radius: 12,
      boosting: false,
      alive: true,
      wander: Math.random() * 10,
      dropTimer: 0,
      respawn: 0,
    }
  }

  private initWorld() {
    // Cada grupo tem uma cor dominante: a arena fica legível em vez de ruído.
    this.clusters = []
    for (let i = 0; i < 64; i++) {
      const point = this.randomPoint(180)
      this.clusters.push({
        x: point.x,
        y: point.y,
        color: ORB_COLORS[i % ORB_COLORS.length],
      })
    }

    this.orbs = []
    for (let i = 0; i < ORB_COUNT; i++) this.spawnOrb()

    // bolinhas de boas-vindas em anéis ao redor do ponto de partida
    const rings = [
      { radius: 120, count: 8 },
      { radius: 200, count: 12 },
      { radius: 290, count: 16 },
    ]
    for (const ring of rings) {
      for (let i = 0; i < ring.count; i++) {
        const angle = (i / ring.count) * Math.PI * 2 + ring.radius * 0.01
        const jitter = (Math.random() - 0.5) * 16
        this.spawnOrbAt(
          Math.cos(angle) * (ring.radius + jitter),
          Math.sin(angle) * (ring.radius + jitter),
          ORB_COLORS[i % ORB_COLORS.length],
          drawOrbValue(),
        )
      }
    }

    const player = this.createSnake(
      this.opts.playerName || 'Você',
      true,
      PLAYER_SKIN,
      { x: 0, y: 0 },
      0,
    )
    this.player = player
    this.snakes = [player]

    const names = [...BOT_NAMES].sort(() => Math.random() - 0.5)
    for (let i = 0; i < BOT_COUNT; i++) {
      const skin = SNAKE_SKINS[i % SNAKE_SKINS.length]
      this.snakes.push(
        this.createSnake(
          names[i % names.length],
          false,
          skin,
          this.randomPoint(620),
          Math.random() * Math.PI * 2,
        ),
      )
    }

    this.cam.x = 0
    this.cam.y = 0
    this.cam.zoom = 1

    this.multiplier = 1
    this.value = this.baseValue
    this.quoteTimer = 0
    this.lastDelta = 0
    this.peak = 1
    this.low = 1
    this.ticks = 0
    this.history = [1]
    this.popups = []
  }

  private spawnOrb() {
    const cluster = this.clusters[(Math.random() * this.clusters.length) | 0]
    const angle = Math.random() * Math.PI * 2
    const dist = Math.sqrt(Math.random()) * 96
    let x = cluster.x + Math.cos(angle) * dist
    let y = cluster.y + Math.sin(angle) * dist

    const fromCenter = Math.hypot(x, y)
    const limit = WORLD_RADIUS - 70
    if (fromCenter > limit) {
      const k = limit / fromCenter
      x *= k
      y *= k
    }

    const color =
      Math.random() < 0.82
        ? cluster.color
        : ORB_COLORS[(Math.random() * ORB_COLORS.length) | 0]

    const value = drawOrbValue()
    this.orbs.push({
      x,
      y,
      r: orbRadius(value),
      color,
      phase: Math.random() * Math.PI * 2,
      value,
    })
  }

  private spawnOrbAt(x: number, y: number, color: string, value: number = ORB_WEIGHTS[0].value) {
    this.orbs.push({
      x,
      y,
      r: orbRadius(value),
      color,
      phase: Math.random() * Math.PI * 2,
      value,
    })
  }

  /* --------------------------------------------------------------- public */

  start() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  pause() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  resume() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  destroy() {
    this.pause()
    this.observer?.disconnect()
    this.observer = null
    if (this.onVisibility) {
      document.removeEventListener('visibilitychange', this.onVisibility)
      this.onVisibility = null
    }
    if (this.audio) {
      void this.audio.close()
      this.audio = null
    }
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x
    this.pointer.y = y
    this.pointer.has = true
  }

  setBoost(active: boolean) {
    this.boostInput = active
  }

  getStats(): GameStats {
    const player = this.player
    const sorted = [...this.snakes].sort((a, b) => b.length - a.length)
    const rank = player ? sorted.findIndex((s) => s.id === player.id) + 1 : 1
    return {
      value: this.value,
      multiplier: this.multiplier,
      orbs: this.orbsCollected,
      boosting: player?.boosting ?? false,
      length: player?.length ?? START_LENGTH,
      rank: Math.max(1, rank),
      total: this.snakes.length,
      elapsed: this.elapsed,
      cause: this.cause,
      seed: this.seed,
      delta: this.lastDelta,
      peak: this.peak,
      low: this.low,
      ticks: this.ticks,
      history: this.history,
    }
  }

  /* ----------------------------------------------------------------- loop */

  private loop = (time: number) => {
    if (!this.running) return
    const dt = clamp((time - this.last) / 1000, 0.001, 0.05)
    this.last = time
    this.update(dt)
    this.render()
    this.raf = requestAnimationFrame(this.loop)
  }

  private update(dt: number) {
    this.elapsed += dt

    for (const snake of this.snakes) {
      this.updateSnake(snake, dt)
    }

    for (const snake of this.snakes) {
      if (snake.alive) this.collectOrbs(snake)
    }

    this.checkBodyCollisions()
    this.checkWalls()

    if (this.player?.alive) {
      this.quoteTimer += dt
      if (this.quoteTimer >= QUOTE_INTERVAL) {
        this.quoteTimer -= QUOTE_INTERVAL
        this.applyQuoteTick()
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt * 1.1
      if (this.popups[i].life <= 0) this.popups.splice(i, 1)
    }

    this.statsAccum += dt
    if (this.statsAccum >= 0.1) {
      this.statsAccum = 0
      this.opts.onStats(this.getStats())
    }
  }

  /**
   * A cotação anda sozinha: cada ajuste pode somar ou tirar valor da rodada.
   * O jogador empurra a média para cima engolindo bolinhas, mas nunca tem
   * garantia de que o valor vai continuar subindo.
   */
  private applyQuoteTick() {
    const swing = (Math.random() * 2 - 1) * QUOTE_SWING + QUOTE_DRIFT
    const next = clamp(this.multiplier + swing, MULT_FLOOR, MULT_CAP)
    const delta = next - this.multiplier
    if (delta === 0) return

    this.multiplier = next
    this.value = this.baseValue * next
    this.lastDelta = delta
    this.ticks += 1
    this.peak = Math.max(this.peak, next)
    this.low = Math.min(this.low, next)
    this.pushHistory(next)

    if (Math.abs(delta) >= 0.002) {
      this.addPopup(formatSignedBRL(delta * this.baseValue), delta > 0 ? '#34d399' : '#f87171')
      this.blip(delta > 0 ? 760 : 300, 0.06, 'sine', 0.018)
    }
  }

  private pushHistory(value: number) {
    this.history.push(value)
    if (this.history.length > QUOTE_HISTORY) this.history.shift()
  }

  private addPopup(text: string, color: string) {
    const player = this.player
    if (!player) return
    this.popups.push({
      x: player.x,
      y: player.y - player.radius - 10,
      life: 1,
      text,
      color,
    })
    if (this.popups.length > 5) this.popups.shift()
  }

  private updateSnake(snake: Snake, dt: number) {
    if (!snake.alive) {
      if (snake.isPlayer) return
      snake.respawn -= dt
      if (snake.respawn <= 0) this.respawnBot(snake)
      return
    }

    if (snake.isPlayer) {
      if (this.pointer.has) {
        const head = this.worldToScreen(snake.x, snake.y)
        const dx = this.pointer.x - head.x
        const dy = this.pointer.y - head.y
        if (dx * dx + dy * dy > 64) snake.targetAngle = Math.atan2(dy, dx)
      }
      snake.boosting = this.boostInput && snake.length > MIN_LENGTH + 2
    } else {
      this.steerBot(snake, dt)
    }

    const diff = angleDiff(snake.targetAngle, snake.angle)
    const maxTurn = (snake.boosting ? 3.1 : 4.4) * dt
    snake.angle += clamp(diff, -maxTurn, maxTurn)

    const speed = snake.boosting ? BOOST_SPEED : BASE_SPEED
    snake.x += Math.cos(snake.angle) * speed * dt
    snake.y += Math.sin(snake.angle) * speed * dt

    const head = snake.trail[0]
    if (!head || Math.hypot(snake.x - head.x, snake.y - head.y) >= SEG_SPACING) {
      snake.trail.unshift({ x: snake.x, y: snake.y })
    }
    const maxPoints = Math.ceil(snake.length) + 4
    if (snake.trail.length > maxPoints) snake.trail.length = maxPoints

    if (snake.boosting) {
      snake.length = Math.max(MIN_LENGTH, snake.length - 4.5 * dt)
      snake.dropTimer -= dt
      if (snake.dropTimer <= 0) {
        snake.dropTimer = 0.09
        const tailIndex = Math.min(
          snake.trail.length - 1,
          Math.max(0, Math.ceil(snake.length) - 1),
        )
        const tail = snake.trail[tailIndex]
        if (tail) this.spawnOrbAt(tail.x, tail.y, snake.color)
      }
    }

    snake.radius = 10.5 + Math.min(9, snake.length * 0.04)
  }

  private steerBot(snake: Snake, dt: number) {
    snake.wander += dt

    let best: Orb | null = null
    let bestDist = 430 * 430
    for (const orb of this.orbs) {
      const dx = orb.x - snake.x
      const dy = orb.y - snake.y
      const d = dx * dx + dy * dy
      if (d < bestDist) {
        bestDist = d
        best = orb
      }
    }

    let desired = best
      ? Math.atan2(best.y - snake.y, best.x - snake.x)
      : snake.angle + Math.sin(snake.wander * 0.7) * 0.7

    const distCenter = Math.hypot(snake.x, snake.y)
    if (distCenter > WORLD_RADIUS - 420) {
      desired = Math.atan2(-snake.y, -snake.x)
    }

    const lookX = snake.x + Math.cos(snake.angle) * 120
    const lookY = snake.y + Math.sin(snake.angle) * 120
    let danger = 0
    let dangerX = 0
    let dangerY = 0

    for (const other of this.snakes) {
      if (other === snake || !other.alive) continue
      const limit = Math.min(other.trail.length, Math.ceil(other.length))
      for (let i = 0; i < limit; i += 2) {
        const p = other.trail[i]
        const dx = p.x - lookX
        const dy = p.y - lookY
        if (dx * dx + dy * dy < 140 * 140) {
          danger += 1
          dangerX -= dx
          dangerY -= dy
        }
      }
    }

    if (danger > 0) {
      desired = Math.atan2(dangerY, dangerX)
    }

    snake.targetAngle = desired
    snake.boosting = snake.length > 34 && Math.random() < 0.0015
  }

  private collectOrbs(snake: Snake) {
    const reach = snake.radius + 12
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i]
      const dx = orb.x - snake.x
      const dy = orb.y - snake.y
      const rr = reach + orb.r
      if (dx * dx + dy * dy > rr * rr) continue

      this.orbs.splice(i, 1)
      this.spawnOrb()

      if (snake.isPlayer) {
        this.orbsCollected += 1
        const gain = Math.random() < ORB_GAIN_CHANCE
        const next = clamp(
          this.multiplier + (gain ? orb.value : -orb.value),
          MULT_FLOOR,
          MULT_CAP,
        )
        const applied = next - this.multiplier
        this.multiplier = next
        this.value = this.baseValue * next
        this.lastDelta = applied
        this.peak = Math.max(this.peak, next)
        this.low = Math.min(this.low, next)
        this.pushHistory(next)
        snake.length = Math.min(MAX_LENGTH, snake.length + 0.7)
        if (applied !== 0) {
          this.addPopup(formatSignedBRL(applied * this.baseValue), applied > 0 ? '#34d399' : '#f87171')
        }
        this.blip(applied >= 0 ? 620 + Math.random() * 180 : 300, 0.07, 'triangle', 0.035)
        this.opts.onCollect()
      } else {
        snake.length = Math.min(MAX_LENGTH, snake.length + 0.6)
      }
    }
  }

  private checkBodyCollisions() {
    for (const snake of this.snakes) {
      if (!snake.alive) continue
      if (snake.isPlayer && this.elapsed < 2) continue
      for (const other of this.snakes) {
        if (other === snake || !other.alive) continue
        const limit = Math.min(other.trail.length, Math.ceil(other.length))
        for (let i = 2; i < limit; i += 2) {
          const p = other.trail[i]
          const dx = p.x - snake.x
          const dy = p.y - snake.y
          const rr = snake.radius + other.radius * 0.85
          if (dx * dx + dy * dy < rr * rr) {
            this.killSnake(snake, 'snake')
            break
          }
        }
        if (!snake.alive) break
      }
    }
  }

  private checkWalls() {
    for (const snake of this.snakes) {
      if (!snake.alive) continue
      if (Math.hypot(snake.x, snake.y) > WORLD_RADIUS - snake.radius) {
        this.killSnake(snake, 'wall')
      }
    }
  }

  private killSnake(snake: Snake, cause: DeathCause) {
    if (!snake.alive) return
    snake.alive = false
    snake.boosting = false

    const limit = Math.min(snake.trail.length, Math.ceil(snake.length))
    for (let i = 0; i < limit; i += 3) {
      const p = snake.trail[i]
      this.spawnOrbAt(
        p.x + (Math.random() - 0.5) * 14,
        p.y + (Math.random() - 0.5) * 14,
        snake.color,
      )
    }

    if (snake.isPlayer) {
      this.dead = true
      this.cause = cause
      this.blip(190, 0.45, 'sawtooth', 0.05, true)
      this.opts.onDeath(this.getStats())
    } else {
      snake.respawn = 2.4
    }
  }

  private respawnBot(snake: Snake) {
    const skin = SNAKE_SKINS[(Math.random() * SNAKE_SKINS.length) | 0]
    const pos = this.randomPoint(700)
    const angle = Math.random() * Math.PI * 2
    snake.color = skin.color
    snake.dark = skin.dark
    snake.x = pos.x
    snake.y = pos.y
    snake.angle = angle
    snake.targetAngle = angle
    snake.length = START_LENGTH
    snake.radius = 12
    snake.alive = true
    snake.boosting = false
    snake.trail = []
    for (let i = 0; i < START_LENGTH + 6; i++) {
      snake.trail.push({
        x: pos.x - Math.cos(angle) * i * SEG_SPACING,
        y: pos.y - Math.sin(angle) * i * SEG_SPACING,
      })
    }
  }

  /* --------------------------------------------------------------- render */

  private worldToScreen(x: number, y: number): Vec {
    return {
      x: (x - this.cam.x) * this.cam.zoom + this.w / 2,
      y: (y - this.cam.y) * this.cam.zoom + this.h / 2,
    }
  }

  private render() {
    const ctx = this.ctx
    const w = this.w
    const h = this.h

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const player = this.player
    if (player) {
      const targetZoom = 1 / (1 + (player.radius - 12) * 0.035)
      this.cam.zoom += (targetZoom - this.cam.zoom) * 0.05
      this.cam.x += (player.x - this.cam.x) * 0.12
      this.cam.y += (player.y - this.cam.y) * 0.12
    }

    const zoom = this.cam.zoom
    const viewW = w / zoom
    const viewH = h / zoom
    const left = this.cam.x - viewW / 2
    const top = this.cam.y - viewH / 2

    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(zoom, zoom)
    ctx.translate(-this.cam.x, -this.cam.y)

    if (this.hexPattern) {
      ctx.fillStyle = this.hexPattern
      ctx.fillRect(left, top, viewW, viewH)
    }

    // A borda só é desenhada quando entra no enquadramento: no centro da arena
    // isso economiza dois preenchimentos de tela inteira por frame.
    const viewRadius = Math.hypot(viewW, viewH) / 2
    const borderVisible =
      Math.hypot(this.cam.x, this.cam.y) + viewRadius > WORLD_RADIUS - 60

    if (borderVisible) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(left - 20, top - 20, viewW + 40, viewH + 40)
      ctx.arc(0, 0, WORLD_RADIUS, 0, Math.PI * 2, true)
      ctx.fillStyle = 'rgba(3,4,9,0.92)'
      ctx.fill('evenodd')
      ctx.restore()

      ctx.beginPath()
      ctx.arc(0, 0, WORLD_RADIUS, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(56,189,248,0.5)'
      ctx.lineWidth = 6
      ctx.shadowColor = 'rgba(56,189,248,0.7)'
      ctx.shadowBlur = 18
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    // orbes
    const margin = 70
    for (const orb of this.orbs) {
      if (
        orb.x < left - margin ||
        orb.x > left + viewW + margin ||
        orb.y < top - margin ||
        orb.y > top + viewH + margin
      ) {
        continue
      }
      const sprite = this.orbSprites.get(orb.color)
      if (!sprite) continue
      const pulse = 1 + Math.sin(this.elapsed * 2.2 + orb.phase) * 0.07
      const size = orb.r * 4.6 * pulse
      ctx.drawImage(sprite, orb.x - size / 2, orb.y - size / 2, size, size)
    }

    // cobras: bots primeiro, jogador por cima. Fora da tela não desenha.
    const pad = 340
    const visible = (x: number, y: number) =>
      x > left - pad && x < left + viewW + pad && y > top - pad && y < top + viewH + pad

    for (const snake of this.snakes) {
      if (snake.alive && !snake.isPlayer && visible(snake.x, snake.y)) this.drawSnake(snake)
    }
    if (player?.alive) this.drawSnake(player)

    // popups
    ctx.font = '700 15px Inter, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const popup of this.popups) {
      const t = 1 - popup.life
      const y = popup.y - 26 - t * 44
      ctx.globalAlpha = Math.min(1, popup.life * 2.2)
      const tw = ctx.measureText(popup.text).width
      ctx.fillStyle = popup.color
      roundRect(ctx, popup.x - tw / 2 - 11, y - 13, tw + 22, 26, 13)
      ctx.fill()
      ctx.fillStyle = '#0b0d16'
      ctx.fillText(popup.text, popup.x, y + 1)
      ctx.globalAlpha = 1
    }

    ctx.restore()

    this.minimapAccum += 1
    if (this.minimapAccum >= 3) {
      this.minimapAccum = 0
      this.drawMinimap()
    }
  }

  private drawSnake(snake: Snake) {
    const ctx = this.ctx
    const count = Math.min(snake.trail.length, Math.ceil(snake.length))
    if (count < 2) return

    const pts: Point[] = [{ x: snake.x, y: snake.y }]
    for (let i = 0; i < count; i++) pts.push(snake.trail[i])

    drawSnakeBody(
      ctx,
      pts,
      snake.color,
      snake.dark,
      snake.radius,
      snake.boosting ? 24 : 12,
    )
    drawSnakeHead(ctx, snake.x, snake.y, snake.angle, snake.radius, snake.color)

    const r = snake.radius
    ctx.font = '600 13px Inter, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = snake.isPlayer ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,0.82)'
    ctx.shadowColor = 'rgba(0,0,0,0.95)'
    ctx.shadowBlur = 8
    ctx.fillText(snake.name, snake.x, snake.y - r - 14)
    ctx.shadowBlur = 0
  }

  private drawMinimap() {
    const canvas = this.minimap
    const ctx = this.mctx
    if (!canvas || !ctx) return

    const size = canvas.width / this.dpr
    if (size < 24) return
    const c = size / 2
    const R = c - 3

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)

    ctx.beginPath()
    ctx.arc(c, c, R, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(8,10,18,0.82)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    const scale = R / WORLD_RADIUS

    for (let i = 0; i < this.orbs.length; i += 3) {
      const orb = this.orbs[i]
      ctx.fillStyle = hexToRgba(orb.color, 0.28)
      ctx.fillRect(c + orb.x * scale - 0.6, c + orb.y * scale - 0.6, 1.2, 1.2)
    }

    for (const snake of this.snakes) {
      if (!snake.alive) continue
      const x = c + snake.x * scale
      const y = c + snake.y * scale
      ctx.beginPath()
      ctx.arc(x, y, snake.isPlayer ? 3.4 : 2.3, 0, Math.PI * 2)
      ctx.fillStyle = snake.color
      ctx.fill()
      if (snake.isPlayer) {
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
    }
  }

  /* ---------------------------------------------------------------- audio */

  private ensureAudio(): AudioContext | null {
    if (this.audio) return this.audio
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!Ctor) return null
    this.audio = new Ctor()
    return this.audio
  }

  private blip(freq: number, dur: number, type: OscillatorType, vol: number, force = false) {
    if (!this.opts.isSoundOn()) return
    const stamp = performance.now()
    if (!force && stamp - this.lastBlip < 45) return
    this.lastBlip = stamp
    const ac = this.ensureAudio()
    if (!ac) return
    if (ac.state === 'suspended') void ac.resume()
    const now = ac.currentTime
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + dur)
    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start(now)
    osc.stop(now + dur)
  }
}
