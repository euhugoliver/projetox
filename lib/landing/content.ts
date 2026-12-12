import {
  BASE_ROUND_VALUE,
  BOT_COUNT,
  MULT_CAP,
  MULT_FLOOR,
  ORB_AVG_GAIN,
  ORB_GAIN_CHANCE,
  ORB_WEIGHTS,
  QUOTE_INTERVAL,
  QUOTE_SWING,
} from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'

/** Bolinhas necessárias, na média, para sair de 1,00× e chegar ao teto. */
export const MAX_EATEN = Math.ceil((MULT_CAP - 1) / ORB_AVG_GAIN)
export const MAX_PRIZE = BASE_ROUND_VALUE * MULT_CAP

export const GAIN_PERCENT = Math.round(ORB_GAIN_CHANCE * 100)
export const LOSS_PERCENT = 100 - GAIN_PERCENT

/** Tabela pública dos pesos: valor, chance e o tamanho da bolinha na arena. */
export const ORB_TABLE = ORB_WEIGHTS.map((orb, index) => ({
  value: orb.value,
  /** Quanto a bolinha vale na entrada mínima, em R$. */
  reais: orb.value * BASE_ROUND_VALUE,
  chance: orb.weight,
  dot: 5 + index * 2.2,
  bar: Math.max(3, (orb.weight / ORB_WEIGHTS[0].weight) * 100),
}))

const QUOTE_SECONDS = QUOTE_INTERVAL.toFixed(1).replace('.', ',')

export const NAV_LINKS = [
  { href: '#como-jogar', label: 'Como funciona' },
  { href: '#multiplicadores', label: 'Cotação' },
  { href: '#demo', label: 'Modo demo' },
  { href: '#arena', label: 'A arena' },
  { href: '#faq', label: 'Dúvidas' },
]

export const HERO = {
  badge: 'Cotação ao vivo · regras públicas',
  titleLead: 'A cobrinha que',
  titleAccent: 'multiplica sua aposta',
  subtitle: `Cada bolinha vale de ${formatBRL(ORB_WEIGHTS[0].value * BASE_ROUND_VALUE)} a ${formatBRL(ORB_WEIGHTS[ORB_WEIGHTS.length - 1].value * BASE_ROUND_VALUE)} na entrada mínima, e pode somar ou tirar da cotação. Desvie das outras cobras e retire no melhor instante.`,
  subtitleShort: 'Engula bolinhas, desvie das cobras e retire na hora certa.',
  primaryCta: 'Jogar',
  secondaryCta: 'Como funciona',
}

export const HERO_STATS = [
  { label: 'Aposta mínima', value: formatBRL(BASE_ROUND_VALUE) },
  { label: 'Teto do multiplicador', value: formatMult(MULT_CAP) },
  {
    label: 'Maior bolinha',
    value: `±${formatBRL(ORB_WEIGHTS[ORB_WEIGHTS.length - 1].value * BASE_ROUND_VALUE)}`,
  },
  { label: 'Piso da cotação', value: formatMult(MULT_FLOOR) },
]

export const RULES = [
  {
    title: 'Regras públicas',
    text: `A conta é a mesma para todo mundo: cada bolinha sorteia um peso fixo, de ${formatBRL(ORB_WEIGHTS[0].value * BASE_ROUND_VALUE)} a ${formatBRL(ORB_WEIGHTS[ORB_WEIGHTS.length - 1].value * BASE_ROUND_VALUE)} na entrada mínima, e a cotação ainda oscila até ±${formatMult(QUOTE_SWING)} a cada ${QUOTE_SECONDS}s.`,
  },
  {
    title: 'Ganha e perde na mesma rodada',
    text: `A cotação não sobe em linha reta. Ela se ajusta sozinha e pode cair até o piso de ${formatMult(MULT_FLOOR)} — o valor que você vê é o valor que você leva.`,
  },
  {
    title: 'Registro da rodada',
    text: 'Cada rodada nasce de uma seed registrada. Ao final, o código fica disponível para você conferir o resultado.',
  },
]

