import { and, desc, eq, gte, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { rounds, transactions, user as userTable, wallets } from '@/lib/db/schema'
import { dayKey, formatDateTime } from '@/lib/format-date'
import { toReais } from '@/lib/wallet'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAY = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export type AdminUserRow = {
  id: string
  name: string
  email: string
  joinedAt: string
  status: 'ativo' | 'pendente'
  balance: number
  deposited: number
  rounds: number
}

export type PendingWithdrawal = {
  id: string
  user: string
  amount: number
  method: string
  requestedAt: string
}

export type RevenuePoint = { label: string; deposits: number; withdrawals: number }

export type AdminOverview = {
  userCount: number
  totalBalance: number
  deposits: number
  withdrawals: number
  roundsToday: number
  pendingCount: number
  pendingTotal: number
  series: RevenuePoint[]
  users: AdminUserRow[]
  pending: PendingWithdrawal[]
  recent: { id: string; type: string; amount: number; status: string; method: string; at: string; user: string }[]
}

export async function isAdmin(userId: string): Promise<boolean> {
  const rows = await db
    .select({ role: userTable.role })
    .from(userTable)
    .where(eq(userTable.id, userId))
    .limit(1)
  return rows[0]?.role === 'admin'
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS)
  const todayStart = new Date(`${dayKey(now)}T00:00:00-03:00`)

  const [userCountRows, balanceRows, depositRows, withdrawRows, roundsTodayRows, weekTx, userRows, depositByUser, roundsByUser, pendingRows, recentRows] =
    await Promise.all([
      db.select({ total: sql<number>`count(*)::int` }).from(userTable),
      db.select({ total: sql<number>`coalesce(sum(${wallets.balanceCents}), 0)::int` }).from(wallets),
      db
        .select({ total: sql<number>`coalesce(sum(${transactions.amountCents}), 0)::int` })
        .from(transactions)
        .where(and(eq(transactions.type, 'deposito'), eq(transactions.status, 'concluido'))),
      db
        .select({ total: sql<number>`coalesce(sum(${transactions.amountCents}), 0)::int` })
        .from(transactions)
        .where(and(eq(transactions.type, 'saque'), eq(transactions.status, 'concluido'))),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(rounds)
        .where(and(eq(rounds.status, 'concluida'), gte(rounds.createdAt, todayStart))),
      db
        .select({ type: transactions.type, amountCents: transactions.amountCents, status: transactions.status, createdAt: transactions.createdAt })
        .from(transactions)
        .where(gte(transactions.createdAt, weekAgo)),
      db
        .select({
          id: userTable.id,
          name: userTable.name,
          email: userTable.email,
          createdAt: userTable.createdAt,
          balanceCents: wallets.balanceCents,
        })
        .from(userTable)
        .leftJoin(wallets, eq(wallets.userId, userTable.id))
        .orderBy(desc(userTable.createdAt))
        .limit(100),
      db
        .select({ userId: transactions.userId, total: sql<number>`coalesce(sum(${transactions.amountCents}), 0)::int` })
        .from(transactions)
        .where(and(eq(transactions.type, 'deposito'), eq(transactions.status, 'concluido')))
        .groupBy(transactions.userId),
      db
        .select({ userId: rounds.userId, total: sql<number>`count(*)::int` })
        .from(rounds)
        .where(eq(rounds.status, 'concluida'))
        .groupBy(rounds.userId),
      db
        .select({
          id: transactions.id,
          amountCents: transactions.amountCents,
          method: transactions.method,
          createdAt: transactions.createdAt,
          userName: userTable.name,
        })
        .from(transactions)
        .leftJoin(userTable, eq(userTable.id, transactions.userId))
        .where(and(eq(transactions.type, 'saque'), eq(transactions.status, 'pendente')))
        .orderBy(desc(transactions.createdAt))
        .limit(50),
      db
        .select({
          id: transactions.id,
          type: transactions.type,
          amountCents: transactions.amountCents,
          status: transactions.status,
          method: transactions.method,
          createdAt: transactions.createdAt,
          userName: userTable.name,
        })
        .from(transactions)
        .leftJoin(userTable, eq(userTable.id, transactions.userId))
        .orderBy(desc(transactions.createdAt))
        .limit(20),
    ])

  const depositedMap = new Map(depositByUser.map((row) => [row.userId, row.total]))
  const roundsMap = new Map(roundsByUser.map((row) => [row.userId, row.total]))

  const users: AdminUserRow[] = userRows.map((row) => {
    const totalRounds = roundsMap.get(row.id) ?? 0
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      joinedAt: formatDateTime(row.createdAt),
      status: totalRounds > 0 ? 'ativo' : 'pendente',
      balance: toReais(row.balanceCents ?? 0),
      deposited: toReais(depositedMap.get(row.id) ?? 0),
      rounds: totalRounds,
    }
  })

  const buckets = new Map<string, RevenuePoint>()
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(now.getTime() - index * DAY_MS)
    const key = dayKey(date)
    buckets.set(key, { label: WEEKDAY[date.getDay()], deposits: 0, withdrawals: 0 })
  }

  for (const row of weekTx) {
    if (row.status !== 'concluido') continue
    const bucket = buckets.get(dayKey(row.createdAt))
    if (!bucket) continue
    if (row.type === 'deposito') bucket.deposits += toReais(row.amountCents)
    if (row.type === 'saque') bucket.withdrawals += toReais(row.amountCents)
  }

  const pending: PendingWithdrawal[] = pendingRows.map((row) => ({
    id: row.id,
    user: row.userName ?? 'Conta removida',
    amount: toReais(row.amountCents),
    method: row.method,
    requestedAt: formatDateTime(row.createdAt),
  }))

  return {
    userCount: userCountRows[0]?.total ?? 0,
    totalBalance: toReais(balanceRows[0]?.total ?? 0),
    deposits: toReais(depositRows[0]?.total ?? 0),
    withdrawals: toReais(withdrawRows[0]?.total ?? 0),
    roundsToday: roundsTodayRows[0]?.total ?? 0,
    pendingCount: pending.length,
    pendingTotal: pending.reduce((total, item) => total + item.amount, 0),
    series: [...buckets.values()],
    users,
    pending,
    recent: recentRows.map((row) => ({
      id: row.id,
      type: row.type,
      amount: toReais(row.amountCents),
      status: row.status,
      method: row.method,
      at: formatDateTime(row.createdAt),
      user: row.userName ?? 'Conta removida',
    })),
  }
}

export async function resolveWithdrawal(id: string, approve: boolean): Promise<void> {
  await db.transaction(async (tx) => {
    const rows = await tx
      .update(transactions)
      .set({ status: approve ? 'concluido' : 'falhou' })
      .where(and(eq(transactions.id, id), eq(transactions.type, 'saque'), eq(transactions.status, 'pendente')))
      .returning({ userId: transactions.userId, amountCents: transactions.amountCents })

    if (rows.length === 0) throw new Error('Saque não encontrado ou já analisado')

    if (!approve) {
      await tx
        .update(wallets)
        .set({ balanceCents: sql`${wallets.balanceCents} + ${rows[0].amountCents}`, updatedAt: new Date() })
        .where(eq(wallets.userId, rows[0].userId))
    }
  })
}
