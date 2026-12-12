import type { Transaction } from '@/lib/app/data'

export type WalletSnapshot = {
  balance: number
  transactions: Transaction[]
}

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string }
