'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Coins,
  Copy,
  Gift,
  Play,
  QrCode,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel, Stat } from '@/components/app/ui'
import { useWallet } from '@/components/app/wallet-provider'
import type { Transaction, TxStatus, TxType } from '@/lib/app/data'
import { formatBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'

export type WalletTab = 'depositar' | 'sacar' | 'extrato'

const TABS: { id: WalletTab; label: string; href: string }[] = [
  { id: 'depositar', label: 'Depositar', href: '/carteira/depositar' },
  { id: 'sacar', label: 'Sacar', href: '/carteira/sacar' },
  { id: 'extrato', label: 'Extrato', href: '/carteira/extrato' },
]

const QUICK_AMOUNTS = [20, 50, 100, 200]

const TYPE_LABEL: Record<TxType, string> = {
  deposito: 'Depósito',
  saque: 'Saque',
  rodada: 'Rodada',
  premio: 'Prêmio',
  bonus: 'Bônus',
}

const TYPE_ICON = {
  deposito: ArrowDownToLine,
  saque: ArrowUpFromLine,
  rodada: Play,
  premio: Coins,
  bonus: Gift,
} as const

const CREDIT_TYPES: TxType[] = ['deposito', 'bonus', 'premio']

const STATUS_TONE: Record<TxStatus, 'positive' | 'gold' | 'destructive'> = {
  concluido: 'positive',
  pendente: 'gold',
  falhou: 'destructive',
}

const STATUS_LABEL: Record<TxStatus, string> = {
  concluido: 'Concluído',
  pendente: 'Pendente',
  falhou: 'Falhou',
}

function parseAmount(value: string): number {
  const normalized = value.replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : 0
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-foreground/15 px-3 text-[11.5px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? 'Copiado' : label}
    </button>
  )
}

function DepositTab() {
  const { deposit } = useWallet()
  const [amount, setAmount] = useState('50')
  const [charge, setCharge] = useState<{ amount: number; code: string } | null>(null)
  const [paid, setPaid] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parsed = parseAmount(amount)
  const valid = parsed >= 10

  function generate() {
    if (!valid) return
    setPaid(false)
    setError(null)
    setCharge({
      amount: parsed,
      code: `00020126580014BR.GOV.BCB.PIX0136snakepay-${Math.random().toString(36).slice(2, 10)}5204000053039865802BR5920SNAKEPAY PAGAMENTOS6009SAO PAULO62070503***6304${Math.floor(Math.random() * 9000 + 1000)}`,
    })
  }

  async function simulate() {
    if (!charge || pending) return
    setPending(true)
    const result = await deposit(charge.amount, 'PIX')
    setPending(false)

    if (!result.ok) {
      setError(result.error ?? 'Não foi possível confirmar o depósito.')
      return
    }

    setError(null)
    setPaid(true)
    setCharge(null)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <Panel title="Depósito via PIX" description="Crédito na hora, sem taxa">
        <label htmlFor="deposit-amount" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
          Valor do depósito
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 focus-within:border-gold/50">
          <span className="font-mono text-[13px] text-muted-foreground">R$</span>
          <input
            id="deposit-amount"
            inputMode="decimal"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              setCharge(null)
              setPaid(false)
            }}
            className="h-12 w-full bg-transparent font-mono text-[18px] tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60"
            placeholder="0,00"
          />
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setAmount(String(value))
                setCharge(null)
                setPaid(false)
              }}
              className={cn(
                'h-9 rounded-lg border font-mono text-[11.5px] tabular-nums transition',
                parsed === value
                  ? 'border-gold/50 bg-gold/10 text-gold'
                  : 'border-border/70 bg-surface/40 text-foreground/70 hover:border-foreground/25 hover:text-foreground',
              )}
            >
              R$ {value}
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
          Depósito mínimo de R$ 10,00. O valor entra no saldo assim que o PIX é confirmado.
        </p>

        <button
          type="button"
          onClick={generate}
          disabled={!valid}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-sm font-bold text-background transition hover:brightness-110 disabled:opacity-40"
        >
