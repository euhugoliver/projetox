const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatBRL(value: number): string {
  return brl.format(value)
}

export function formatMult(value: number): string {
  return `${value.toFixed(2).replace('.', ',')}×`
}

/** Cotação com três casas: os passos da rodada são pequenos. */
export function formatMultPrecise(value: number): string {
  return `${value.toFixed(3).replace('.', ',')}×`
}

export function formatSignedMultPrecise(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '±'
  return `${sign}${Math.abs(value).toFixed(3).replace('.', ',')}×`
}

export function formatSignedBRL(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '±'
  return `${sign}${formatBRL(Math.abs(value))}`
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}
