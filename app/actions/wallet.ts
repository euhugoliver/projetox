'use server'

import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import type { ActionResult, WalletSnapshot } from '@/lib/action-result'
import type { RewardId, RewardView } from '@/lib/app/data'
import { getRewards } from '@/lib/rewards'
import * as wallet from '@/lib/wallet'

async function requireUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Sessão expirada. Entre novamente.')
  return session.user.id
}

function fail(error: unknown): { ok: false; error: string } {
  console.error('[v0] ação de carteira falhou:', error)
  const message = error instanceof Error ? error.message : 'Não foi possível concluir a operação'
  return { ok: false, error: message }
}

async function snapshot(userId: string): Promise<WalletSnapshot> {
  const [balanceCents, transactions] = await Promise.all([
    wallet.getBalanceCents(userId),
    wallet.listTransactions(userId),
  ])
  return { balance: wallet.toReais(balanceCents), transactions }
}

export async function getWalletSnapshot(): Promise<WalletSnapshot> {
  const userId = await requireUserId()
  return snapshot(userId)
}

export async function depositAction(amount: number, method: string): Promise<ActionResult<WalletSnapshot>> {
  try {
    const userId = await requireUserId()
    await wallet.deposit(userId, amount, method)
    return { ok: true, data: await snapshot(userId) }
  } catch (error) {
    return fail(error)
  }
}

export async function withdrawAction(amount: number, method: string): Promise<ActionResult<WalletSnapshot>> {
  try {
    const userId = await requireUserId()
    await wallet.requestWithdraw(userId, amount, method)
    return { ok: true, data: await snapshot(userId) }
  } catch (error) {
    return fail(error)
  }
}

export async function getRewardsAction(): Promise<RewardView[]> {
  const userId = await requireUserId()
  const account = await wallet.getAccount(userId)
  return getRewards(userId, account?.referralCode ?? null)
}

export async function claimRewardAction(
  rewardId: RewardId,
): Promise<ActionResult<{ snapshot: WalletSnapshot; rewards: RewardView[] }>> {
  try {
    const userId = await requireUserId()
    const account = await wallet.getAccount(userId)
    const rewards = await getRewards(userId, account?.referralCode ?? null)
    const target = rewards.find((reward) => reward.id === rewardId)

    if (!target) return { ok: false, error: 'Recompensa não encontrada' }
    if (!target.claimable) return { ok: false, error: 'Recompensa indisponível no momento' }

    await wallet.claimReward(userId, target.claimKey, target.amount, target.title)

    const [nextSnapshot, nextRewards] = await Promise.all([
      snapshot(userId),
      getRewards(userId, account?.referralCode ?? null),
    ])
    return { ok: true, data: { snapshot: nextSnapshot, rewards: nextRewards } }
  } catch (error) {
    return fail(error)
  }
}

export async function updateProfileAction(name: string, phone: string): Promise<ActionResult<null>> {
  try {
    const userId = await requireUserId()
    const cleanName = name.trim()
    if (cleanName.length < 3) return { ok: false, error: 'Informe seu nome completo' }
    if (cleanName.length > 80) return { ok: false, error: 'Nome muito longo' }

    const digits = phone.replace(/\D/g, '')
    if (digits.length > 0 && digits.length < 10) return { ok: false, error: 'Informe um telefone com DDD' }

    await wallet.updateProfile(userId, cleanName, phone.trim())
    return { ok: true, data: null }
  } catch (error) {
    return fail(error)
  }
}

const NICKNAME_PATTERN = /^[A-Za-z0-9_.-]{3,16}$/

export async function setNicknameAction(nickname: string): Promise<ActionResult<null>> {
  try {
    const userId = await requireUserId()
    const clean = nickname.trim()
    if (!NICKNAME_PATTERN.test(clean)) {
      return { ok: false, error: 'Use de 3 a 16 caracteres: letras, números, _ . -' }
    }

    await wallet.setNickname(userId, clean)
    return { ok: true, data: null }
  } catch (error) {
    return fail(error)
  }
}

export async function setSkinAction(skinId: string): Promise<ActionResult<null>> {
  try {
    const userId = await requireUserId()
    const { SKINS } = await import('@/lib/app/data')
    const skin = SKINS.find((item) => item.id === skinId)
    if (!skin) return { ok: false, error: 'Skin inválida' }

    const total = await wallet.countRounds(userId)
    if (total < skin.requirement) return { ok: false, error: 'Skin ainda bloqueada' }

    await wallet.setSkin(userId, skin.id)
    return { ok: true, data: null }
  } catch (error) {
    return fail(error)
  }
}
