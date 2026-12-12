'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Ban,
  Check,
  CircleDollarSign,
  Clock,
  Percent,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import { RevenueChart } from '@/components/app/revenue-chart'
import { resolveWithdrawalAction } from '@/app/actions/admin'
import type { AdminOverview } from '@/lib/admin'
import { BOXES, boxRtp } from '@/lib/app/data'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'visao', label: 'Visão geral' },
  { id: 'usuarios', label: 'Usuários' },
  { id: 'financeiro', label: 'Financeiro' },
  { id: 'caixas', label: 'Caixas' },
] as const

type TabId = (typeof TABS)[number]['id']

const STATUS_TONE = { ativo: 'positive', pendente: 'gold' } as const
const STATUS_LABEL = { ativo: 'Ativo', pendente: 'Sem rodadas' } as const

const TX_LABEL: Record<string, string> = {
  deposito: 'Depósito',
  saque: 'Saque',
  rodada: 'Rodada',
  premio: 'Prêmio',
  bonus: 'Bônus',
}

export function AdminPanel({ overview }: { overview: AdminOverview }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabId>('visao')
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState(overview.pending)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const net = overview.deposits - overview.withdrawals
  const averageTicket = overview.userCount > 0 ? overview.deposits / overview.userCount : 0
  const averageRtp =
    BOXES.reduce((total, box) => total + boxRtp(box), 0) / BOXES.length

  const users = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return overview.users
    return overview.users.filter(
      (user) => user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term),
    )
  }, [overview.users, query])

  async function resolve(id: string, approve: boolean) {
    if (busy) return
    setBusy(id)

    const target = pending.find((item) => item.id === id)
    const result = await resolveWithdrawalAction(id, approve)
    setBusy(null)

    if (!result.ok) {
      setFeedback(result.error)
      setTimeout(() => setFeedback(null), 3600)
      return
    }

    setPending((current) => current.filter((item) => item.id !== id))
    if (target) {
      setFeedback(
        approve
          ? `Saque de ${formatBRL(target.amount)} de ${target.user} aprovado.`
          : `Saque de ${formatBRL(target.amount)} de ${target.user} recusado e devolvido ao saldo.`,
      )
      setTimeout(() => setFeedback(null), 3600)
    }
    router.refresh()
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Gestão"
        title="Painel"
        description="Contas, saldos e movimentações reais da plataforma."
        actions={
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 bg-surface/50 px-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Últimos 7 dias
          </span>
        }
      />

      <nav
        aria-label="Seções do painel"
        className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-border/70 bg-card/50 p-1 sm:flex"
      >
        {TABS.map((item) => {
          const active = item.id === tab
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-9 items-center justify-center whitespace-nowrap rounded-lg px-3 text-[12.5px] font-medium transition sm:flex-1',
                active ? 'bg-gold/12 text-gold' : 'text-foreground/60 hover:bg-foreground/[0.05] hover:text-foreground',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </nav>

      {tab === 'visao' ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat
              label="Receita líquida"
              value={formatBRL(net)}
              accent="gold"
              hint="Depósitos − saques"
              icon={<CircleDollarSign className="h-4 w-4" />}
            />
            <Stat
              label="Depósitos"
              value={formatBRL(overview.deposits)}
              hint="Confirmados"
              icon={<ArrowUpRight className="h-4 w-4" />}
            />
            <Stat
              label="Saques"
              value={formatBRL(overview.withdrawals)}
              hint="Aprovados"
              icon={<ArrowDownRight className="h-4 w-4" />}
            />
            <Stat
              label="Contas"
              value={String(overview.userCount)}
              hint={`${overview.roundsToday} rodadas hoje`}
              icon={<Users className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Fluxo de caixa" description="Depósitos e saques por dia">
              <RevenueChart data={overview.series} />
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
                {[
                  { label: 'Depósitos', value: formatBRL(overview.deposits), tone: 'text-foreground' },
                  { label: 'Saques', value: formatBRL(overview.withdrawals), tone: 'text-foreground/70' },
                  { label: 'Líquido', value: formatBRL(net), tone: 'text-gold' },
                ].map((row) => (
                  <div key={row.label}>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{row.label}</dt>
                    <dd className={cn('mt-1 font-mono text-[12.5px] font-semibold tabular-nums', row.tone)}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <div className="space-y-4">
              <Panel title="Indicadores" description="Saúde da operação">
                <ul className="divide-y divide-border/60">
                  {[
                    { label: 'RTP médio das caixas', value: `${(averageRtp * 100).toFixed(1).replace('.', ',')}%`, icon: Percent },
                    { label: 'Margem da casa', value: `${((1 - averageRtp) * 100).toFixed(1).replace('.', ',')}%`, icon: Activity },
                    { label: 'Depósito por conta', value: formatBRL(averageTicket), icon: Wallet },
                    { label: 'Saldo em contas', value: formatBRL(overview.totalBalance), icon: CircleDollarSign },
                  ].map((row) => {
                    const Icon = row.icon
                    return (
                      <li key={row.label} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                        <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          {row.label}
                        </span>
                        <span className="font-mono text-[12.5px] font-semibold tabular-nums text-foreground">
                          {row.value}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </Panel>

              <Panel
                title="Saques pendentes"
                description={`${pending.length} aguardando análise`}
                action={
                  <button
                    type="button"
                    onClick={() => setTab('financeiro')}
                    className="text-[11.5px] font-medium text-gold transition hover:text-gold/80"
                  >
                    Revisar
                  </button>
                }
                bodyClassName="px-0 py-0 sm:px-0"
              >
                {pending.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[12px] text-muted-foreground">Nenhum saque pendente.</p>
                ) : (
                  <ul className="divide-y divide-border/60">
                    {pending.slice(0, 3).map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-medium text-foreground">{item.user}</p>
                          <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
                            {item.method} · {item.requestedAt}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-gold">
                          {formatBRL(item.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'usuarios' ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card/50 px-3 focus-within:border-gold/50">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome ou e-mail"
              aria-label="Buscar usuários"
              className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
                className="text-muted-foreground transition hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <Panel title="Usuários" description={`${users.length} contas encontradas`} bodyClassName="px-0 py-0 sm:px-0">
            <div className="hidden grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr_0.6fr] gap-3 border-b border-border/60 px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground sm:grid">
              <span>Usuário</span>
              <span className="text-right">Saldo</span>
              <span className="text-right">Depositado</span>
              <span className="text-right">Rodadas</span>
              <span className="text-right">Status</span>
            </div>
            <ul className="divide-y divide-border/60">
              {users.map((user) => (
                <li
                  key={user.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[1.6fr_0.8fr_0.8fr_0.8fr_0.6fr] sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-foreground">{user.name}</p>
                    <p className="truncate font-mono text-[10px] text-muted-foreground">{user.email}</p>
                  </div>
                  <p className="hidden text-right font-mono text-[12px] tabular-nums text-foreground/80 sm:block">
                    {formatBRL(user.balance)}
                  </p>
                  <p className="hidden text-right font-mono text-[12px] tabular-nums text-foreground/60 sm:block">
                    {formatBRL(user.deposited)}
                  </p>
                  <p className="hidden text-right font-mono text-[12px] tabular-nums text-foreground/60 sm:block">
                    {user.rounds}
                  </p>
                  <div className="flex justify-end">
                    <Badge tone={STATUS_TONE[user.status]}>{STATUS_LABEL[user.status]}</Badge>
                  </div>
                </li>
              ))}
            </ul>
            {users.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">Nenhum usuário encontrado.</p>
            ) : null}
          </Panel>
        </div>
      ) : null}

      {tab === 'financeiro' ? (
        <div className="mt-4 space-y-4">
          {feedback ? (
            <p className="rounded-xl border border-positive/25 bg-positive/[0.08] px-3 py-2.5 text-[11.5px] text-positive">
              {feedback}
            </p>
          ) : null}

          <Panel
            title="Saques aguardando aprovação"
            description="Confira os dados antes de liberar"
            action={<Badge tone="gold">{pending.length} pendentes</Badge>}
          >
            {pending.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-muted-foreground">Tudo em dia. Nenhum saque pendente.</p>
            ) : (
              <ul className="space-y-2.5">
                {pending.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/70 bg-surface/30 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-foreground">{item.user}</p>
                      <p className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                        {item.method} · {item.requestedAt}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-auto font-mono text-[13px] font-semibold tabular-nums text-gold sm:mr-2">
                        {formatBRL(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolve(item.id, true)}
                        disabled={busy === item.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-positive/15 px-2.5 text-[11px] font-semibold text-positive transition hover:bg-positive/25 disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Aprovar
                      </button>
                      <button
                        type="button"
                        onClick={() => resolve(item.id, false)}
                        disabled={busy === item.id}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-destructive/12 px-2.5 text-[11px] font-semibold text-destructive transition hover:bg-destructive/20 disabled:opacity-50"
                      >
                        <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                        Recusar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Últimas movimentações" description="Todas as contas" bodyClassName="px-0 py-0 sm:px-0">
            {overview.recent.length === 0 ? (
              <p className="px-4 py-8 text-center text-[12px] text-muted-foreground">Nenhuma movimentação registrada.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {overview.recent.map((tx) => (
                  <li key={tx.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium text-foreground">
                        {TX_LABEL[tx.type] ?? tx.type} · {tx.user}
                      </p>
                      <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
                        {tx.method} · {tx.at}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold tabular-nums text-foreground">
                        {formatBRL(tx.amount)}
                      </span>
                      <Badge tone={tx.status === 'concluido' ? 'positive' : tx.status === 'pendente' ? 'gold' : 'destructive'}>
                        {tx.status === 'concluido' ? 'OK' : tx.status === 'pendente' ? 'Pendente' : 'Falhou'}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      ) : null}

      {tab === 'caixas' ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BOXES.map((box) => (
            <section key={box.id} className="rounded-2xl border border-border/70 bg-card/60 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[14px] font-semibold text-foreground">{box.name}</h2>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {box.tagline}
                  </p>
                </div>
                <Badge tone="positive">Ativa</Badge>
              </div>

              <dl className="mt-3 space-y-1.5">
                {[
                  { label: 'Preço', value: formatBRL(box.price) },
                  { label: 'RTP', value: `${(boxRtp(box) * 100).toFixed(2).replace('.', ',')}%` },
                  { label: 'Prêmio máximo', value: formatMult(box.maxMultiplier) },
                  { label: 'Faixas', value: String(box.prizes.length) },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2">
                    <dt className="text-[11.5px] text-muted-foreground">{row.label}</dt>
                    <dd className="font-mono text-[11.5px] font-semibold tabular-nums text-foreground">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      ) : null}
    </PageShell>
  )
}
