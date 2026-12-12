'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dices,
  Gift,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Play,
  ReceiptText,
  Sparkles,
  Trophy,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { Logo, LogoMark } from '@/components/brand/logo'
import type { TxType } from '@/lib/app/data'
import { authClient } from '@/lib/auth-client'
import { formatBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'
import { useWallet } from './wallet-provider'

type NavItem = { href: string; label: string; icon: typeof Play }
type NavGroup = { title: string; items: NavItem[] }

const GROUPS: NavGroup[] = [
  {
    title: 'Jogo',
    items: [
      { href: '/jogar', label: 'Jogar', icon: Play },
      { href: '/cobra', label: 'Minha cobra', icon: Palette },
      { href: '/treino', label: 'Modo demo', icon: Sparkles },
      { href: '/rodadas', label: 'Minhas rodadas', icon: History },
    ],
  },
  {
    title: 'Cassino',
    items: [
      { href: '/cassino', label: 'Cassino', icon: Dices },
      { href: '/caixas', label: 'Caixas surpresa', icon: Gift },
      { href: '/recompensas', label: 'Recompensas', icon: Trophy },
    ],
  },
  {
    title: 'Carteira',
    items: [
      { href: '/carteira/depositar', label: 'Depositar', icon: ArrowDownToLine },
      { href: '/carteira/sacar', label: 'Sacar', icon: ArrowUpFromLine },
      { href: '/carteira/extrato', label: 'Extrato', icon: ReceiptText },
    ],
  },
  {
    title: 'Conta',
    items: [
      { href: '/indicar', label: 'Indicar amigos', icon: Users },
      { href: '/perfil', label: 'Perfil', icon: User },
    ],
  },
  {
    title: 'Gestão',
    items: [{ href: '/painel', label: 'Painel', icon: LayoutDashboard }],
  },
]

const TX_LABELS: Record<TxType, string> = {
  deposito: 'Depósito',
  saque: 'Saque',
  rodada: 'Rodada',
  premio: 'Prêmio',
  bonus: 'Bônus',
}

const CREDIT_TYPES: TxType[] = ['deposito', 'bonus', 'premio']

function ActivityBell() {
  const { transactions } = useWallet()
  const [open, setOpen] = useState(false)
  const recent = transactions.slice(0, 4)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Atividade recente"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-surface/50 text-foreground/70 transition hover:border-gold/40 hover:text-foreground"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
      </button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Fechar atividade recente"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
              <p className="text-[12.5px] font-semibold text-foreground">Atividade recente</p>
              <Link
                href="/carteira/extrato"
                onClick={() => setOpen(false)}
                className="text-[11px] font-medium text-gold transition hover:text-gold/80"
              >
                Extrato
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="px-4 py-6 text-center text-[11.5px] text-muted-foreground">Nada por aqui ainda.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {recent.map((transaction) => {
                  const credit = CREDIT_TYPES.includes(transaction.type)

                  return (
                    <li key={transaction.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium text-foreground">
                          {TX_LABELS[transaction.type]}
                        </p>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">
                          {transaction.at}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'font-mono text-[12px] font-semibold tabular-nums',
                          credit ? 'text-positive' : 'text-foreground/80',
                        )}
                      >
                        {credit ? '+' : '−'}
                        {formatBRL(transaction.amount)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}

type SidebarProps = {
  collapsed: boolean
  onNavigate?: () => void
  onClose?: () => void
  onToggleCollapse?: () => void
}

function SidebarContent({ collapsed, onNavigate, onClose, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { balance, user } = useWallet()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    await authClient.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      <div
        className={cn(
          'flex h-16 shrink-0 items-center gap-2 border-b border-border/60',
          collapsed ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="SnakePay — página inicial"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          {collapsed ? <LogoMark className="h-8" /> : <Logo />}
        </Link>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/60 transition hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
        {onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-foreground/45 transition hover:bg-foreground/[0.06] hover:text-foreground"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        ) : null}
      </div>

      <div className={cn('shrink-0', collapsed ? 'px-2 py-3' : 'px-3 py-3')}>
        <Link
          href="/jogar"
          onClick={onNavigate}
          className={cn(
            'flex h-10 items-center justify-center gap-2 rounded-xl bg-gold-shine text-[13px] font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]',
            collapsed && 'px-0',
          )}
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          {collapsed ? <span className="sr-only">Jogar agora</span> : 'Jogar agora'}
        </Link>
      </div>

      <nav aria-label="Menu do app" className="app-scroll flex-1 overflow-y-auto px-2 pb-3">
        {GROUPS.map((group) => (
          <div key={group.title} className="mt-3 first:mt-0">
            {collapsed ? (
              <div aria-hidden="true" className="mx-auto mb-2 h-px w-6 bg-border" />
            ) : (
              <p className="px-2 pb-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground/60">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'group relative flex h-9 items-center gap-2.5 rounded-lg px-2 text-[12.5px] transition',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'bg-gold/10 font-medium text-gold'
                          : 'text-foreground/65 hover:bg-foreground/[0.05] hover:text-foreground',
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-gold-shine"
                        />
                      ) : null}
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn('shrink-0 border-t border-border/60 p-3', collapsed && 'px-2')}>
        {collapsed ? (
          <Link
            href="/carteira/depositar"
            onClick={onNavigate}
            aria-label={`Saldo ${formatBRL(balance)}. Depositar`}
            className="flex h-10 items-center justify-center rounded-xl border border-border bg-surface/60 text-gold transition hover:border-gold/40"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <div className="rounded-xl border border-border/70 bg-surface/50 p-3">
            <p className="truncate text-[12px] font-semibold text-foreground">{user.name}</p>
            <p className="mt-0.5 truncate font-mono text-[9.5px] text-muted-foreground">{user.email}</p>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">Saldo real</p>
            <p className="mt-1 font-display text-[22px] leading-none tabular-nums text-foreground">
              {formatBRL(balance)}
            </p>
            <Link
              href="/carteira/depositar"
              onClick={onNavigate}
              className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-lg bg-foreground/[0.06] text-[12px] font-semibold text-foreground transition hover:bg-foreground/10"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
              Depositar
            </Link>
          </div>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className={cn(
            'mt-2 flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-[12.5px] text-foreground/50 transition hover:bg-foreground/[0.05] hover:text-foreground disabled:opacity-60',
            collapsed && 'justify-center px-0',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {collapsed ? (
            <span className="sr-only">Sair da conta</span>
          ) : signingOut ? (
            'Saindo…'
          ) : (
            'Sair da conta'
          )}
        </button>
      </div>
    </>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const { balance } = useWallet()

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  return (
    <div className="min-h-dvh bg-background">
      <div aria-hidden="true" className="arena-grid pointer-events-none fixed inset-0" />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border/70 bg-card/50 backdrop-blur-xl transition-[width] duration-200 lg:flex',
          collapsed ? 'w-20' : 'w-[264px]',
        )}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={() => setCollapsed((value) => !value)} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-2.5 border-b border-border/70 bg-background/85 px-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={drawerOpen}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/70 text-foreground/70 transition hover:text-foreground"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        <Link href="/" aria-label="SnakePay — página inicial" className="min-w-0">
          <Logo />
        </Link>
        <Link
          href="/carteira/depositar"
          className="ml-auto flex shrink-0 flex-col items-end rounded-lg border border-border/70 bg-surface/50 px-2.5 py-1 transition hover:border-gold/40"
        >
          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">Saldo</span>
          <span className="font-mono text-[12px] font-semibold tabular-nums text-gold">{formatBRL(balance)}</span>
        </Link>
      </header>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[280px] max-w-[86vw] flex-col border-r border-border bg-card shadow-[0_0_80px_rgba(0,0,0,0.6)]">
            <SidebarContent collapsed={false} onNavigate={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className={cn('relative transition-[padding] duration-200', collapsed ? 'lg:pl-20' : 'lg:pl-[264px]')}>
        <header className="sticky top-0 z-30 hidden h-16 items-center gap-3 border-b border-border/70 bg-background/85 px-6 backdrop-blur-xl lg:flex">
          <div className="ml-auto flex items-center gap-2.5">
            <Link
              href="/carteira"
              className="flex h-10 items-center gap-2 rounded-full border border-border/70 bg-surface/50 pl-1.5 pr-3 transition hover:border-gold/40"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold-shine font-mono text-[10px] font-bold text-background">
                R$
              </span>
              <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                {formatBRL(balance)}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link
              href="/carteira/depositar"
              className="flex h-10 items-center rounded-full bg-gold-shine px-4 text-[13px] font-bold text-background transition hover:brightness-110"
            >
              Depositar
            </Link>
            <ActivityBell />
          </div>
        </header>

        <main className="min-h-[calc(100dvh-3.5rem)] lg:min-h-[calc(100dvh-4rem)]">{children}</main>
      </div>

    </div>
  )
}
