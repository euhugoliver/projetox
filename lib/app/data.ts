export type BoxId = 'ovo' | 'ninho' | 'toca'

export type BoxPrize = {
  multiplier: number
  chance: number
}

export type Box = {
  id: BoxId
  name: string
  tagline: string
  price: number
  maxMultiplier: number
  accent: 'gold' | 'brand' | 'positive'
  prizes: BoxPrize[]
}

export const BOXES: Box[] = [
  {
    id: 'ovo',
    name: 'Ovo',
    tagline: 'Entrada rápida',
    price: 2,
    maxMultiplier: 25,
    accent: 'gold',
    prizes: [
      { multiplier: 0.2, chance: 40 },
      { multiplier: 0.5, chance: 25 },
      { multiplier: 1, chance: 17 },
      { multiplier: 2, chance: 10 },
      { multiplier: 3, chance: 5 },
      { multiplier: 5, chance: 2 },
      { multiplier: 10, chance: 0.8 },
      { multiplier: 25, chance: 0.2 },
    ],
  },
  {
    id: 'ninho',
    name: 'Ninho',
    tagline: 'Meio de campo',
    price: 10,
    maxMultiplier: 100,
    accent: 'brand',
    prizes: [
      { multiplier: 0.2, chance: 43.5 },
      { multiplier: 0.5, chance: 25 },
      { multiplier: 1, chance: 16 },
      { multiplier: 2, chance: 8.5 },
      { multiplier: 3, chance: 4 },
      { multiplier: 5, chance: 2 },
      { multiplier: 10, chance: 0.7 },
      { multiplier: 25, chance: 0.25 },
      { multiplier: 100, chance: 0.05 },
    ],
  },
  {
    id: 'toca',
    name: 'Toca',
    tagline: 'Alto risco',
    price: 50,
    maxMultiplier: 500,
    accent: 'positive',
    prizes: [
      { multiplier: 0.2, chance: 45.05 },
      { multiplier: 0.5, chance: 25 },
      { multiplier: 1, chance: 15 },
      { multiplier: 2, chance: 8 },
      { multiplier: 3, chance: 4 },
      { multiplier: 5, chance: 2 },
      { multiplier: 10, chance: 0.6 },
      { multiplier: 25, chance: 0.3 },
      { multiplier: 100, chance: 0.05 },
      { multiplier: 500, chance: 0.005 },
    ],
  },
]

export function boxRtp(box: Box): number {
  return box.prizes.reduce((total, prize) => total + (prize.chance / 100) * prize.multiplier, 0)
}

export function drawPrize(box: Box): BoxPrize {
  const roll = Math.random() * 100
  let cursor = 0
  for (const prize of box.prizes) {
    cursor += prize.chance
    if (roll <= cursor) return prize
  }
  return box.prizes[0]
}

export type Round = {
  id: string
  at: string
  bet: number
  multiplier: number
  value: number
  outcome: 'retirada' | 'perda'
}

export const ROUNDS: Round[] = [
  { id: 'r-1042', at: '10 dez · 09:41', bet: 2, multiplier: 3, value: 6, outcome: 'retirada' },
  { id: 'r-1041', at: '10 dez · 09:32', bet: 2, multiplier: 0, value: 0, outcome: 'perda' },
  { id: 'r-1040', at: '10 dez · 09:18', bet: 5, multiplier: 1.8, value: 9, outcome: 'retirada' },
  { id: 'r-1039', at: '09 dez · 22:04', bet: 2, multiplier: 0, value: 0, outcome: 'perda' },
  { id: 'r-1038', at: '09 dez · 21:47', bet: 10, multiplier: 2.4, value: 24, outcome: 'retirada' },
  { id: 'r-1037', at: '09 dez · 20:12', bet: 2, multiplier: 0, value: 0, outcome: 'perda' },
  { id: 'r-1036', at: '09 dez · 19:58', bet: 2, multiplier: 1.2, value: 2.4, outcome: 'retirada' },
  { id: 'r-1035', at: '08 dez · 18:30', bet: 5, multiplier: 0, value: 0, outcome: 'perda' },
]

export type TxType = 'deposito' | 'saque' | 'rodada' | 'bonus'
export type TxStatus = 'concluido' | 'pendente' | 'falhou'

export type Transaction = {
  id: string
  at: string
  type: TxType
  amount: number
  status: TxStatus
  method: string
}

export const TRANSACTIONS: Transaction[] = [
  { id: 'tx-8841', at: '10 dez · 09:12', type: 'deposito', amount: 50, status: 'concluido', method: 'PIX' },
  { id: 'tx-8840', at: '09 dez · 23:40', type: 'saque', amount: 120, status: 'pendente', method: 'PIX' },
  { id: 'tx-8839', at: '09 dez · 12:00', type: 'bonus', amount: 5, status: 'concluido', method: 'Bônus diário' },
  { id: 'tx-8838', at: '08 dez · 15:20', type: 'deposito', amount: 100, status: 'concluido', method: 'PIX' },
  { id: 'tx-8837', at: '07 dez · 11:05', type: 'saque', amount: 80, status: 'concluido', method: 'PIX' },
  { id: 'tx-8836', at: '06 dez · 19:44', type: 'deposito', amount: 30, status: 'falhou', method: 'Cartão' },
]

