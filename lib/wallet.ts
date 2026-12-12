import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { rewardClaims, rounds, transactions, user as userTable, wallets } from '@/lib/db/schema'
import { BOXES, drawPrize, type BoxId, type BoxPrize, type Round, type Transaction, type TxStatus, type TxType } from '@/lib/app/data'
import { formatDateTime } from '@/lib/format-date'
import { MULT_CAP } from '@/lib/game/constants'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

const MIN_BET_CENTS = 500
const MAX_BET_CENTS = 50_000
const REFERRAL_BONUS_CENTS = 2_000

export function toCents(value: number): number {
  return Math.round(value * 100)
}

export function toReais(cents: number): number {
  return cents / 100
}

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
}

function validBet(amountCents: number): boolean {
  return Number.isInteger(amountCents) && amountCents >= MIN_BET_CENTS && amountCents <= MAX_BET_CENTS
}

/* ------------------------------------------------------------------ leitura */

export async function ensureWallet(userId: string): Promise<void> {
  await db.insert(wallets).values({ userId, balanceCents: 0 }).onConflictDoNothing()
}

export async function getBalanceCents(userId: string): Promise<number> {
  const rows = await db
    .select({ balanceCents: wallets.balanceCents })
    .from(wallets)
    .where(eq(wallets.userId, userId))
    .limit(1)
  return rows[0]?.balanceCents ?? 0
}

export async function listTransactions(userId: string, limit = 60): Promise<Transaction[]> {
  const rows = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(limit)

  return rows.map((row) => ({
    id: row.id,
    at: formatDateTime(row.createdAt),
    type: row.type as TxType,
    amount: toReais(row.amountCents),
    status: row.status as TxStatus,
    method: row.method,
  }))
}

export async function listRounds(userId: string, limit = 60, game?: string): Promise<Round[]> {
  const rows = await db
    .select()
    .from(rounds)
    .where(
      game
        ? and(eq(rounds.userId, userId), eq(rounds.status, 'concluida'), eq(rounds.game, game))
        : and(eq(rounds.userId, userId), eq(rounds.status, 'concluida')),
    )
    .orderBy(desc(rounds.createdAt))
    .limit(limit)

  return rows.map((row) => ({
    id: row.id,
    at: formatDateTime(row.createdAt),
    game: row.game,
    bet: toReais(row.betCents),
    multiplier: row.multiplier,
    value: toReais(row.payoutCents),
    outcome: row.outcome === 'retirada' ? 'retirada' : 'perda',
  }))
}

export async function countRounds(userId: string): Promise<number> {
  const rows = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(rounds)
    .where(and(eq(rounds.userId, userId), eq(rounds.status, 'concluida')))
  return rows[0]?.total ?? 0
}

export async function getBestMultiplier(userId: string): Promise<number> {
  const rows = await db
    .select({ best: sql<number>`coalesce(max(${rounds.multiplier}), 0)::real` })
    .from(rounds)
    .where(and(eq(rounds.userId, userId), eq(rounds.status, 'concluida')))
  return rows[0]?.best ?? 0
}

export async function getAccount(userId: string) {
  const rows = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      phone: userTable.phone,
      role: userTable.role,
      referralCode: userTable.referralCode,
      skin: userTable.skin,
      nickname: userTable.nickname,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .where(eq(userTable.id, userId))
    .limit(1)
  return rows[0] ?? null
}

/* --------------------------------------------------------------- movimentos */

async function credit(tx: Tx, userId: string, amountCents: number): Promise<number> {
  const rows = await tx
    .update(wallets)
    .set({ balanceCents: sql`${wallets.balanceCents} + ${amountCents}`, updatedAt: new Date() })
    .where(eq(wallets.userId, userId))
    .returning({ balanceCents: wallets.balanceCents })
  if (rows.length === 0) throw new Error('Carteira não encontrada')
  return rows[0].balanceCents
}

async function debit(tx: Tx, userId: string, amountCents: number): Promise<number> {
  const rows = await tx
    .update(wallets)
    .set({ balanceCents: sql`${wallets.balanceCents} - ${amountCents}`, updatedAt: new Date() })
    .where(and(eq(wallets.userId, userId), gte(wallets.balanceCents, amountCents)))
    .returning({ balanceCents: wallets.balanceCents })
  if (rows.length === 0) throw new Error('Saldo insuficiente')
  return rows[0].balanceCents
}

