import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Play } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import { ROUNDS } from '@/lib/app/data'
import { formatBRL, formatMult } from '@/lib/game/format'

export const metadata: Metadata = {
  title: 'Minhas rodadas — SnakePay',
  description: 'Histórico completo das suas rodadas na arena.',
}

export default function RoundsPage() {
  const withdrawals = ROUNDS.filter((round) => round.outcome === 'retirada')
  const best = withdrawals.reduce((max, round) => Math.max(max, round.multiplier), 0)
  const net = ROUNDS.reduce(
    (total, round) => total + (round.outcome === 'retirada' ? round.value - round.bet : -round.bet),
    0,
  )

  return (
    <PageShell>
      <PageHeader
        eyebrow="Jogo"
        title="Minhas rodadas"
        description="Cada entrada, cada retirada e o resultado líquido da sua conta."
        actions={
          <Link
            href="/jogar"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-gold-shine px-4 text-[12.5px] font-bold text-background transition hover:brightness-110"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Nova rodada
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Rodadas" value={String(ROUNDS.length)} hint="Últimos 7 dias" />
        <Stat label="Retiradas" value={String(withdrawals.length)} accent="positive" hint="Rodadas com lucro" />
        <Stat label="Melhor multiplicador" value={formatMult(best)} accent="gold" />
        <Stat
          label="Resultado líquido"
          value={`${net >= 0 ? '+' : '−'}${formatBRL(Math.abs(net))}`}
          accent={net >= 0 ? 'positive' : 'neutral'}
          hint="Treino"
        />
      </div>

      <Panel className="mt-4" title="Histórico" description="Ordenado da rodada mais recente" bodyClassName="px-0 py-0 sm:px-0">
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_auto] gap-3 border-b border-border/60 px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:grid">
          <span>Data</span>
          <span className="text-right">Aposta</span>
          <span className="text-right">Multiplicador</span>
          <span className="text-right">Valor</span>
          <span className="w-20 text-right">Resultado</span>
        </div>
        <ul className="divide-y divide-border/60">
          {ROUNDS.map((round) => (
            <li
              key={round.id}
              className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[1.4fr_1fr_1fr_1fr_auto] sm:px-5"
            >
              <div className="min-w-0">
                <p className="font-mono text-[11.5px] tabular-nums text-foreground/80">{round.at}</p>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">{round.id}</p>
              </div>
              <p className="hidden text-right font-mono text-[12px] tabular-nums text-foreground/70 sm:block">
                {formatBRL(round.bet)}
              </p>
              <p className="hidden text-right font-mono text-[12px] tabular-nums text-foreground/70 sm:block">
                {round.outcome === 'retirada' ? formatMult(round.multiplier) : '—'}
              </p>
              <p
                className={
                  round.outcome === 'retirada'
                    ? 'text-right font-mono text-[12.5px] font-semibold tabular-nums text-positive'
                    : 'text-right font-mono text-[12.5px] font-semibold tabular-nums text-destructive'
                }
              >
                {round.outcome === 'retirada' ? `+${formatBRL(round.value)}` : `−${formatBRL(round.bet)}`}
              </p>
              <div className="flex justify-end sm:w-20">
                <Badge tone={round.outcome === 'retirada' ? 'positive' : 'destructive'}>
                  {round.outcome === 'retirada' ? 'Retirada' : 'Perda'}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Link
        href="/carteira/extrato"
        className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-gold transition hover:text-gold/80"
      >
        Ver movimentações da carteira
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </PageShell>
  )
}
