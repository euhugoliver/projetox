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
    price: 5,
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

// --- Tipos das linhas reais do banco ---------------------------------------

export type TxType = 'deposito' | 'saque' | 'rodada' | 'premio' | 'bonus'
export type TxStatus = 'concluido' | 'pendente' | 'falhou'

export type Transaction = {
  id: string
  at: string
  type: TxType
  amount: number
  status: TxStatus
  method: string
}

export type RoundOutcome = 'retirada' | 'perda'

export type Round = {
  id: string
  at: string
  game: string
  bet: number
  multiplier: number
  value: number
  outcome: RoundOutcome
}

// --- Recompensas -----------------------------------------------------------

export type RewardId = 'daily' | 'streak' | 'rounds' | 'invite'

export type RewardDefinition = {
  id: RewardId
  title: string
  description: string
  amount: number
  goal: number
}

export type RewardView = {
  id: RewardId
  title: string
  description: string
  amount: number
  progress: number
  goal: number
  claimed: boolean
  claimable: boolean
  claimKey: string
}

export const REWARD_DEFINITIONS: RewardDefinition[] = [
  {
    id: 'daily',
    title: 'Bônus diário',
    description: 'Entre todos os dias e receba um crédito no saldo.',
    amount: 5,
    goal: 1,
  },
  {
    id: 'streak',
    title: 'Sequência de 3 dias',
    description: 'Jogue por três dias seguidos para liberar o bônus extra.',
    amount: 15,
    goal: 3,
  },
  {
    id: 'rounds',
    title: '10 rodadas na semana',
    description: 'Complete dez rodadas nos últimos sete dias.',
    amount: 10,
    goal: 10,
  },
  {
    id: 'invite',
    title: 'Primeiro convite',
    description: 'Convide um amigo que crie a conta com o seu código.',
    amount: 20,
    goal: 1,
  },
]

// --- Skins da cobra --------------------------------------------------------
// Desbloqueadas por rodadas concluídas na conta.

export type Skin = {
  id: string
  name: string
  pattern: string
  color: string
  dark: string
  requirement: number
}

export const SKINS: Skin[] = [
  { id: 'naja', name: 'Naja', pattern: 'Pintas', color: '#38bdf8', dark: '#0369a1', requirement: 0 },
  { id: 'coral', name: 'Coral', pattern: 'Listras', color: '#f97316', dark: '#9a3412', requirement: 0 },
  { id: 'jade', name: 'Jade', pattern: 'Escamas', color: '#34d399', dark: '#065f46', requirement: 0 },
  { id: 'ametista', name: 'Ametista', pattern: 'Ondas', color: '#a855f7', dark: '#6b21a8', requirement: 10 },
  { id: 'ouro', name: 'Ouro', pattern: 'Brilho', color: '#eab308', dark: '#854d0e', requirement: 50 },
  { id: 'rubi', name: 'Rubi', pattern: 'Chamas', color: '#f43f5e', dark: '#9f1239', requirement: 200 },
]

export const DEFAULT_SKIN_ID = 'naja'

export function skinById(id: string | null | undefined): Skin {
  return SKINS.find((skin) => skin.id === id) ?? SKINS[0]
}
