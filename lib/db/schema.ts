import { boolean, integer, pgTable, real, text, timestamp } from 'drizzle-orm/pg-core'

// --- Tabelas exigidas pelo Better Auth -------------------------------------
// Os nomes das colunas são camelCase para casar com o padrão do Better Auth.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  role: text('role').notNull().default('player'),
  phone: text('phone'),
  referralCode: text('referralCode'),
  referredBy: text('referredBy'),
  referralRewardedAt: timestamp('referralRewardedAt'),
  skin: text('skin'),
  nickname: text('nickname'),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- Tabelas do jogo -------------------------------------------------------
// Cada linha pertence a um jogador e é sempre filtrada pelo userId da sessão.

export const wallets = pgTable('wallets', {
  userId: text('userId').primaryKey(),
  balanceCents: integer('balanceCents').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const transactions = pgTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  type: text('type').notNull(),
  amountCents: integer('amountCents').notNull(),
  status: text('status').notNull(),
  method: text('method').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const rounds = pgTable('rounds', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  game: text('game').notNull(),
  betCents: integer('betCents').notNull(),
  multiplier: real('multiplier').notNull().default(0),
  payoutCents: integer('payoutCents').notNull().default(0),
  outcome: text('outcome').notNull(),
  status: text('status').notNull().default('concluida'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  settledAt: timestamp('settledAt'),
})

export const rewardClaims = pgTable('reward_claims', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  rewardId: text('rewardId').notNull(),
  amountCents: integer('amountCents').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
