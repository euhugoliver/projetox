'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUp, CircleHelp, Play, Sparkles, Target, TrendingUp, Wallet } from 'lucide-react'
import { Badge, EmptyState, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import type { Round } from '@/lib/app/data'
import { MULT_CAP } from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'
import { RulesDialog } from './rules-dialog'

const STEPS = [
  { icon: Target, title: 'Guie a cobra', text: 'Arraste na arena para coletar bolinhas.' },
  { icon: TrendingUp, title: 'Suba o multiplicador', text: 'Cada bolinha muda a cotação da rodada.' },
  { icon: Sparkles, title: 'Retire a tempo', text: 'Bata na parede e a rodada é encerrada.' },
]

const QUICK_BETS = [5, 10, 25, 50]
const MIN_BET = 5
const MAX_BET = 500
const BET_STEP = 5

type Props = {
  mode: 'real' | 'demo'
  balance: number
  rounds: number
  bestRound: number
  recentRounds: Round[]
  bet: number
  onBetChange: (value: number) => void
  onStart: () => void
  starting: boolean
  error: string | null
}

export function LobbyScreen({
  mode,
  balance,
  rounds,
  bestRound,
  recentRounds,
  bet,
  onBetChange,
  onStart,
  starting,
  error,
}: Props) {
  const [rulesOpen, setRulesOpen] = useState(false)
  const real = mode === 'real'
  const affordable = !real || balance >= bet

  return (
    <PageShell>
      <PageHeader
        eyebrow="Arena"
        title="Sua próxima rodada começa aqui"
        description={
          real
            ? 'Escolha a entrada, colete bolinhas e retire antes de bater. O valor sai e volta do seu saldo real.'
            : 'Rodada de treino com valor simulado. Sem dinheiro real, sem depósito.'
        }
        actions={<Badge tone="gold">{real ? 'Saldo real' : 'Modo demo'}</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <section className="relative overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/[0.12] via-card/70 to-card/40 p-5 sm:p-6">
          <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold/80">
              {real ? 'Valor da entrada' : 'Valor da rodada'}
            </p>
            <p className="mt-1.5 font-display text-[40px] leading-none tabular-nums text-foreground sm:text-[52px]">
              {formatBRL(bet)}
            </p>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
              Multiplicador máximo de {formatMult(MULT_CAP)}. Você decide quando retirar — e assume o risco de bater.
            </p>

            {real ? (
              <div className="mt-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex h-11 items-center justify-between border border-border/70 bg-background/50 px-1">
                    <button
                      type="button"
                      onClick={() => onBetChange(Math.max(MIN_BET, bet - BET_STEP))}
                      disabled={starting || bet <= MIN_BET}
                      aria-label="Diminuir entrada em R$ 5"
                      className="flex h-10 w-9 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-16 text-center font-mono text-xs font-semibold tabular-nums text-foreground">
                      {formatBRL(bet)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBetChange(Math.min(MAX_BET, bet + BET_STEP))}
                      disabled={starting || bet >= MAX_BET}
                      aria-label="Aumentar entrada em R$ 5"
                      className="flex h-10 w-9 items-center justify-center text-muted-foreground transition hover:text-foreground disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex gap-1.5 sm:flex-1">
                    {QUICK_BETS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onBetChange(value)}
                        disabled={starting}
                        className={cn(
                          'h-11 flex-1 whitespace-nowrap rounded-lg border font-mono text-[11.5px] tabular-nums transition',
                          bet === value
                            ? 'border-gold/50 bg-gold/10 text-gold'
                            : 'border-border/70 bg-surface/40 text-foreground/70 hover:border-foreground/25 hover:text-foreground',
                        )}
                      >
                        R$ {value}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                  Disponível: {formatBRL(balance)}
                </p>
              </div>
            ) : null}

            {error ? (
              <p role="alert" className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive">
                {error}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStart}
                disabled={starting || !affordable}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold-shine px-6 text-sm font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                {starting ? 'Abrindo rodada…' : real ? `Entrar com ${formatBRL(bet)}` : 'Entrar na arena'}
              </button>
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-foreground/15 px-5 text-[13px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground"
              >
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
                Como jogar
              </button>
            </div>

            {real && !affordable ? (
              <Link
                href="/carteira/depositar"
                className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 border border-border/70 px-3 text-xs font-semibold text-muted-foreground transition hover:border-gold/40 hover:text-foreground sm:w-auto sm:px-4"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Depositar para jogar
              </Link>
            ) : null}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Stat
            label={real ? 'Saldo real' : 'Saldo de treino'}
            value={formatBRL(balance)}
            accent="gold"
            hint={real ? 'Disponível para jogar' : 'Simulado'}
          />
          <Stat label="Melhor rodada" value={formatBRL(bestRound)} hint="Recorde pessoal" />
          <Stat label="Rodadas" value={String(rounds)} hint={real ? 'Na sua conta' : 'Nesta sessão'} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Últimas rodadas"
          description={real ? 'Histórico recente da sua conta' : 'O treino não entra no histórico da conta'}
          action={
            real ? (
              <Link
                href="/rodadas"
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gold transition hover:text-gold/80"
              >
                Ver tudo
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null
          }
          bodyClassName="px-0 py-0 sm:px-0"
        >
          {recentRounds.length === 0 ? (
            <div className="px-4 py-6 sm:px-5">
              <EmptyState
                title="Nenhuma rodada ainda"
                description={
                  real
                    ? 'Sua primeira rodada aparece aqui assim que você retirar ou bater.'
                    : 'O modo demo não salva histórico. Crie uma conta para guardar as suas rodadas.'
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {recentRounds.map((round) => {
                const net = round.value - round.bet
                return (
                  <li key={round.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-foreground">
                        {round.outcome === 'retirada' ? 'Retirada' : 'Bateu na parede'}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{round.at}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={
                          net >= 0
                            ? 'font-mono text-[12.5px] font-semibold tabular-nums text-positive'
                            : 'font-mono text-[12.5px] font-semibold tabular-nums text-destructive'
                        }
                      >
                        {net >= 0 ? `+${formatBRL(net)}` : `−${formatBRL(Math.abs(net))}`}
                      </p>
                      <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {round.multiplier > 0 ? formatMult(round.multiplier) : '—'}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Como funciona" description="Três passos para a primeira rodada">
          <ol className="space-y-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface/60 text-gold">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-foreground">
                      <span className="mr-1.5 font-mono text-[10px] text-muted-foreground">0{index + 1}</span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>
      </div>

      <RulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} onStart={onStart} />
    </PageShell>
  )
}