export type AdminUser = {
  id: string
  name: string
  email: string
  joinedAt: string
  status: 'ativo' | 'pendente' | 'bloqueado'
  balance: number
  deposited: number
  rounds: number
}

export const ADMIN_USERS: AdminUser[] = [
  { id: 'u-2041', name: 'Ana Ribeiro', email: 'ana.ribeiro@email.com', joinedAt: '02 dez', status: 'ativo', balance: 42.5, deposited: 250, rounds: 38 },
  { id: 'u-2040', name: 'Bruno Lima', email: 'bruno.lima@email.com', joinedAt: '03 dez', status: 'ativo', balance: 0, deposited: 120, rounds: 12 },
  { id: 'u-2039', name: 'Carla Souza', email: 'carla.souza@email.com', joinedAt: '05 dez', status: 'pendente', balance: 0, deposited: 0, rounds: 0 },
  { id: 'u-2038', name: 'Diego Martins', email: 'diego.martins@email.com', joinedAt: '28 nov', status: 'ativo', balance: 310.2, deposited: 1200, rounds: 210 },
  { id: 'u-2037', name: 'Elisa Prado', email: 'elisa.prado@email.com', joinedAt: '27 nov', status: 'bloqueado', balance: 12, deposited: 80, rounds: 9 },
  { id: 'u-2036', name: 'Felipe Nunes', email: 'felipe.nunes@email.com', joinedAt: '26 nov', status: 'ativo', balance: 8.4, deposited: 60, rounds: 5 },
]

export const REVENUE_SERIES = [
  { label: 'Qui', deposits: 1840, withdrawals: 1120 },
  { label: 'Sex', deposits: 2260, withdrawals: 1480 },
  { label: 'Sáb', deposits: 3120, withdrawals: 2010 },
  { label: 'Dom', deposits: 2740, withdrawals: 1890 },
  { label: 'Seg', deposits: 1980, withdrawals: 1340 },
  { label: 'Ter', deposits: 2410, withdrawals: 1520 },
  { label: 'Qua', deposits: 2860, withdrawals: 1710 },
]

export const PENDING_WITHDRAWALS = [
  { id: 'wd-5521', user: 'Ana Ribeiro', amount: 120, method: 'PIX', requestedAt: '09 dez · 23:40' },
  { id: 'wd-5520', user: 'Diego Martins', amount: 480, method: 'PIX', requestedAt: '09 dez · 21:12' },
  { id: 'wd-5519', user: 'Felipe Nunes', amount: 65, method: 'PIX', requestedAt: '09 dez · 18:03' },
]

export type Reward = {
  id: string
  title: string
  description: string
  amount: number
  requirement: string
  progress: number
  goal: number
  claimed: boolean
}

export const REWARDS: Reward[] = [
  { id: 'daily', title: 'Bônus diário', description: 'Entre todos os dias e receba um crédito de treino.', amount: 5, requirement: 'Disponível hoje', progress: 1, goal: 1, claimed: false },
  { id: 'streak', title: 'Sequência de 3 dias', description: 'Jogue por três dias seguidos para liberar o bônus extra.', amount: 15, requirement: '2 de 3 dias', progress: 2, goal: 3, claimed: false },
  { id: 'rounds', title: '10 rodadas na semana', description: 'Complete dez rodadas até domingo.', amount: 10, requirement: '6 de 10 rodadas', progress: 6, goal: 10, claimed: false },
  { id: 'invite', title: 'Primeiro convite', description: 'Convide um amigo que crie a conta.', amount: 20, requirement: '0 de 1 convite', progress: 0, goal: 1, claimed: false },
]

export const SKINS = [
  { id: 'naja', name: 'Naja', color: '#38bdf8', dark: '#0369a1', unlocked: true },
  { id: 'coral', name: 'Coral', color: '#f97316', dark: '#9a3412', unlocked: true },
  { id: 'jade', name: 'Jade', color: '#34d399', dark: '#065f46', unlocked: true },
  { id: 'ametista', name: 'Ametista', color: '#a855f7', dark: '#6b21a8', unlocked: false },
  { id: 'ouro', name: 'Ouro', color: '#eab308', dark: '#854d0e', unlocked: false },
  { id: 'rubi', name: 'Rubi', color: '#f43f5e', dark: '#9f1239', unlocked: false },
]

export const REFERRALS = [
  { id: 'ref-1', name: 'Marcos A.', joinedAt: '08 dez', status: 'ativo', earned: 20 },
  { id: 'ref-2', name: 'Juliana P.', joinedAt: '06 dez', status: 'pendente', earned: 0 },
  { id: 'ref-3', name: 'Rafael T.', joinedAt: '02 dez', status: 'ativo', earned: 20 },
]

export const CASINO_GAMES = [
  { id: 'caixas', name: 'Caixas surpresa', description: 'Abra caixas e descubra multiplicadores de até 500×.', href: '/caixas', status: 'disponivel' as const },
  { id: 'roleta', name: 'Roleta', description: 'Gire e multiplique em segundos.', href: '/cassino', status: 'breve' as const },
  { id: 'crash', name: 'Crash', description: 'Saia antes da curva quebrar.', href: '/cassino', status: 'breve' as const },
  { id: 'raspadinha', name: 'Raspadinha', description: 'Raspe e encontre três símbolos iguais.', href: '/cassino', status: 'breve' as const },
]
