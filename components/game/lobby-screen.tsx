'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CircleHelp, Play, Sparkles, Target, TrendingUp } from 'lucide-react'
import type { DemoSession } from '@/components/landing/demo-section'
import { Badge, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import { ROUNDS } from '@/lib/app/data'
import { BASE_ROUND_VALUE, MULT_CAP } from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { RulesDialog } from './rules-dialog'

const STEPS = [
  { icon: Target, title: 'Guie a cobra', text: 'Arraste na arena para coletar bolinhas.' },
  { icon: TrendingUp, title: 'Suba o multiplicador', text: 'Cada bolinha muda a cotação da rodada.' },
  { icon: Sparkles, title: 'Retire a tempo', text: 'Bata na parede e a rodada é encerrada.' },
]

export function LobbyScreen({ session, onStart }: { session: DemoSession; onStart: () => void }) {
  const [rulesOpen, setRulesOpen] = useState(false)

  return (
    <PageShell>
      <PageHeader
        eyebrow="Arena"
        title="Sua próxima rodada começa aqui"
        description="Rodadas de treino com valor simulado. Sem dinheiro real, sem depósito."
        actions={<Badge tone="gold">dependa da sua habilidade</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <section className="relative overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-br from-gold/[0.12] via-card/70 to-card/40 p-5 sm:p-6">
          <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold/80">Valor da rodada</p>
            <p className="mt-1.5 font-display text-[40px] leading-none tabular-nums text-foreground sm:text-[52px]">
              {formatBRL(BASE_ROUND_VALUE)}
            </p>
            <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
              Multiplicador máximo de {formatMult(MULT_CAP)}. Você decide quando retirar — e assume o risco de bater.
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold-shine px-6 text-sm font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Entrar na arena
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
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Stat label="Saldo de treino" value={formatBRL(session.balance)} accent="gold" hint="Simulado" />
          <Stat label="Melhor rodada" value={formatBRL(session.bestRound)} hint="Recorde pessoal" />
          <Stat label="Rodadas" value={String(session.rounds)} hint="Nesta sessão" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Últimas rodadas"
          description="Histórico recente da sua conta"
          action={
            <Link
              href="/rodadas"
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gold transition hover:text-gold/80"
            >
              Ver tudo
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
          bodyClassName="px-0 py-0 sm:px-0"
        >
          <ul className="divide-y divide-border/60">
            {ROUNDS.slice(0, 5).map((round) => (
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
                      round.outcome === 'retirada'
                        ? 'font-mono text-[12.5px] font-semibold tabular-nums text-positive'
                        : 'font-mono text-[12.5px] font-semibold tabular-nums text-destructive'
                    }
                  >
                    {round.outcome === 'retirada' ? `+${formatBRL(round.value)}` : `−${formatBRL(round.bet)}`}
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
                    {round.outcome === 'retirada' ? formatMult(round.multiplier) : '—'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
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
