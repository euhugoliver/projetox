'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  history: number[]
  className?: string
  /** Linha de referência (a aposta, em multiplicador). */
  baseline?: number
}

const WIDTH = 100
const HEIGHT = 32

export function MultiplierSparkline({ history, className, baseline = 1 }: Props) {
  const gradientId = useId()
  const series = history.length > 1 ? history : [baseline, baseline]

  let min = Math.min(...series, baseline)
  let max = Math.max(...series, baseline)
  if (max - min < 0.2) {
    const mid = (max + min) / 2
    min = mid - 0.1
    max = mid + 0.1
  }

  const span = max - min
  const step = WIDTH / (series.length - 1)
  const toY = (value: number) => HEIGHT - ((value - min) / span) * (HEIGHT - 4) - 2

  const points = series.map((value, index) => `${(index * step).toFixed(2)},${toY(value).toFixed(2)}`)
  const line = points.join(' ')
  const area = `0,${HEIGHT} ${line} ${WIDTH},${HEIGHT}`

  const last = series[series.length - 1]
  const rising = last >= series[0]
  const stroke = rising ? 'var(--positive)' : 'var(--destructive)'
  const baselineY = toY(baseline)

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('block', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line
        x1="0"
        y1={baselineY}
        x2={WIDTH}
        y2={baselineY}
        stroke="currentColor"
        strokeWidth="0.5"
        strokeDasharray="2 2"
        className="text-foreground/20"
        vectorEffect="non-scaling-stroke"
      />
      <polygon points={area} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
