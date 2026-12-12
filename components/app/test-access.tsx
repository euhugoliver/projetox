'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FlaskConical, LayoutDashboard, Plus, X } from 'lucide-react'
import { formatBRL } from '@/lib/game/format'
import { useWallet } from './wallet-provider'

const TEST_CREDITS = [100, 1000, 10000]

export const TEST_ACCESS_ENABLED = process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production'

export function TestAccess() {
  const [open, setOpen] = useState(false)
  const { balance, credit } = useWallet()

  if (!TEST_ACCESS_ENABLED) return null

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open ? (
        <div
          id="test-access-panel"
          role="dialog"
          aria-label="Acesso de teste"
          className="w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-gold/30 bg-card p-4 shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold">Admin · Teste</p>
              <p className="mt-1 text-[13px] font-semibold text-foreground">Saldo atual {formatBRL(balance)}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar acesso de teste"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-foreground/60 transition hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            Adicione saldo fictício para testar jogos, caixas e saques. Some ao recarregar a página.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {TEST_CREDITS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => credit(amount, 'Saldo de teste')}
                className="flex h-9 items-center justify-center gap-0.5 rounded-lg bg-foreground/[0.06] text-[11px] font-semibold tabular-nums text-foreground transition hover:bg-gold/15 hover:text-gold"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                {amount >= 1000 ? `${amount / 1000}mil` : amount}
              </button>
            ))}
          </div>

          <Link
            href="/painel"
            onClick={() => setOpen(false)}
            className="mt-2 flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border text-[12px] font-semibold text-foreground transition hover:border-gold/40"
          >
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            Abrir painel admin
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="test-access-panel"
        className="flex h-10 items-center gap-1.5 rounded-full bg-gold-shine px-3.5 text-[12px] font-bold text-background shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition hover:brightness-110"
      >
        <FlaskConical className="h-4 w-4" aria-hidden="true" />
        Teste
      </button>
    </div>
  )
}