<QrCode className="h-4 w-4" aria-hidden="true" />
            Gerar código PIX
        </button>

        {charge ? (
          <div className="mt-4 rounded-xl border border-border/70 bg-surface/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">PIX copia e cola</p>
              <CopyButton value={charge.code} label="Copiar" />
            </div>
            <p className="mt-2 break-all rounded-lg bg-background/60 p-2 font-mono text-[10px] leading-relaxed text-foreground/60">
              {charge.code}
            </p>
            <button
              type="button"
              onClick={simulate}
              disabled={pending}
              className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-positive/30 bg-positive/10 text-[12px] font-semibold text-positive transition hover:bg-positive/15 disabled:opacity-60"
            >
              {pending ? 'Confirmando…' : 'Simular pagamento confirmado'}
            </button>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] leading-relaxed text-destructive"
          >
            {error}
          </p>
        ) : null}

        {paid ? (
          <div className="mt-4 rounded-xl border border-positive/25 bg-positive/[0.08] px-3 py-2.5">
            <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-positive">
              <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Depósito confirmado e creditado no seu saldo.
            </p>
            <Link
              href="/jogar"
              className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gold-shine text-[12.5px] font-bold text-background transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Jogar agora
            </Link>
          </div>
        ) : null}
      </Panel>

      <div className="space-y-4">
        <Panel title="Como depositar" description="Três passos">
          <ol className="space-y-3">
            {[
              'Escolha o valor do depósito.',
              'Copie o código PIX ou leia o QR Code no seu banco.',
              'O saldo é liberado automaticamente após a confirmação.',
            ].map((step, index) => (
              <li key={step} className="flex gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-surface/60 font-mono text-[10px] text-gold">
                  {index + 1}
                </span>
                <p className="text-[12px] leading-relaxed text-foreground/75">{step}</p>
              </li>
            ))}
          </ol>
        </Panel>
        <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
          Ambiente de demonstração. Nenhum valor real é movimentado nesta versão.
        </p>
      </div>
    </div>
  )
}

function WithdrawTab() {
  const { balance, requestWithdraw } = useWallet()
  const [amount, setAmount] = useState('')
  const [key, setKey] = useState('')
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error'; message: string } | null>(null)

  const parsed = parseAmount(amount)
  const valid = parsed >= 20 && parsed <= balance && key.trim().length >= 8

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return

    if (parsed < 20) {
      setFeedback({ tone: 'error', message: 'O saque mínimo é de R$ 20,00.' })
      return
    }
    if (parsed > balance) {
      setFeedback({ tone: 'error', message: 'Saldo insuficiente para este saque.' })
      return
    }
    if (key.trim().length < 8) {
      setFeedback({ tone: 'error', message: 'Informe uma chave PIX válida.' })
      return
    }

    setPending(true)
    const result = await requestWithdraw(parsed, `PIX · ${key.trim()}`)
    setPending(false)

    if (!result.ok) {
      setFeedback({ tone: 'error', message: result.error ?? 'Não foi possível solicitar o saque.' })
      return
    }

    setFeedback({ tone: 'ok', message: `Saque de ${formatBRL(parsed)} solicitado. Prazo de até 1 dia útil.` })
    setAmount('')
    setKey('')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <Panel title="Saque via PIX" description="Envie para a chave que preferir">
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="withdraw-amount" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
              Valor do saque
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 focus-within:border-gold/50">
              <span className="font-mono text-[13px] text-muted-foreground">R$</span>
              <input
                id="withdraw-amount"
                inputMode="decimal"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setFeedback(null)
                }}
                className="h-12 w-full bg-transparent font-mono text-[18px] tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60"
                placeholder="0,00"
              />
            </div>
            <p className="mt-1.5 font-mono text-[10px] tabular-nums text-muted-foreground">
              Disponível: {formatBRL(balance)}
            </p>
          </div>

          <div>
            <label htmlFor="withdraw-key" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
              Chave PIX
            </label>
            <input
              id="withdraw-key"
              value={key}
              onChange={(event) => {
                setKey(event.target.value)
                setFeedback(null)
              }}
              placeholder="CPF, e-mail, telefone ou chave aleatória"
              className="mt-2 h-12 w-full rounded-xl border border-border bg-background/60 px-3 text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-gold/50"
            />
          </div>

          <button
            type="submit"
            disabled={!valid || pending}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-sm font-bold text-background transition hover:brightness-110 disabled:opacity-40"
          >
            <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />
            {pending ? 'Solicitando…' : 'Solicitar saque'}
          </button>
        </form>

        {feedback ? (
          <p
            className={cn(
              'mt-3 rounded-xl border px-3 py-2.5 text-[11.5px] leading-relaxed',
              feedback.tone === 'ok'
                ? 'border-positive/25 bg-positive/[0.08] text-positive'
                : 'border-destructive/25 bg-destructive/[0.08] text-destructive',
            )}
          >
            {feedback.message}
          </p>
        ) : null}
      </Panel>

      <div className="space-y-4">
        <Panel title="Regras do saque">
          <ul className="space-y-2.5 text-[12px] leading-relaxed text-foreground/75">
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">Valor mínimo</span>
              <span className="font-mono tabular-nums">R$ 20,00</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">Taxa</span>
              <span className="font-mono">R$ 0,00</span>
            </li>
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">Prazo</span>
              <span className="font-mono">até 1 dia útil</span>
            </li>
          </ul>
        </Panel>
        <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
          Saques passam por conferência de segurança antes de serem liberados.
        </p>
      </div>
    </div>
  )
}

