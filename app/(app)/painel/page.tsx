'use client'

import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Ban,
  Check,
  CircleDollarSign,
  Clock,
  Download,
  Percent,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import { RevenueChart } from '@/components/app/revenue-chart'
import {
  ADMIN_USERS,
  BOXES,
  PENDING_WITHDRAWALS,
  REVENUE_SERIES,
  TRANSACTIONS,
  boxRtp,
} from '@/lib/app/data'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'visao', label: 'Visão geral' },
  { id: 'usuarios', label: 'Usuários' },
  { id: 'financeiro', label: 'Financeiro' },
  { id: 'caixas', label: 'Caixas' },
] as const

type TabId = (typeof TABS)[number]['id']

const STATUS_TONE = {
  ativo: 'positive',
  pendente: 'gold',
  bloqueado: 'destructive',
} as const

const STATUS_LABEL = {
  ativo: 'Ativo',
  pendente: 'Pendente',
  bloqueado: 'Bloqueado',
} as const

export default function AdminPanelPage() {
  const [tab, setTab] = useState<TabId>('visao')
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState(PENDING_WITHDRAWALS)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [activeBoxes, setActiveBoxes] = useState<string[]>(BOXES.map((box) => box.id))

  const totals = useMemo(() => {
    const deposits = REVENUE_SERIES.reduce((total, point) => total + point.deposits, 0)
    const withdrawals = REVENUE_SERIES.reduce((total, point) => total + point.withdrawals, 0)
    return { deposits, withdrawals, net: deposits - withdrawals }
  }, [])

  const users = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return ADMIN_USERS
    return ADMIN_USERS.filter(
      (user) => user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term),
    )
  }, [query])

  function resolveWithdrawal(id: string, approved: boolean) {
    const target = pending.find((item) => item.id === id)
    setPending((current) => current.filter((item) => item.id !== id))
    if (target) {
      setFeedback(
        approved
          ? `Saque de ${formatBRL(target.amount)} de ${target.user} aprovado.`
          : `Saque de ${formatBRL(target.amount)} de ${target.user} recusado.`,
      )
      setTimeout(() => setFeedback(null), 3200)
    }
  }

  function toggleBox(id: string) {
    setActiveBoxes((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Gestão"
        title="Painel"
        description="Acompanhe receita, usuários e a operação das caixas em um só lugar."
        actions={
          <>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 bg-surface/50 px-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Últimos 7 dias
            </span>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border/70 bg-surface/50 px-3 text-[11.5px] font-medium text-foreground/75 transition hover:border-foreground/25 hover:text-foreground"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar
            </button>
          </>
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
              value={formatBRL(totals.net)}
              accent="gold"
              trend={{ value: '+12,4%', positive: true }}
              icon={<CircleDollarSign className="h-4 w-4" />}
            />
            <Stat
              label="Depósitos"
              value={formatBRL(totals.deposits)}
              trend={{ value: '+8,1%', positive: true }}
              icon={<ArrowUpRight className="h-4 w-4" />}
            />
            <Stat
              label="Saques"
              value={formatBRL(totals.withdrawals)}
              trend={{ value: '−3,2%', positive: false }}
              icon={<ArrowDownRight className="h-4 w-4" />}
            />
            <Stat
              label="Usuários ativos"
              value="1.284"
              trend={{ value: '+64', positive: true }}
              icon={<Users className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <Panel title="Fluxo de caixa" description="Depósitos e saques por dia">
              <RevenueChart data={REVENUE_SERIES} />
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
                {[
                  { label: 'Depósitos', value: formatBRL(totals.deposits), tone: 'text-foreground' },
                  { label: 'Saques', value: formatBRL(totals.withdrawals), tone: 'text-foreground/70' },
                  { label: 'Líquido', value: formatBRL(totals.net), tone: 'text-gold' },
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
                    { label: 'RTP médio', value: '95,1%', icon: Percent },
                    { label: 'Margem da casa', value: '4,9%', icon: Activity },
                    { label: 'Ticket médio', value: formatBRL(68.4), icon: Wallet },
                    { label: 'Rodadas hoje', value: '3.412', icon: Users },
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
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                        {item.id} · {item.method} · {item.requestedAt}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-auto font-mono text-[13px] font-semibold tabular-nums text-gold sm:mr-2">
                        {formatBRL(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => resolveWithdrawal(item.id, true)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-positive/15 px-2.5 text-[11px] font-semibold text-positive transition hover:bg-positive/25"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Aprovar
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveWithdrawal(item.id, false)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-destructive/12 px-2.5 text-[11px] font-semibold text-destructive transition hover:bg-destructive/20"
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
            <ul className="divide-y divide-border/60">
              {TRANSACTIONS.map((tx) => (
                <li key={tx.id} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium capitalize text-foreground">{tx.type}</p>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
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
          </Panel>
        </div>
      ) : null}

      {tab === 'caixas' ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BOXES.map((box) => {
            const active = activeBoxes.includes(box.id)
            return (
              <section key={box.id} className="rounded-2xl border border-border/70 bg-card/60 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[14px] font-semibold text-foreground">{box.name}</h2>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      {box.tagline}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    aria-label={`Ativar caixa ${box.name}`}
                    onClick={() => toggleBox(box.id)}
                    className={cn(
                      'relative h-6 w-11 shrink-0 rounded-full border transition',
                      active ? 'border-positive/40 bg-positive/70' : 'border-border bg-surface',
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-4.5 w-4.5 rounded-full bg-background transition-all',
                        active ? 'left-[22px]' : 'left-0.5',
                      )}
                    />
                  </button>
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

                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
                  <Badge tone={active ? 'positive' : 'neutral'}>{active ? 'Ativa' : 'Pausada'}</Badge>
                  <button
                    type="button"
                    className="text-[11.5px] font-medium text-gold transition hover:text-gold/80"
                  >
                    Editar regras
                  </button>
                </div>
              </section>
            )
          })}
        </div>
      ) : null}
    </PageShell>
  )
}
