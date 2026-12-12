'use client'

import { useState } from 'react'
import { Check, Copy, Gift, Share2, UserPlus } from 'lucide-react'
import { Badge, EmptyState, PageHeader, PageShell, Panel } from '@/components/app/ui'
import { formatBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const BONUS = 20

const STEPS = [
  { icon: Share2, title: 'Compartilhe seu código', text: 'Envie o link para amigos que ainda não jogam.' },
  { icon: UserPlus, title: 'Seu amigo se cadastra', text: 'Ele cria a conta usando o seu código.' },
  { icon: Gift, title: 'Vocês dois ganham', text: 'R$ 20,00 de bônus para cada um após a primeira rodada.' },
]

type Referral = {
  id: string
  name: string
  joinedAt: string
  active: boolean
}

export function ReferralView({ code, referrals }: { code: string; referrals: Referral[] }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const active = referrals.filter((item) => item.active).length
  const earned = active * BONUS

  return (
    <PageShell>
      <PageHeader
        eyebrow="Conta"
        title="Indicar amigos"
        description="Convide quem você confia e ganhe bônus para os dois lados."
        actions={<Badge tone="gold">R$ {BONUS} por convite</Badge>}
      />

      <section className="relative mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.12] via-card/70 to-card/40 p-5">
        <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold/80">Seu código</p>
            <p className="mt-1.5 font-mono text-[26px] font-semibold tracking-[0.08em] text-foreground">
              {code || '—'}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted-foreground">
              Compartilhe o código e acompanhe cada convite aqui.
            </p>
          </div>
          <button
            type="button"
            onClick={copy}
            disabled={!code}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold-shine px-5 text-[12.5px] font-bold text-background transition hover:brightness-110 disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Código copiado' : 'Copiar código'}
          </button>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: 'Convidados', value: String(referrals.length), tone: 'text-foreground' },
          { label: 'Ativos', value: String(active), tone: 'text-positive' },
          { label: 'Ganhos', value: formatBRL(earned), tone: 'text-gold' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border/70 bg-card/60 px-2.5 py-2.5 text-center">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">{item.label}</p>
            <p className={cn('mt-1 font-mono text-[13px] font-semibold tabular-nums', item.tone)}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Seus convites" description="Status de cada indicação" bodyClassName="px-0 py-0 sm:px-0">
          {referrals.length === 0 ? (
            <div className="px-4 py-6 sm:px-5">
              <EmptyState
                title="Nenhum convite ainda"
                description="Compartilhe o seu código para começar a receber bônus."
              />
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {referrals.map((referral) => (
                <li key={referral.id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-foreground">{referral.name}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                      Entrou em {referral.joinedAt}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={referral.active ? 'positive' : 'gold'}>
                      {referral.active ? 'Ativo' : 'Pendente'}
                    </Badge>
                    <span className="w-16 text-right font-mono text-[12px] font-semibold tabular-nums text-gold">
                      {formatBRL(referral.active ? BONUS : 0)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Como funciona" description="Três passos simples">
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
    </PageShell>
  )
}