function StatementTab() {
  const { transactions, balance } = useWallet()

  const totals = transactions.reduce(
    (acc, tx) => {
      if (tx.status === 'falhou') return acc
      if (CREDIT_TYPES.includes(tx.type)) acc.in += tx.amount
      if (tx.type === 'saque' || tx.type === 'rodada') acc.out += tx.amount
      if (tx.status === 'pendente') acc.pending += tx.amount
      return acc
    },
    { in: 0, out: 0, pending: 0 },
  )

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Saldo atual" value={formatBRL(balance)} accent="gold" />
        <Stat label="Entradas" value={formatBRL(totals.in)} accent="positive" />
        <Stat label="Saídas" value={formatBRL(totals.out)} />
        <Stat label="Pendentes" value={formatBRL(totals.pending)} hint="Em análise" />
      </div>

      <Panel title="Movimentações" description="Depósitos, saques, rodadas e bônus" bodyClassName="px-0 py-0 sm:px-0">
        <ul className="divide-y divide-border/60">
          {transactions.map((tx: Transaction) => {
            const Icon = TYPE_ICON[tx.type]
            const positive = CREDIT_TYPES.includes(tx.type)
            return (
              <li key={tx.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
                    positive ? 'border-positive/25 bg-positive/10 text-positive' : 'border-border bg-surface/50 text-foreground/60',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-foreground">{TYPE_LABEL[tx.type]}</p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                    {tx.method} · {tx.at}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={cn(
                      'font-mono text-[12.5px] font-semibold tabular-nums',
                      positive ? 'text-positive' : 'text-foreground',
                    )}
                  >
                    {positive ? '+' : '−'}
                    {formatBRL(tx.amount)}
                  </p>
                  <Badge tone={STATUS_TONE[tx.status]} className="mt-1">
                    {STATUS_LABEL[tx.status]}
                  </Badge>
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>
    </div>
  )
}

export function WalletView({ tab }: { tab: WalletTab }) {
  const { balance } = useWallet()

  return (
    <PageShell>
      <PageHeader
        eyebrow="Carteira"
        title="Seu dinheiro, organizado"
        description="Deposite, saque e acompanhe cada movimentação da conta."
        actions={
          <div className="hidden items-center gap-2 rounded-xl border border-border/70 bg-surface/50 px-3 py-2 sm:flex">
            <Wallet className="h-4 w-4 text-gold" aria-hidden="true" />
            <span className="flex flex-col leading-none">
              <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">Saldo real</span>
              <span className="mt-1 font-mono text-[13px] font-semibold tabular-nums text-foreground">
                {formatBRL(balance)}
              </span>
            </span>
          </div>
        }
      />

      <nav aria-label="Seções da carteira" className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto rounded-xl border border-border/70 bg-card/50 p-1">
        {TABS.map((item) => {
          const active = item.id === tab
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-9 flex-1 items-center justify-center rounded-lg px-3 text-[12.5px] font-medium transition',
                active ? 'bg-gold/12 text-gold' : 'text-foreground/60 hover:bg-foreground/[0.05] hover:text-foreground',
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-4">
        {tab === 'depositar' ? <DepositTab /> : null}
        {tab === 'sacar' ? <WithdrawTab /> : null}
        {tab === 'extrato' ? <StatementTab /> : null}
      </div>
    </PageShell>
  )
}