export const STEPS = [
  {
    id: 'mover',
    title: 'Guie a cobra',
    text: 'A cabeça segue o cursor. A cobra nunca para, então cada curva é uma decisão sua.',
    detail: 'No celular, arraste o dedo pela tela.',
    image: '/guide/mover.jpg',
    alt: 'Cobra azul luminosa deslizando por uma arena escura com bolinhas coloridas',
  },
  {
    id: 'coletar',
    title: 'Engula bolinhas',
    text: 'Cada bolinha sorteia um peso e pode somar ou tirar do multiplicador. As maiores valem mais — e pesam mais.',
    detail: `Na média, cada bolinha soma +${formatBRL(ORB_AVG_GAIN * BASE_ROUND_VALUE)}. Cerca de ${MAX_EATEN} bolinhas levam do 1,00× ao teto de ${formatMult(MULT_CAP)}.`,
    image: '/guide/coletar.jpg',
    alt: 'Cabeça de cobra azul prestes a engolir uma bolinha de luz ciano',
  },
  {
    id: 'turbo',
    title: 'Acelere no turbo',
    text: 'Clique ou segure espaço para dar um arranque e escapar de uma enrascada.',
    detail: 'O turbo gasta comprimento da cobra, nunca o multiplicador.',
    image: '/guide/turbo.jpg',
    alt: 'Cobra azul em alta velocidade deixando um rastro de luz pela arena',
  },
  {
    id: 'sacar',
    title: 'Retire antes de bater',
    text: 'Toque em Retirar e a rodada encerra na hora com o valor daquele instante.',
    detail: 'Borda ou outra cobra encerram a rodada e o valor é perdido.',
    image: '/guide/sacar.jpg',
    alt: 'Bolinha dourada flutuando sobre uma arena escura com uma cobra enrolada',
  },
]

export const CONTROLS = [
  { keys: ['Mouse'], label: 'Direção', text: 'A cabeça segue o cursor.' },
  { keys: ['Clique', 'Espaço'], label: 'Turbo', text: 'Arranque rápido, gasta comprimento.' },
  { keys: ['Retirar'], label: 'Saque', text: 'Encerra a rodada com o valor atual.' },
]

export const FEATURES = [
  {
    title: `${BOT_COUNT + 1} cobras na arena`,
    text: 'Você contra sete adversários com skin e nome próprios, cada um com um jeito de jogar.',
  },
  {
    title: 'Cotação que respira',
    text: `O valor se ajusta a cada ${QUOTE_SECONDS}s. Dá para ganhar mais — e dá para perder o que já tinha.`,
  },
  {
    title: 'Minimapa sempre visível',
    text: 'Veja onde estão todas as cobras antes de virar — o canto da tela mostra a arena inteira.',
  },
  {
    title: 'Turbo com custo',
    text: 'Acelerar encurta a cobra. É a decisão de risco em tempo real que separa quem sai e quem bate.',
  },
  {
    title: 'Rodada com seed',
    text: 'Cada rodada nasce de uma seed registrada, então o resultado pode ser conferido depois.',
  },
  {
    title: 'Controles no celular',
    text: 'Arraste o dedo para guiar e segure o botão Turbo. O layout se adapta a telas pequenas.',
  },
]

export const DEMO = {
  eyebrow: 'Modo demo',
  title: 'Teste a rodada inteira, sem cadastro',
  description:
    'A mesma arena, a mesma oscilação e o mesmo botão de retirada. O saldo de treino fica nesta sessão e serve para comparar suas rodadas.',
  cta: 'Testar modo demo',
  note: 'Sem depósito e sem cadastro. O saldo de treino fica só nesta sessão do navegador.',
}

export const FAQ = [
  {
    question: 'Preciso criar conta para jogar?',
    answer:
      'Não. O modo demo abre direto no navegador, com saldo de treino e a mesma matemática da rodada. Nada é cobrado e nada é transferido.',
  },
  {
    question: 'Por que o valor sobe e desce?',
    answer: `A cotação se ajusta sozinha a cada ${QUOTE_SECONDS}s, em até ±${formatMult(QUOTE_SWING)}. Ela pode devolver parte do que você acumulou, então o valor da rodada é sempre o valor do momento — não o maior valor que já apareceu.`,
  },
  {
    question: 'Como o multiplicador sobe?',
    answer: `Cada bolinha sorteia um peso fixo: ${ORB_TABLE.map((row) => `${row.chance}% valem ${formatBRL(row.reais)}`).join(', ')} — valores na entrada mínima de ${formatBRL(BASE_ROUND_VALUE)}, e eles crescem junto com a entrada. O sorteio também decide o sinal — ${GAIN_PERCENT}% das bolinhas somam e ${LOSS_PERCENT}% subtraem. O teto é ${formatMult(MULT_CAP)} e o piso é ${formatMult(MULT_FLOOR)}.`,
  },
  {
    question: 'O que encerra a rodada?',
    answer:
      'Bater na borda da arena ou encostar em outra cobra. Nesse caso a rodada termina e o valor do momento é perdido.',
  },
  {
    question: 'Posso retirar no meio da rodada?',
    answer:
      'Sim. O botão Retirar encerra a rodada na hora com o valor daquele instante, sem espera.',
  },
  {
    question: 'O turbo gasta o meu valor?',
    answer:
      'Não. O turbo consome comprimento da cobra, não o multiplicador. Ele serve para escapar de uma enrascada ou cruzar a arena mais rápido.',
  },
  {
    question: 'Funciona no celular?',
    answer:
      'Sim. Arraste o dedo para guiar a cobra e use o botão de turbo na tela. O layout se adapta a telas pequenas.',
  },
]
