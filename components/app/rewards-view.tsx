'use client'

import { useState } from 'react'
import { Check, Flame, Gift, Lock, Star, Trophy } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, ProgressBar } from '@/components/app/ui'
import { useWallet } from '@/components/app/wallet-provider'
import { claimRewardAction } from '@/app/actions/wallet'
import type { RewardId, RewardView } from '@/lib/app/data'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'

type Achievement = {
  id: string
  title: string
  description: string
  unlocked: boolean
  icon: typeof Star
}

export function RewardsView({
  initialRewards,
  totalRounds,
  bestMultiplier,
}: {
  initialRewards: RewardView[]
  totalRounds: number
  bestMultiplier: number
}) {
  const { applySnapshot } = useWallet()
  const [rewards, setRewards] = useState(initialRewards)
  const [pending, setPending] = useState<RewardId | null>(null)
  const [error, setError] = useState<string | null>(null)

  const daily = rewards.find((reward) => reward.id === 'daily')
  const missions = rewards.filter((reward) => reward.id !== 'daily')
  const claimedCount = rewards.filter((reward) => reward.claimed).length

  const achievements: Achievement[] = [
    { id: 'first', title: 'Primeira rodada', description: 'Jogue uma rodada na arena', unlocked: totalRounds >= 1, icon: Star },
    { id: 'ten', title: '10× na conta', description: 'Alcance 10× em uma rodada', unlocked: bestMultiplier >= 10, icon: Flame },
    { id: 'cap', title: 'Teto de 20×', description: 'Chegue ao multiplicador máximo', unlocked: bestMultiplier >= 20, icon: Trophy },
    { id: 'hundred', title: '100 rodadas', description: 'Complete cem rodadas', unlocked: totalRounds >= 100, icon: Gift },
  ]

  async function claim(rewardId: RewardId) {
    if (pending) return
    setPending(rewardId)
    setError(null)

    const result = await claimRewardAction(rewardId)
    setPending(null)

    if (!result.ok) {
      setError(result.error)
      return
    }

    applySnapshot(result.data.snapshot)
    setRewards(result.data.rewards)
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Recompensas"
        title="Ganhe por jogar"
        description="Bônus diário, missões e conquistas calculados a partir das suas rodadas."
        actions={<Badge tone="gold">{claimedCount} resgatadas</Badge>}
      />

      <section className="relative mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.14] via-card/70 to-card/40 p-5">
        <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold/80">Bônus diário</p>
            <p className="mt-1.5 font-display text-[34px] leading-none tabular-nums text-foreground">
              {formatBRL(daily?.amount ?? 0)}
            </p>
            <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
              Um crédito por dia, direto no saldo. Volte amanhã para resgatar novamente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => claim('daily')}
            disabled={!daily?.claimable || pending === 'daily'}
            className={cn(
              'inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition',
              daily?.claimed
                ? 'border border-positive/30 bg-positive/10 text-positive'
                : 'bg-gold-shine text-background hover:brightness-110 disabled:opacity-50',
            )}
          >
            {daily?.claimed ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Resgatado hoje
              </>
            ) : (
              <>
                <Gift className="h-4 w-4" aria-hidden="true" />
                {pending === 'daily' ? 'Resgatando…' : 'Resgatar bônus'}
              </>
            )}
          </button>
        </div>
      </section>

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive">
          {error}
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Missões" description="Complete para liberar créditos extras">
          <ul className="space-y-3">
            {missions.map((reward) => {
              const done = reward.progress >= reward.goal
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
                      onClick={() => claim(reward.id)}
                      disabled={!reward.claimable || pending === reward.id}
                      className={cn(
                        'h-7 shrink-0 rounded-lg px-2.5 text-[11px] font-semibold transition',
                        reward.claimed
                          ? 'text-positive'
                          : done
                            ? 'bg-gold-shine text-background hover:brightness-110 disabled:opacity-50'
                            : 'border border-border text-muted-foreground/60',
                      )}
                    >
                      {reward.claimed ? 'Resgatado' : pending === reward.id ? 'Resgatando…' : done ? 'Resgatar' : 'Em andamento'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="Conquistas" description="Marcos da sua trajetória">
          <ul className="grid grid-cols-2 gap-2.5">
            {achievements.map((achievement) => {
              const Icon = achievement.icon
              return (
                <li
                  key={achievement.id}
                  className={cn(
                    'rounded-xl border p-3 text-center',
                    achievement.unlocked ? 'border-gold/30 bg-gold/[0.07]' : 'border-border/60 bg-background/40',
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
          <p className="mt-3 border-t border-border/60 pt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
            {totalRounds} rodadas · melhor {formatMult(bestMultiplier)}
          </p>
        </Panel>
      </div>
    </PageShell>
  )
}
