'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { TRANSACTIONS, type Transaction, type TxType } from '@/lib/app/data'

type WalletContextValue = {
  balance: number
  transactions: Transaction[]
  deposit: (amount: number, method?: string) => void
  requestWithdraw: (amount: number) => boolean
  spend: (amount: number, label: string) => boolean
  credit: (amount: number, label: string) => void
}

const WalletContext = createContext<WalletContextValue | null>(null)

let sequence = 0

function makeTransaction(type: TxType, amount: number, method: string, status: Transaction['status']): Transaction {
  sequence += 1
  return {
    id: `tx-local-${sequence}`,
    at: 'agora',
    type,
    amount,
    status,
    method,
  }
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>(TRANSACTIONS)

  const push = useCallback((transaction: Transaction) => {
    setTransactions((current) => [transaction, ...current])
  }, [])

  const deposit = useCallback(
    (amount: number, method = 'PIX') => {
      if (!Number.isFinite(amount) || amount <= 0) return
      setBalance((current) => current + amount)
      push(makeTransaction('deposito', amount, method, 'concluido'))
    },
    [push],
  )

  const requestWithdraw = useCallback(
    (amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0 || amount > balance) return false
      setBalance((current) => current - amount)
      push(makeTransaction('saque', amount, 'PIX', 'pendente'))
      return true
    },
    [balance, push],
  )

  const spend = useCallback(
    (amount: number, label: string) => {
      if (!Number.isFinite(amount) || amount <= 0 || amount > balance) return false
      setBalance((current) => current - amount)
      push(makeTransaction('rodada', amount, label, 'concluido'))
      return true
    },
    [balance, push],
  )

  const credit = useCallback(
    (amount: number, label: string) => {
      if (!Number.isFinite(amount) || amount <= 0) return
      setBalance((current) => current + amount)
      push(makeTransaction('bonus', amount, label, 'concluido'))
    },
    [push],
  )

  const value = useMemo(
    () => ({ balance, transactions, deposit, requestWithdraw, spend, credit }),
    [balance, transactions, deposit, requestWithdraw, spend, credit],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) throw new Error('useWallet precisa estar dentro de WalletProvider')
  return context
}
