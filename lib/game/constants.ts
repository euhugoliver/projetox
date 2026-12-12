export const WORLD_RADIUS = 2200
export const SEG_SPACING = 7
export const BASE_SPEED = 172
export const BOOST_SPEED = 348
export const START_LENGTH = 20
export const MIN_LENGTH = 12
export const MAX_LENGTH = 240
export const ORB_COUNT = 900
export const BOT_COUNT = 7
export const HEX_SIZE = 46
export const MAX_DPR = 1.5

export const BASE_ROUND_VALUE = 5

/** Entrada mínima aceita em qualquer rodada, em R$. */
export const MIN_BET = 5

export const MULT_CAP = 3
export const MULT_FLOOR = 0.5

/**
 * Pesos fixos do sorteio: quanto cada bolinha soma ou subtrai da cotação e a
 * chance exata de cada peso sair. Na entrada mínima de R$ 5,00 cada passo vale
 * 0,002× = R$ 0,01 · 0,004× = R$ 0,02 · 0,01× = R$ 0,05 · 0,02× = R$ 0,10 ·
 * 0,05× = R$ 0,25 · 0,1× = R$ 0,50. Quanto mais a bolinha paga, mais rara ela é.
 */
export const ORB_WEIGHTS = [
  { value: 0.002, weight: 45 },
  { value: 0.004, weight: 25 },
  { value: 0.01, weight: 16 },
  { value: 0.02, weight: 9 },
  { value: 0.05, weight: 4 },
  { value: 0.1, weight: 1 },
] as const

/** Chance de a bolinha vir como ganho. O restante vem como perda. */
export const ORB_GAIN_CHANCE = 0.7

/** Peso médio sorteado por bolinha, em multiplicador. */
export const ORB_AVG_WEIGHT =
  ORB_WEIGHTS.reduce((total, orb) => total + orb.value * orb.weight, 0) / 100

/** Ganho médio por bolinha, já descontando as perdas. */
export const ORB_AVG_GAIN = ORB_AVG_WEIGHT * (ORB_GAIN_CHANCE * 2 - 1)

/** A cotação se ajusta sozinha: pode subir ou descer a cada intervalo. */
export const QUOTE_INTERVAL = 1.6
export const QUOTE_SWING = 0.01
export const QUOTE_DRIFT = 0.001
export const QUOTE_HISTORY = 48

export const ORB_COLORS = [
  '#22d3ee',
  '#3b82f6',
  '#a855f7',
  '#ec4899',
  '#f97316',
  '#facc15',
  '#34d399',
]

export const SNAKE_SKINS = [
  { color: '#f97316', dark: '#9a3412' },
  { color: '#ec4899', dark: '#9d174d' },
  { color: '#a855f7', dark: '#6b21a8' },
  { color: '#14b8a6', dark: '#115e59' },
  { color: '#84cc16', dark: '#3f6212' },
  { color: '#f43f5e', dark: '#9f1239' },
  { color: '#eab308', dark: '#854d0e' },
  { color: '#6366f1', dark: '#3730a3' },
]

export const PLAYER_SKIN = { color: '#38bdf8', dark: '#0369a1' }

export const BOT_NAMES = [
  'IgorGamer',
  'LucasBR',
  'NinaPlays',
  'ZeDaCobra',
  'MariX',
  'Pedrao',
  'Kaka',
  'Bia',
  'Tutu',
  'Vini',
]
