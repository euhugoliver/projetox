'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { Transaction } from '@/lib/app/data'
import type { WalletSnapshot } from '@/lib/action-result'
import { depositAction, getWalletSnapshot, withdrawAction } from '@/app/actions/wallet'

export type WalletUser = {
  id: string
  name: string
  email: string
  role: string
}

type MutationResult = { ok: boolean; error?: string }

type WalletContextValue = {
  balance: number
  transactions: Transaction[]
  user: WalletUser
  deposit: (amount: number, method?: string) => Promise<MutationResult>
  requestWithdraw: (amount: number, method: string) => Promise<MutationResult>
  refresh: () => Promise<void>
  applySnapshot: (snapshot: WalletSnapshot) => void
}

const WalletContext = createContext<WalletContextValue | null>(null)

type Props = {
  children: React.ReactNode
  initialBalance: number
  initialTransactions: Transaction[]
  user: WalletUser
}

export function WalletProvider({ children, initialBalance, initialTransactions, user }: Props) {
  const [balance, setBalance] = useState(initialBalance)
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)

  const applySnapshot = useCallback((snapshot: WalletSnapshot) => {
    setBalance(snapshot.balance)
    setTransactions(snapshot.transactions)
  }, [])

  const refresh = useCallback(async () => {
    const snapshot = await getWalletSnapshot()
    applySnapshot(snapshot)
  }, [applySnapshot])

  const deposit = useCallback(
    async (amount: number, method = 'PIX'): Promise<MutationResult> => {
      const result = await depositAction(amount, method)
      if (!result.ok) return { ok: false, error: result.error }
      applySnapshot(result.data)
      return { ok: true }
    },
    [applySnapshot],
  )

  const requestWithdraw = useCallback(
    async (amount: number, method: string): Promise<MutationResult> => {
      const result = await withdrawAction(amount, method)
      if (!result.ok) return { ok: false, error: result.error }
      applySnapshot(result.data)
      return { ok: true }
    },
    [applySnapshot],
  )

  const value = useMemo(
    () => ({ balance, transactions, user, deposit, requestWithdraw, refresh, applySnapshot }),
    [balance, transactions, user, deposit, requestWithdraw, refresh, applySnapshot],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) throw new Error('useWallet precisa estar dentro de WalletProvider')
  return context
}

/** Versão que devolve null fora do provider, usada pelo modo demo da arena. */
export function useWalletOptional() {
  return useContext(WalletContext)
}