async function recordTransaction(
  tx: Tx,
  userId: string,
  type: TxType,
  amountCents: number,
  status: TxStatus,
  method: string,
): Promise<void> {
  await tx.insert(transactions).values({
    id: newId('tx'),
    userId,
    type,
    amountCents,
    status,
    method,
  })
}

/**
 * Paga o bônus de indicação na primeira rodada concluída do convidado.
 * Só roda uma vez por conta, controlado por `referralRewardedAt`.
 */
async function maybePayReferral(tx: Tx, userId: string): Promise<void> {
  const rows = await tx
    .select({ referredBy: userTable.referredBy, rewardedAt: userTable.referralRewardedAt })
    .from(userTable)
    .where(eq(userTable.id, userId))
    .limit(1)

  const me = rows[0]
  if (!me?.referredBy || me.rewardedAt) return

  const referrer = await tx
    .select({ id: userTable.id })
    .from(userTable)
    .where(eq(userTable.referralCode, me.referredBy))
    .limit(1)
  if (referrer.length === 0) return

  const referrerId = referrer[0].id
  await credit(tx, userId, REFERRAL_BONUS_CENTS)
  await credit(tx, referrerId, REFERRAL_BONUS_CENTS)
  await recordTransaction(tx, userId, 'bonus', REFERRAL_BONUS_CENTS, 'concluido', 'Bônus de indicação')
  await recordTransaction(tx, referrerId, 'bonus', REFERRAL_BONUS_CENTS, 'concluido', 'Bônus de indicação')
  await tx.update(userTable).set({ referralRewardedAt: new Date() }).where(eq(userTable.id, userId))
}

export async function deposit(userId: string, amountReais: number, method = 'PIX'): Promise<void> {
  const amountCents = toCents(amountReais)
  if (!Number.isFinite(amountCents) || amountCents <= 0) throw new Error('Valor inválido')

  await db.transaction(async (tx) => {
    await credit(tx, userId, amountCents)
    await recordTransaction(tx, userId, 'deposito', amountCents, 'concluido', method)
  })
}

export async function requestWithdraw(userId: string, amountReais: number, method = 'PIX'): Promise<void> {
  const amountCents = toCents(amountReais)
  if (!Number.isFinite(amountCents) || amountCents <= 0) throw new Error('Valor inválido')

  await db.transaction(async (tx) => {
    await debit(tx, userId, amountCents)
    await recordTransaction(tx, userId, 'saque', amountCents, 'pendente', method)
  })
}

export async function creditBonus(userId: string, amountReais: number, label: string): Promise<void> {
  const amountCents = toCents(amountReais)
  if (!Number.isFinite(amountCents) || amountCents <= 0) throw new Error('Valor inválido')

  await db.transaction(async (tx) => {
    await credit(tx, userId, amountCents)
    await recordTransaction(tx, userId, 'bonus', amountCents, 'concluido', label)
  })
}

/* -------------------------------------------------------------------- jogos */

export async function playBox(
  userId: string,
  boxId: BoxId,
  entryReais: number,
): Promise<{ prize: BoxPrize; payoutCents: number }> {
  const box = BOXES.find((item) => item.id === boxId)
  if (!box) throw new Error('Caixa inválida')

  const entryCents = toCents(entryReais)
  if (!validBet(entryCents)) throw new Error('Entrada inválida')

  const prize = drawPrize(box)
  const payoutCents = Math.round(entryCents * prize.multiplier)

  await db.transaction(async (tx) => {
    await debit(tx, userId, entryCents)
    if (payoutCents > 0) await credit(tx, userId, payoutCents)

    await tx.insert(rounds).values({
      id: newId('rd'),
      userId,
      game: `caixas:${box.id}`,
      betCents: entryCents,
      multiplier: prize.multiplier,
      payoutCents,
      outcome: payoutCents >= entryCents ? 'retirada' : 'perda',
      status: 'concluida',
      settledAt: new Date(),
    })

    await recordTransaction(tx, userId, 'rodada', entryCents, 'concluido', `Caixa ${box.name}`)
    if (payoutCents > 0) {
      await recordTransaction(tx, userId, 'premio', payoutCents, 'concluido', `Prêmio da caixa ${box.name}`)
    }
    await maybePayReferral(tx, userId)
  })

  return { prize, payoutCents }
}

export async function startSnakeRound(userId: string, betReais: number): Promise<string> {
  const betCents = toCents(betReais)
  if (!validBet(betCents)) throw new Error('Entrada inválida')

  const roundId = newId('rd')
  await db.transaction(async (tx) => {
    await debit(tx, userId, betCents)
    await tx.insert(rounds).values({
      id: roundId,
      userId,
      game: 'arena',
      betCents,
      multiplier: 0,
      payoutCents: 0,
      outcome: 'perda',
      status: 'aberta',
    })
  })
  return roundId
}

