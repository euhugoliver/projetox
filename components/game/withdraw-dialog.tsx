'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, HandCoins, ShieldCheck, Trophy, UserPlus, X } from 'lucide-react'
import { BASE_ROUND_VALUE } from '@/lib/game/constants'
import type { GameStats } from '@/lib/game/engine'
import { formatBRL, formatDuration, formatMultPrecise } from '@/lib/game/format'

type Props = {
  open: boolean
  stats: GameStats
  mode: 'real' | 'demo'
  bet: number
  milestone?: boolean
  onClose: () => void
  onConfirm: () => void
}

export function WithdrawDialog({ open, stats, mode, bet, milestone = false, onClose, onConfirm }: Props) {
  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const real = mode === 'real'
  const stake = real ? bet : BASE_ROUND_VALUE
  const net = stats.value - stake
  const netLabel = `${net >= 0 ? '+' : '−'}${formatBRL(Math.abs(net))}`
  const signupHref = `/cadastro?origem=retirada&valor=${stats.value.toFixed(2)}`

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-background/85 px-3 py-3 backdrop-blur-md animate-in fade-in duration-150 sm:items-center sm:px-4 sm:py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdraw-title"
        className="my-auto w-full max-w-[320px] animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200 ease-out"
      >
        <div className="overflow-hidden rounded-xl border border-foreground/12 bg-card shadow-[0_35px_90px_-35px_rgba(0,0,0,1)]">
          <div className="p-3 sm:p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                {milestone ? <Trophy className="h-5 w-5" aria-hidden="true" /> : <HandCoins className="h-5 w-5" aria-hidden="true" />}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={real ? 'Fechar e continuar a rodada' : 'Fechar e continuar no treino'}
                className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-foreground/40 transition hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-gold">
              {milestone ? 'Multiplicador máximo atingido' : real ? 'Retirada da rodada' : 'Retirada no modo treino'}
            </p>
            <h2
              id="withdraw-title"
              className="mt-1 text-balance font-sans text-[20px] font-bold leading-tight tracking-[-0.02em] text-foreground"
            >
              {milestone
                ? `Parabéns! Você chegou a ${formatMultPrecise(stats.multiplier)}`
                : real
                  ? 'Retirar agora?'
                  : 'Quer jogar valendo?'}
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-foreground/50">
              {milestone
                ? real
                  ? `Você alcançou ${formatBRL(stats.value)}. Confirme para creditar no seu saldo.`
                  : `Você alcançou ${formatBRL(stats.value)} no treino. Crie sua conta e deposite para jogar com dinheiro real.`
                : real
                  ? 'O valor entra no seu saldo assim que você confirmar a retirada.'
                  : 'No treino o valor é simulado. Crie sua conta e deposite para jogar com dinheiro real.'}
            </p>

            <div className="mt-2.5 rounded-lg border border-gold/25 bg-gold/[0.06] px-3 py-2.5 text-center">
              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-gold/80">
                {milestone ? 'Valor alcançado' : 'Valor da retirada'}
              </p>
              <p className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-0.04em] text-gold tabular-nums">
                {formatBRL(stats.value)}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                <span className="rounded-full bg-gold/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-gold tabular-nums">
                  {formatMultPrecise(stats.multiplier)}
                </span>
                <span className="text-[12px] font-semibold text-gold tabular-nums">
                  Resultado sobre a aposta: {netLabel}
                </span>
              </div>
            </div>

            <dl className="mt-2 grid grid-cols-3 gap-2 border-y border-foreground/10 py-1.5 text-center">
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">
                  {real ? 'Aposta' : 'Aposta demo'}
                </dt>
                <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">{formatBRL(stake)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">Bolinhas</dt>
                <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">{stats.orbs}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">Tempo</dt>
                <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">
                  {formatDuration(stats.elapsed)}
                </dd>
              </div>
            </dl>

            <p className="mt-2 flex items-center gap-1.5 text-[11px] leading-relaxed text-foreground/45">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
              {real ? 'Arena pausada · o valor entra no seu saldo.' : 'Arena pausada · valor simulado do treino.'}
            </p>

            <div className="mt-3 flex flex-col gap-1.5">
              {real ? (
                <>
                  <button
                    type="button"
                    onClick={onConfirm}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gold-shine px-3 py-2.5 text-center text-[12.5px] font-bold leading-snug text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]"
                  >
                    <HandCoins className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Retirar {formatBRL(stats.value)}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 w-full rounded-lg border border-foreground/10 bg-foreground/[0.05] text-[12px] font-medium text-foreground/65 transition hover:bg-foreground/[0.1] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    Continuar jogando
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href={signupHref}
                    onClick={onConfirm}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gold-shine px-3 py-2.5 text-center text-[12.5px] font-bold leading-snug text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]"
                  >
                    <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Criar conta e depositar para jogar
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 w-full rounded-lg border border-foreground/10 bg-foreground/[0.05] text-[12px] font-medium text-foreground/65 transition hover:bg-foreground/[0.1] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    Continuar no treino
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
