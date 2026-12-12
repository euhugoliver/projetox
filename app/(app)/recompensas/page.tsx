'use client'

import { useState } from 'react'
import { Check, Flame, Gift, Lock, Star, Trophy } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, ProgressBar } from '@/components/app/ui'
import { useWallet } from '@/components/app/wallet-provider'
import { REWARDS } from '@/lib/app/data'
import { formatBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const ACHIEVEMENTS = [
  { id: 'first', title: 'Primeira rodada', description: 'Jogue uma rodada na arena', unlocked: true, icon: Star },
  { id: 'ten', title: '10× na conta', description: 'Alcance 10× em uma rodada', unlocked: true, icon: Flame },
  { id: 'cap', title: 'Teto de 20×', description: 'Chegue ao multiplicador máximo', unlocked: false, icon: Trophy },
  { id: 'hundred', title: '100 rodadas', description: 'Complete cem rodadas', unlocked: false, icon: Gift },
]

export default function RewardsPage() {
  const { credit } = useWallet()
  const [claimed, setClaimed] = useState<string[]>([])
  const [dailyClaimed, setDailyClaimed] = useState(false)

  function claimDaily() {
    if (dailyClaimed) return
    credit(5, 'Bônus diário')
    setDailyClaimed(true)
  }

  function claimReward(id: string, amount: number, title: string) {
    if (claimed.includes(id)) return
    credit(amount, title)
    setClaimed((current) => [...current, id])
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Recompensas"
        title="Ganhe por jogar"
        description="Bônus diário, missões e conquistas para acelerar seu saldo de treino."
        actions={<Badge tone="gold">{claimed.length + (dailyClaimed ? 1 : 0)} resgatadas</Badge>}
      />

      <section className="relative mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.14] via-card/70 to-card/40 p-5">
        <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold/80">Bônus diário</p>
            <p className="mt-1.5 font-display text-[34px] leading-none tabular-nums text-foreground">
              {formatBRL(5)}
            </p>
            <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
              Um crédito por dia, direto no saldo. Volte amanhã para resgatar novamente.
            </p>
          </div>
          <button
            type="button"
            onClick={claimDaily}
            disabled={dailyClaimed}
            className={cn(
              'inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition',
              dailyClaimed
                ? 'border border-positive/30 bg-positive/10 text-positive'
                : 'bg-gold-shine text-background hover:brightness-110',
            )}
          >
            {dailyClaimed ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Resgatado
              </>
            ) : (
              <>
                <Gift className="h-4 w-4" aria-hidden="true" />
                Resgatar bônus
              </>
            )}
          </button>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Missões" description="Complete para liberar créditos extras">
          <ul className="space-y-3">
            {REWARDS.filter((reward) => reward.id !== 'daily').map((reward) => {
              const done = reward.progress >= reward.goal
              const isClaimed = claimed.includes(reward.id)
              return (
                <li key={reward.id} className="rounded-xl border border-border/70 bg-surface/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-foreground">{reward.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{reward.description}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-gold">
                      {formatBRL(reward.amount)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar value={reward.progress} max={reward.goal} label={reward.title} />
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
                      {reward.progress}/{reward.goal}
                    </span>
                    <button
                      type="button"
                      onClick={() => claimReward(reward.id, reward.amount, reward.title)}
                      disabled={!done || isClaimed}
                      className={cn(
                        'h-7 shrink-0 rounded-lg px-2.5 text-[11px] font-semibold transition',
                        isClaimed
                          ? 'text-positive'
                          : done
                            ? 'bg-gold-shine text-background hover:brightness-110'
                            : 'border border-border text-muted-foreground/60',
                      )}
                    >
                      {isClaimed ? 'Resgatado' : done ? 'Resgatar' : 'Em andamento'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="Conquistas" description="Marcos da sua trajetória">
          <ul className="grid grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.map((achievement) => {
              const Icon = achievement.icon
              return (
                <li
                  key={achievement.id}
                  className={cn(
                    'rounded-xl border p-3 text-center',
                    achievement.unlocked
                      ? 'border-gold/30 bg-gold/[0.07]'
                      : 'border-border/60 bg-background/40',
                  )}
                >
                  <span
                    className={cn(
                      'mx-auto flex h-9 w-9 items-center justify-center rounded-full border',
                      achievement.unlocked
                        ? 'border-gold/40 bg-gold/10 text-gold'
                        : 'border-border bg-surface/50 text-foreground/30',
                    )}
                  >
                    {achievement.unlocked ? (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <p className="mt-2 text-[11.5px] font-semibold text-foreground">{achievement.title}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">{achievement.description}</p>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </PageShell>
  )
}
