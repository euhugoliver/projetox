'use client'

import { useEffect, useRef } from 'react'
import { SnakeGame, type GameStats } from '@/lib/game/engine'

type Props = {
  playerName: string
  soundOn: boolean
  baseValue: number
  engineRef: React.RefObject<SnakeGame | null>
  onStats: (stats: GameStats) => void
  onDeath: (stats: GameStats) => void
  onCollect: () => void
}

export function GameCanvas({
  playerName,
  soundOn,
  baseValue,
  engineRef,
  onStats,
  onDeath,
  onCollect,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const minimapRef = useRef<HTMLCanvasElement>(null)

  const soundRef = useRef(soundOn)
  const statsRef = useRef(onStats)
  const deathRef = useRef(onDeath)
  const collectRef = useRef(onCollect)

  soundRef.current = soundOn
  statsRef.current = onStats
  deathRef.current = onDeath
  collectRef.current = onCollect

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const game = new SnakeGame({
      canvas,
      minimap: minimapRef.current,
      playerName,
      baseValue,
      onStats: (stats) => statsRef.current(stats),
      onDeath: (stats) => deathRef.current(stats),
      onCollect: () => collectRef.current(),
      isSoundOn: () => soundRef.current,
    })

    engineRef.current = game
    game.start()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      event.preventDefault()
      game.setBoost(true)
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return
      event.preventDefault()
      game.setBoost(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      game.destroy()
      engineRef.current = null
    }
  }, [playerName, baseValue, engineRef])

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    engineRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top)
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    engineRef.current?.setPointer(event.clientX - rect.left, event.clientY - rect.top)
    if (event.pointerType === 'mouse') engineRef.current?.setBoost(true)
  }

  const releaseBoost = () => engineRef.current?.setBoost(false)

  return (
    <div
      className="absolute inset-0 touch-none select-none"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={releaseBoost}
      onPointerCancel={releaseBoost}
      onPointerLeave={releaseBoost}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Arena do jogo" />
      <div aria-hidden="true" className="arena-vignette pointer-events-none absolute inset-0" />
      <canvas
        ref={minimapRef}
        aria-hidden
        className="pointer-events-none absolute bottom-28 right-3 h-20 w-20 rounded-full sm:bottom-6 sm:right-6 sm:h-28 sm:w-28"
      />
    </div>
  )
}
