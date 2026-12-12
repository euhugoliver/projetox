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
      { multiplier: 0, chance: 50 },
      { multiplier: 0.2, chance: 20 },
      { multiplier: 0.5, chance: 12.5 },
      { multiplier: 1, chance: 8.5 },
      { multiplier: 2, chance: 5 },
      { multiplier: 3, chance: 2.5 },
      { multiplier: 5, chance: 1 },
      { multiplier: 10, chance: 0.4 },
      { multiplier: 25, chance: 0.1 },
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
      { multiplier: 0, chance: 50 },
      { multiplier: 0.2, chance: 21.75 },
      { multiplier: 0.5, chance: 12.5 },
      { multiplier: 1, chance: 8 },
      { multiplier: 2, chance: 4.25 },
      { multiplier: 3, chance: 2 },
      { multiplier: 5, chance: 1 },
      { multiplier: 10, chance: 0.35 },
      { multiplier: 25, chance: 0.125 },
      { multiplier: 100, chance: 0.025 },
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
      { multiplier: 0, chance: 50 },
      { multiplier: 0.2, chance: 22.5225 },
      { multiplier: 0.5, chance: 12.5 },
      { multiplier: 1, chance: 7.5 },
      { multiplier: 2, chance: 4 },
      { multiplier: 3, chance: 2 },
      { multiplier: 5, chance: 1 },
      { multiplier: 10, chance: 0.3 },
      { multiplier: 25, chance: 0.15 },
      { multiplier: 100, chance: 0.025 },
      { multiplier: 500, chance: 0.0025 },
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
