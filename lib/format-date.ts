const dateFmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: 'short',
})

const timeFmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const dayFmt = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/** Ex.: "10 dez · 09:41" */
export function formatDateTime(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const day = dateFmt.format(date).replace(' de ', ' ').replace('.', '')
  return `${day} · ${timeFmt.format(date)}`
}

/** Ex.: "10 dez 2026" */
export function formatDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return dayFmt.format(date).replace(' de ', ' ').replace('.', '')
}

/** Chave de dia no fuso de São Paulo, usada para limites diários. */
export function dayKey(value: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(value)
  return parts
}
