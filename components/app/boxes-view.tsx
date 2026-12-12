'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bird, Coins, Egg, Mountain, Wallet } from 'lucide-react'
import { PageHeader, PageShell } from '@/components/app/ui'
import { useWallet } from '@/components/app/wallet-provider'
import { playBoxAction } from '@/app/actions/game'
import { BOXES, boxRtp, drawPrize, type Box, type BoxId, type BoxPrize } from '@/lib/app/data'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const ICONS = { ovo: Egg, ninho: Bird, toca: Mountain } as const

const ACCENTS = {
  gold: { text: 'text-gold', border: 'border-gold/50', bg: 'bg-gold/[0.07]', chip: 'border-gold/30 bg-gold/10 text-gold' },
  brand: { text: 'text-brand-soft', border: 'border-brand/50', bg: 'bg-brand/[0.07]', chip: 'border-brand/30 bg-brand/10 text-brand-soft' },
  positive: { text: 'text-positive', border: 'border-positive/50', bg: 'bg-positive/[0.07]', chip: 'border-positive/30 bg-positive/10 text-positive' },
} as const

const TILE = 68
const STEP = TILE
const REEL_LENGTH = 44
const WIN_INDEX = 38
const IDLE_INDEX = 10
const SPIN_MS = 3400

function formatPercent(value: number): string {
  const digits = value >= 10 ? 2 : value >= 1 ? 1 : 2
  return `${Number(value.toFixed(digits)).toString().replace('.', ',')}%`
}

function formatPrizeMult(value: number): string {
  return value === 0 ? '0×' : formatMult(value)
}

function multiplierTone(multiplier: number, accent: { text: string }): string {
  if (multiplier === 0) return 'text-muted-foreground'
  return multiplier >= 1 ? accent.text : 'text-foreground'
}

function landedTone(prize: BoxPrize): string {
  return prize.multiplier === 0 ? 'bg-destructive/15 text-destructive' : 'bg-gold/15 text-gold'
}

function centerOffset(index: number, jitter = 0) {
  return index * STEP + TILE / 2 + jitter
}

function idleReel(box: Box): BoxPrize[] {
  return Array.from({ length: 4 }, () => box.prizes).flat()
}

