'use server'

import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import type { ActionResult, WalletSnapshot } from '@/lib/action-result'
import type { BoxId, BoxPrize } from '@/lib/app/data'
import * as wallet from '@/lib/wallet'

async function requireUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Sessão expirada. Entre novamente.')
  return session.user.id
}

function fail(error: unknown): { ok: false; error: string } {
  console.error('[v0] ação de jogo falhou:', error)
  const message = error instanceof Error ? error.message : 'Não foi possível concluir a rodada'
  return { ok: false, error: message }
}

async function snapshot(userId: string): Promise<WalletSnapshot> {
  const [balanceCents, transactions] = await Promise.all([
    wallet.getBalanceCents(userId),
    wallet.listTransactions(userId),
  ])
  return { balance: wallet.toReais(balanceCents), transactions }
}

export async function playBoxAction(
  boxId: BoxId,
  entry: number,
): Promise<ActionResult<{ snapshot: WalletSnapshot; prize: BoxPrize }>> {
  try {
    const userId = await requireUserId()
    const { prize } = await wallet.playBox(userId, boxId, entry)
    return { ok: true, data: { snapshot: await snapshot(userId), prize } }
  } catch (error) {
    return fail(error)
  }
}

export async function startSnakeRoundAction(
  bet: number,
): Promise<ActionResult<{ roundId: string; snapshot: WalletSnapshot }>> {
  try {
    const userId = await requireUserId()
    const roundId = await wallet.startSnakeRound(userId, bet)
    return { ok: true, data: { roundId, snapshot: await snapshot(userId) } }
  } catch (error) {
    return fail(error)
  }
}

export async function settleSnakeRoundAction(
  roundId: string,
  multiplier: number,
): Promise<ActionResult<{ snapshot: WalletSnapshot; payout: number; multiplier: number }>> {
  try {
    const userId = await requireUserId()
    const result = await wallet.settleSnakeRound(userId, roundId, multiplier)
    return {
      ok: true,
      data: {
        snapshot: await snapshot(userId),
        payout: wallet.toReais(result.payoutCents),
        multiplier: result.multiplier,
      },
    }
  } catch (error) {
    return fail(error)
  }
}
