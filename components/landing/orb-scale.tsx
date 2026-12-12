'use client'

import { useId, useState } from 'react'
import { BASE_ROUND_VALUE, MULT_CAP, ORB_AVG_GAIN } from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { MAX_EATEN } from '@/lib/landing/content'
import { cn } from '@/lib/utils'

const SHORTCUTS = [0, 100, 200, 300, 400, MAX_EATEN]

/** Cada ponto do medidor vale 0,10× de multiplicador. */
const DOT_STEP = 0.1
const DOT_COUNT = Math.round((MULT_CAP - 1) / DOT_STEP)

const TIER_CLASS = [
  'bg-brand shadow-[0_0_6px_-1px_var(--brand)]',
  'bg-brand-soft shadow-[0_0_6px_-1px_var(--brand-soft)]',
  'bg-gold-shine shadow-[0_0_6px_-1px_var(--gold)]',
] as const

function tierOf(index: number) {
  if (index < DOT_COUNT / 3) return TIER_CLASS[0]
  if (index < (DOT_COUNT * 2) / 3) return TIER_CLASS[1]
  return TIER_CLASS[2]
}

export function OrbScale() {
  const [orbs, setOrbs] = useState(0)
  const sliderId = useId()

  const multiplier = Math.min(MULT_CAP, 1 + orbs * ORB_AVG_GAIN)
  const value = BASE_ROUND_VALUE * multiplier
  const atCap = multiplier >= MULT_CAP
  const filled = Math.round((multiplier - 1) / DOT_STEP)

  return (
    <div className="rounded-2xl border border-border/60 bg-card/40 p-4 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/80">
            Bolinhas engolidas · média
          </p>
          <p className="mt-1.5 font-display text-[1.75rem] leading-none tabular-nums text-foreground sm:text-[2rem]">
            {orbs}
            <span className="ml-1 font-mono text-[11px] tracking-normal text-foreground/35">
              / {MAX_EATEN}
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/80 sm:text-[9.5px] sm:tracking-[0.2em]">
            Valor da rodada
          </p>
          <p
            className={cn(
              'mt-1.5 font-display text-[1.75rem] leading-none tabular-nums sm:text-[2rem]',
              atCap ? 'text-gold' : 'text-foreground',
            )}
          >
            {formatBRL(value)}
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-5 grid max-w-[560px] grid-cols-[repeat(20,minmax(0,1fr))] gap-1 sm:gap-1.5"
      >
        {Array.from({ length: DOT_COUNT }, (_, index) => {
          const on = index < filled
          return (
            <span key={index} className="flex items-center justify-center">
              <span
                className={cn(
                  'h-2 w-2 rounded-full transition-colors duration-150 sm:h-2.5 sm:w-2.5',
                  on ? tierOf(index) : 'bg-foreground/10',
                )}
              />
            </span>
          )
        })}
      </div>

      <div className="mt-5">
        <label htmlFor={sliderId} className="sr-only">
          Quantidade de bolinhas engolidas
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={MAX_EATEN}
          step={1}
          value={orbs}
          onChange={(event) => setOrbs(Number(event.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-gold"
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-1">
        {SHORTCUTS.map((shortcut) => {
          const active = orbs === shortcut
          return (
            <button
              key={shortcut}
              type="button"
              onClick={() => setOrbs(shortcut)}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-2 py-1.5 text-center font-mono text-[9px] tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:py-1 sm:text-[9.5px]',
                active
                  ? 'border-gold/60 bg-gold/15 text-gold'
                  : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground',
              )}
            >
              {shortcut} · {formatMult(Math.min(MULT_CAP, 1 + shortcut * ORB_AVG_GAIN))}
            </button>
          )
        })}
      </div>

      <p className="mt-4 border-t border-border/60 pt-3.5 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground/70">
        Média de +{formatBRL(ORB_AVG_GAIN * BASE_ROUND_VALUE)} por bolinha · teto de {formatMult(MULT_CAP)} com
        cerca de {MAX_EATEN} bolinhas · já contando as perdas
      </p>
    </div>
  )
}
