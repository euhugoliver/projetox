'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { MultiplierSparkline } from '@/components/game/multiplier-sparkline'
import {
  BASE_ROUND_VALUE,
  MULT_CAP,
  MULT_FLOOR,
  QUOTE_DRIFT,
  QUOTE_INTERVAL,
  QUOTE_SWING,
} from '@/lib/game/constants'
import { formatBRL, formatMult, formatMultPrecise, formatSignedBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const HISTORY = 40

type QuoteState = { mult: number; delta: number; history: number[] }

const INITIAL: QuoteState = { mult: 1, delta: 0, history: [1] }

export function LiveQuote() {
  const [state, setState] = useState<QuoteState>(INITIAL)
  const [running, setRunning] = useState(true)
  const multRef = useRef(1)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const swing = (Math.random() * 2 - 1) * QUOTE_SWING + QUOTE_DRIFT
      const next = Math.min(MULT_CAP, Math.max(MULT_FLOOR, multRef.current + swing))
      const delta = next - multRef.current
      multRef.current = next
      setState((prev) => ({
        mult: next,
        delta,
        history: [...prev.history, next].slice(-HISTORY),
      }))
    }, QUOTE_INTERVAL * 1000)
    return () => window.clearInterval(id)
  }, [running])

  const rising = state.delta > 0
  const falling = state.delta < 0

  return (
    <div className="rounded-xl border border-border/60 bg-card/40 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/80">
          <span
            aria-hidden="true"
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              running ? 'animate-pulse-dot bg-positive' : 'bg-muted-foreground/50',
            )}
          />
          Cotação ao vivo
        </p>
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          aria-pressed={!running}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground transition hover:border-foreground/30 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {running ? (
            <Pause className="h-2.5 w-2.5" aria-hidden="true" />
          ) : (
            <Play className="h-2.5 w-2.5" aria-hidden="true" />
          )}
          {running ? 'Pausar' : 'Retomar'}
        </button>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-[2rem] leading-none tracking-tight text-foreground tabular-nums">
            {formatBRL(BASE_ROUND_VALUE * state.mult)}
          </p>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70 tabular-nums">
            {formatMultPrecise(state.mult)} da aposta
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[10px] font-medium tabular-nums',
            rising && 'bg-positive/15 text-positive',
            falling && 'bg-destructive/15 text-destructive',
            !rising && !falling && 'bg-foreground/10 text-foreground/50',
          )}
        >
          <span aria-hidden="true">{rising ? '▲' : falling ? '▼' : '•'}</span>
          {formatSignedBRL(state.delta * BASE_ROUND_VALUE)}
        </span>
      </div>

      <MultiplierSparkline history={state.history} className="mt-3 h-12 w-full" />

      <div className="mt-3 grid grid-cols-3 items-center gap-2 border-t border-border/60 pt-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground/70 sm:text-[9.5px] sm:tracking-[0.14em]">
        <span className="text-left">Piso {formatMult(MULT_FLOOR)}</span>
        <span className="text-center">
          Ajuste a cada {QUOTE_INTERVAL.toFixed(1).replace('.', ',')}s
        </span>
        <span className="text-right">Teto {formatMult(MULT_CAP)}</span>
      </div>
    </div>
  )
}