export async function settleSnakeRound(
  userId: string,
  roundId: string,
  multiplier: number,
): Promise<{ payoutCents: number; multiplier: number }> {
  const safe = Number.isFinite(multiplier) ? multiplier : 0
  const clamped = Math.min(MULT_CAP, Math.max(0, safe))

  return db.transaction(async (tx) => {
    const updated = await tx
      .update(rounds)
      .set({
        multiplier: clamped,
        outcome: clamped >= 1 ? 'retirada' : 'perda',
        status: 'concluida',
        settledAt: new Date(),
      })
      .where(and(eq(rounds.id, roundId), eq(rounds.userId, userId), eq(rounds.status, 'aberta')))
      .returning({ betCents: rounds.betCents })

    if (updated.length === 0) throw new Error('Rodada não encontrada')

    const betCents = updated[0].betCents
    const payoutCents = Math.round(betCents * clamped)

    if (payoutCents > 0) await credit(tx, userId, payoutCents)
    await tx
      .update(rounds)
      .set({ payoutCents })
      .where(eq(rounds.id, roundId))

    await recordTransaction(tx, userId, 'rodada', betCents, 'concluido', 'Arena Snake')
    if (payoutCents > 0) {
      await recordTransaction(tx, userId, 'premio', payoutCents, 'concluido', 'Retirada da arena')
    }
    await maybePayReferral(tx, userId)

    return { payoutCents, multiplier: clamped }
  })
}

/* --------------------------------------------------------------- recompensas */

export async function listRewardClaims(userId: string): Promise<{ rewardId: string; createdAt: Date }[]> {
  return db
    .select({ rewardId: rewardClaims.rewardId, createdAt: rewardClaims.createdAt })
    .from(rewardClaims)
    .where(eq(rewardClaims.userId, userId))
}

export async function claimReward(
  userId: string,
  claimKey: string,
  amountReais: number,
  label: string,
): Promise<void> {
  const amountCents = toCents(amountReais)
  if (!Number.isFinite(amountCents) || amountCents <= 0) throw new Error('Valor inválido')

  await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(rewardClaims)
      .values({ id: newId('rc'), userId, rewardId: claimKey, amountCents })
      .onConflictDoNothing()
      .returning({ id: rewardClaims.id })

    if (inserted.length === 0) throw new Error('Recompensa já resgatada')

    await credit(tx, userId, amountCents)
    await recordTransaction(tx, userId, 'bonus', amountCents, 'concluido', label)
  })
}

export async function countRoundsSince(userId: string, since: Date): Promise<number> {
  const rows = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(rounds)
    .where(and(eq(rounds.userId, userId), eq(rounds.status, 'concluida'), gte(rounds.createdAt, since)))
  return rows[0]?.total ?? 0
}

export async function listRoundDaysSince(userId: string, since: Date): Promise<Date[]> {
  const rows = await db
    .select({ createdAt: rounds.createdAt })
    .from(rounds)
    .where(and(eq(rounds.userId, userId), eq(rounds.status, 'concluida'), gte(rounds.createdAt, since)))
  return rows.map((row) => row.createdAt)
}

export async function countReferrals(referralCode: string): Promise<number> {
  const rows = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(userTable)
    .where(eq(userTable.referredBy, referralCode))
  return rows[0]?.total ?? 0
}

export async function listReferrals(referralCode: string) {
  return db
    .select({
      id: userTable.id,
      name: userTable.name,
      createdAt: userTable.createdAt,
      rewardedAt: userTable.referralRewardedAt,
    })
    .from(userTable)
    .where(eq(userTable.referredBy, referralCode))
    .orderBy(desc(userTable.createdAt))
}

export async function setSkin(userId: string, skinId: string): Promise<void> {
  await db.update(userTable).set({ skin: skinId, updatedAt: new Date() }).where(eq(userTable.id, userId))
}

export async function setNickname(userId: string, nickname: string): Promise<void> {
  await db.update(userTable).set({ nickname, updatedAt: new Date() }).where(eq(userTable.id, userId))
}

export async function updateProfile(userId: string, name: string, phone: string): Promise<void> {
  await db
    .update(userTable)
    .set({ name, phone: phone.length > 0 ? phone : null, updatedAt: new Date() })
    .where(eq(userTable.id, userId))
}
