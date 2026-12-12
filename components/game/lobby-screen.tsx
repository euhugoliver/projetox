'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, CircleHelp, History, Lock, Palette, Play, Wallet } from 'lucide-react'
import { setSkinAction } from '@/app/actions/wallet'
import { EmptyState, Panel } from '@/components/app/ui'
import { DEFAULT_SKIN_ID, SKINS, skinById, type Round } from '@/lib/app/data'
import { MIN_BET } from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { cn } from '@/lib/utils'
import { RulesDialog } from './rules-dialog'
import { SnakePreview } from './snake-preview'

const MAX_BET = 500
const QUICK_BETS = [5, 10, 25, 50, 100, 250]

const QUICK_ACTIONS = [
  { href: '/carteira/depositar', label: 'Depositar', icon: Wallet },
  { href: '/rodadas', label: 'Rodadas', icon: History },
  { href: '/cobra', label: 'Minha cobra', icon: Palette },
]

type Props = {
  mode: 'real' | 'demo'
  balance: number
  recentRounds: Round[]
  bet: number
  onBetChange: (value: number) => void
  onStart: () => void
  starting: boolean
  error: string | null
  playerName: string
  equippedSkin: string | null
  totalRounds: number
}

export function LobbyScreen({
  mode,
  balance,
  recentRounds,
  bet,
  onBetChange,
  onStart,
  starting,
  error,
  playerName,
  equippedSkin,
  totalRounds,
}: Props) {
  const [rulesOpen, setRulesOpen] = useState(false)
  const [skinId, setSkinId] = useState(equippedSkin ?? DEFAULT_SKIN_ID)
  const [savingSkin, setSavingSkin] = useState(false)
  const [betDraft, setBetDraft] = useState(String(bet))

  const real = mode === 'real'
  const skin = skinById(skinId)
  const affordable = !real || balance >= bet
  const firstName = playerName.trim().split(/\s+/)[0] || 'Jogador'

  useEffect(() => {
    setBetDraft((current) => (Number(current) === bet ? current : String(bet)))
  }, [bet])

  async function chooseSkin(id: string) {
    if (id === skinId || savingSkin) return
    const previous = skinId
    setSkinId(id)
    setSavingSkin(true)

    const result = await setSkinAction(id)
    setSavingSkin(false)

    if (!result.ok) setSkinId(previous)
  }

  function commitBet() {
    const parsed = Number(betDraft)
    const next =
      Number.isFinite(parsed) && parsed > 0
        ? Math.min(MAX_BET, Math.max(MIN_BET, Math.round(parsed)))
        : MIN_BET

    setBetDraft(String(next))
    onBetChange(next)
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(120% 140% at 88% 18%, ${skin.color}1f, transparent 62%)` }}
        />

        <div className="relative grid gap-5 p-5 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-8">
          <div className="order-last lg:order-first">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-foreground/70">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: skin.color }} />
              {skin.name}
            </span>

            <h1 className="mt-3 font-display text-[28px] leading-[1.05] tracking-tight text-balance text-foreground sm:text-[34px]">
              Olá, {firstName}!
            </h1>
            <p className="mt-2 max-w-md text-[13px] leading-relaxed text-pretty text-muted-foreground">
              {real
                ? 'Escolha quanto apostar e entre na arena.'
                : 'Rodada de treino com valor simulado. Sem dinheiro real, sem depósito.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Skins da cobra">
              {SKINS.map((item) => {
                const unlocked = totalRounds >= item.requirement
                const active = item.id === skinId

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => (unlocked ? void chooseSkin(item.id) : undefined)}
                    disabled={!unlocked || savingSkin}
                    aria-pressed={active}
                    aria-label={
                      unlocked
                        ? `Usar skin ${item.name}`
                        : `${item.name} — desbloqueia com ${item.requirement} rodadas`
                    }
                    title={unlocked ? item.name : `${item.name} · ${item.requirement} rodadas`}
                    className={cn(
                      'relative flex h-11 w-14 items-center justify-center rounded-xl border transition',
                      active
                        ? 'border-gold/60 bg-gold/[0.08]'
                        : 'border-border/70 bg-surface/40 hover:border-foreground/25',
                      !unlocked && 'cursor-not-allowed opacity-45',
                    )}
                  >
                    <span className="flex items-center gap-0.5">
                      {[0, 1, 2, 3].map((dot) => (
                        <span
                          key={dot}
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            background: dot === 3 ? item.color : item.dark,
                            transform: `translateY(${Math.sin(dot * 1.2) * 3}px)`,
                          }}
                        />
                      ))}
                    </span>
                    {!unlocked ? (
                      <Lock className="absolute right-1 top-1 h-3 w-3 text-muted-foreground" aria-hidden="true" />
                    ) : null}
                    {active ? (
                      <Check className="absolute right-1 top-1 h-3 w-3 text-gold" aria-hidden="true" />
                    ) : null}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/cobra"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-foreground/15 px-4 text-[12.5px] font-medium text-foreground/80 transition hover:border-foreground/30 hover:text-foreground"
              >
                <Palette className="h-4 w-4" aria-hidden="true" />
                Personalizar
              </Link>
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-foreground/15 px-4 text-[12.5px] font-medium text-foreground/80 transition hover:border-foreground/30 hover:text-foreground"
              >
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
                Ver regras completas
              </button>
            </div>
          </div>

          <div className="order-first flex justify-center lg:order-last lg:justify-end">
            <SnakePreview color={skin.color} dark={skin.dark} />
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-border/70 bg-card/60 p-5 sm:p-6">
          <h2 className="text-[15px] font-semibold tracking-tight text-foreground">Nova rodada</h2>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <label htmlFor="bet" className="text-[12.5px] font-medium text-foreground/80">
              Aposta
            </label>
            <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
              Mín. {formatBRL(MIN_BET)} · Máx. {formatBRL(MAX_BET)}
            </span>
          </div>

          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            Cada bolinha faz a cobra crescer. No valor da rodada, 70% de chance de somar e 30% de subtrair.
          </p>

          <div className="mt-3.5 flex h-14 items-center gap-2 rounded-xl border border-border/70 bg-background/50 px-4 transition focus-within:border-gold/50">
            <span className="font-mono text-[15px] text-muted-foreground">R$</span>
            <input
              id="bet"
              inputMode="numeric"
              autoComplete="off"
              value={betDraft}
              onChange={(event) => setBetDraft(event.target.value.replace(/\D/g, '').slice(0, 4))}
              onBlur={commitBet}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  commitBet()
                }
              }}
              disabled={starting}
              placeholder="5"
              className="h-full w-full bg-transparent font-display text-[24px] tabular-nums text-foreground outline-none placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {QUICK_BETS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onBetChange(value)}
                disabled={starting}
                aria-pressed={bet === value}
                className={cn(
                  'h-10 rounded-lg border font-mono text-[11.5px] tabular-nums transition',
                  bet === value
                    ? 'border-gold/50 bg-gold/10 text-gold'
                    : 'border-border/70 bg-surface/40 text-foreground/70 hover:border-foreground/25 hover:text-foreground',
                )}
              >
                R$ {value}
              </button>
            ))}
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive"
            >
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={onStart}
            disabled={starting || !affordable}
            className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-[14px] font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {starting ? 'Abrindo rodada…' : real ? `Entrar com ${formatBRL(bet)}` : 'Entrar na arena'}
          </button>

          <div
            className={cn(
              'mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-3.5 py-3',
              affordable ? 'border-border/70 bg-surface/40' : 'border-gold/30 bg-gold/[0.07]',
            )}
          >
            <p className="min-w-0 flex-1 text-[11.5px] leading-relaxed text-muted-foreground">
              {affordable ? (
                <>
                  Saldo disponível:{' '}
                  <span className="font-mono tabular-nums text-foreground">{formatBRL(balance)}</span>
                </>
              ) : (
                'Saldo insuficiente para essa aposta. Deposite para entrar na arena.'
              )}
            </p>
            <Link
              href="/carteira/depositar"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-gold-shine px-3.5 text-[12px] font-bold text-background transition hover:brightness-110"
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Depositar
            </Link>
          </div>
        </section>

        <div className="grid content-start gap-4">
          <div className="grid grid-cols-3 gap-2.5">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card/60 px-2 py-4 text-center transition hover:border-gold/40 hover:bg-card"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/70 bg-surface/60 text-gold">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[11.5px] font-medium text-foreground/80">{action.label}</span>
                </Link>
              )
            })}
          </div>

          <Panel
            title="Minhas rodadas"
            action={
              <Link
                href="/rodadas"
                className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gold transition hover:text-gold/80"
              >
                Todos
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
            bodyClassName="px-0 py-0 sm:px-0"
          >
            {recentRounds.length === 0 ? (
              <div className="px-4 py-6 sm:px-5">
                <EmptyState
                  title="Nenhuma rodada recente"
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
                        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                          {round.at}
                        </p>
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
        </div>
      </div>

      <RulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} onStart={onStart} />
    </div>
  )
}