export function BoxesView() {
  const { balance, applySnapshot } = useWallet()
  const [selectedId, setSelectedId] = useState<BoxId>('ovo')
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ prize: BoxPrize; box: Box; entry: number } | null>(null)
  const [reel, setReel] = useState<BoxPrize[]>(() => idleReel(BOXES[0]))
  const [offset, setOffset] = useState(centerOffset(IDLE_INDEX))
  const [spinning, setSpinning] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const box = BOXES.find((item) => item.id === selectedId) ?? BOXES[0]
  const entry = box.price
  const accent = ACCENTS[box.accent]
  const affordable = balance >= entry
  const rtp = formatPercent(boxRtp(box) * 100)
  const landedIndex = opening ? null : result ? WIN_INDEX : IDLE_INDEX

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  function selectBox(id: BoxId) {
    if (opening) return
    const next = BOXES.find((item) => item.id === id) ?? BOXES[0]
    setSelectedId(id)
    setResult(null)
    setError(null)
    setSpinning(false)
    setReel(idleReel(next))
    setOffset(centerOffset(IDLE_INDEX))
  }

  async function openBox() {
    if (opening || !affordable) return

    setError(null)
    setResult(null)
    setOpening(true)
    setSpinning(false)

    // O sorteio acontece no servidor: o cliente só anima o resultado.
    const response = await playBoxAction(box.id, entry)
    if (!response.ok) {
      setError(response.error)
      setOpening(false)
      return
    }

    applySnapshot(response.data.snapshot)

    const prize = response.data.prize
    const items = Array.from({ length: REEL_LENGTH }, () => drawPrize(box))
    items[WIN_INDEX] = prize
    const jitter = Math.round((Math.random() - 0.5) * (TILE * 0.6))

    setReel(items)
    setOffset(centerOffset(IDLE_INDEX))

    timers.current.push(
      setTimeout(() => {
        setSpinning(true)
        setOffset(centerOffset(WIN_INDEX, jitter))
      }, 30),
      setTimeout(() => {
        setResult({ prize, box, entry })
        setOpening(false)
      }, SPIN_MS + 80),
    )
  }

  return (
    <PageShell className="py-4 sm:py-8">
      <PageHeader title="Caixas surpresa" description="Escolha uma caixa e confira os prêmios antes de abrir." />

      <div role="group" aria-label="Escolha a caixa" className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
        {BOXES.map((item) => {
          const itemAccent = ACCENTS[item.accent]
          const ItemIcon = ICONS[item.id]
          const active = item.id === box.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectBox(item.id)}
              aria-pressed={active}
              disabled={opening && !active}
              className={cn(
                'flex min-w-0 flex-col gap-1 rounded-xl border p-2.5 text-left transition disabled:opacity-50 sm:gap-1.5 sm:rounded-2xl sm:p-4',
                active ? cn(itemAccent.border, itemAccent.bg) : 'border-border/70 bg-card/50 hover:border-foreground/20 hover:bg-card/80',
              )}
            >
              <span className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
                <span
                  className={cn(
                    'hidden shrink-0 items-center justify-center rounded-lg border min-[360px]:flex min-[360px]:h-6 min-[360px]:w-6 sm:h-8 sm:w-8',
                    active ? itemAccent.chip : 'border-border bg-surface/60 text-foreground/60',
                  )}
                >
                  <ItemIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>
                <span className="truncate text-sm font-semibold text-foreground sm:text-base">{item.name}</span>
              </span>
              <span className={cn('text-sm font-bold tabular-nums sm:text-base', itemAccent.text)}>{formatBRL(item.price)}</span>
              <span className="truncate text-[10px] text-muted-foreground sm:text-xs">até {formatMult(item.maxMultiplier)}</span>
            </button>
          )
        })}
      </div>

      <section aria-label={`Abrir caixa ${box.name}`} className="mt-3 rounded-2xl border border-border/70 bg-card/60 p-3 sm:mt-4 sm:p-5">
        <p className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground sm:text-xs">
          <span className="font-semibold text-foreground">Caixa {box.name}</span>
          <span className="tabular-nums">RTP {rtp}</span>
        </p>
        <div className="relative -mx-3 h-[84px] overflow-hidden border-y border-border/60 bg-background/50 sm:-mx-5">
          <div
            className={cn(
              'absolute left-1/2 top-1/2 flex will-change-transform',
              spinning && 'transition-transform ease-[cubic-bezier(0.12,0.8,0.2,1)] motion-reduce:transition-none',
            )}
            style={{ transform: `translate(${-offset}px, -50%)`, transitionDuration: spinning ? `${SPIN_MS}ms` : undefined }}
            aria-hidden="true"
          >
            {reel.map((prize, index) => (
              <div
                key={`${index}-${prize.multiplier}`}
                className={cn(
                  'flex shrink-0 flex-col items-center justify-center gap-0.5 border-r border-border/60 py-2 transition-colors duration-300 last:border-r-0',
                  index === landedIndex ? landedTone(prize) : 'bg-surface/50 text-foreground/70',
                )}
                style={{ width: TILE }}
              >
                <Coins className="h-3 w-3 opacity-80" />
                <span className="text-xs font-bold tabular-nums">{formatPrizeMult(prize.multiplier)}</span>
                <span className="text-[10px] tabular-nums opacity-80">{formatBRL(prize.multiplier * entry)}</span>
              </div>
            ))}
          </div>
          <span className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-gold shadow-[0_0_12px] shadow-gold/60" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background/80 to-transparent" aria-hidden="true" />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background/80 to-transparent" aria-hidden="true" />
        </div>

        <div aria-live="polite" className="mt-2.5 min-h-5">
          {result ? (
            result.prize.multiplier === 0 ? (
              <p className="text-pretty text-[13px] leading-relaxed text-foreground sm:text-sm">
                Não foi dessa vez.{' '}
                <span className="text-muted-foreground">
                  (0× · chance de {formatPercent(result.prize.chance)})
                </span>
              </p>
            ) : (
              <p className="text-pretty text-[13px] leading-relaxed text-foreground sm:text-sm">
                Você ganhou{' '}
                <span className="font-bold tabular-nums text-gold">{formatBRL(result.prize.multiplier * result.entry)}</span>{' '}
                <span className="text-muted-foreground">
                  ({formatPrizeMult(result.prize.multiplier)} · chance de {formatPercent(result.prize.chance)})
                </span>
              </p>
            )
          ) : error ? (
            <p className="text-[13px] leading-relaxed text-destructive sm:text-sm">{error}</p>
          ) : (
            <p className="text-[13px] leading-relaxed text-foreground/85 sm:text-sm">
              {opening ? 'Abrindo a caixa…' : affordable ? 'Confira os prêmios antes de abrir.' : 'Você precisa de saldo para abrir esta caixa.'}
            </p>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-[100px_minmax(0,1fr)] gap-2 sm:mt-4 sm:flex">
          <div aria-label={`Valor fixo: ${formatBRL(entry)}`} className="flex h-11 items-center justify-center rounded-xl border border-border/70 bg-background/50 px-2">
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
              {formatBRL(entry)}
            </span>
          </div>
          <button
            type="button"
            onClick={openBox}
            disabled={opening || !affordable}
            className="inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl bg-gold-shine px-2 text-xs font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:px-6 sm:text-sm"
          >
            {opening ? 'Abrindo…' : `Abrir por ${formatBRL(entry)}`}
          </button>
        </div>
        {!affordable ? (
          <Link
            href="/carteira/depositar"
            className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-xl border border-border/70 px-3 text-xs font-semibold text-muted-foreground transition hover:border-gold/40 hover:text-foreground"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            Depositar para abrir
          </Link>
        ) : null}
      </section>

      <section className="mt-3 rounded-2xl border border-border/70 bg-card/60 p-3 sm:mt-4 sm:p-5">
        <h2 className="text-sm font-semibold text-foreground sm:text-base">Distribuição da caixa {box.name}</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:mt-4 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4">
          {box.prizes.map((prize) => (
            <li
              key={prize.multiplier}
              className="flex min-w-0 flex-col gap-2 rounded-xl border border-border/60 bg-background/40 p-2.5 text-left sm:gap-2.5 sm:p-3"
            >
              <span className={cn('text-sm font-bold tabular-nums sm:text-base', multiplierTone(prize.multiplier, accent))}>
                {formatPrizeMult(prize.multiplier)}
              </span>
              <div className="flex min-w-0 flex-col gap-1.5 border-t border-border/50 pt-2 text-xs tabular-nums">
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-muted-foreground">
                  <span>Chance</span>
                  <span className="ml-auto min-w-0 break-words text-right">{formatPercent(prize.chance)}</span>
                </span>
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-muted-foreground">
                  <span>Retorno</span>
                  <span className="ml-auto min-w-0 break-words text-right font-medium text-foreground">{formatBRL(prize.multiplier * entry)}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-pretty text-xs leading-relaxed text-foreground/85 sm:mt-4 sm:text-sm">
          Retorno médio por abertura: <span className="font-semibold text-foreground">{rtp}</span> do preço.
        </p>
      </section>
    </PageShell>
  )
}
