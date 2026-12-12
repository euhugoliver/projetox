import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10', className)}>
      {children}
    </div>
  )
}

type PageHeaderProps = {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-display text-[26px] leading-[1.05] tracking-tight text-balance text-foreground sm:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-pretty text-muted-foreground sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

type PanelProps = {
  title?: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, description, action, children, className, bodyClassName }: PanelProps) {
  return (
    <section className={cn('overflow-hidden rounded-2xl border border-border/70 bg-card/60', className)}>
      {title || action ? (
        <div className="flex items-start justify-between gap-3 border-b border-border/60 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-semibold tracking-tight text-foreground">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn('px-4 py-4 sm:px-5', bodyClassName)}>{children}</div>
    </section>
  )
}

type StatProps = {
  label: string
  value: string
  hint?: string
  trend?: { value: string; positive: boolean }
  icon?: ReactNode
  accent?: 'gold' | 'brand' | 'positive' | 'neutral'
}

const ACCENTS = {
  gold: 'text-gold',
  brand: 'text-brand-soft',
  positive: 'text-positive',
  neutral: 'text-foreground',
} as const

export function Stat({ label, value, hint, trend, icon, accent = 'neutral' }: StatProps) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
        {icon ? <span className="text-muted-foreground/70">{icon}</span> : null}
      </div>
      <p className={cn('mt-2 font-display text-[clamp(15px,4.6vw,24px)] leading-none tabular-nums', ACCENTS[accent])}>
        {value}
      </p>
      <div className="mt-2 flex items-center gap-2">
        {trend ? (
          <span
            className={cn(
              'inline-flex items-center rounded-full px-1.5 py-0.5 font-mono text-[9.5px] tabular-nums',
              trend.positive ? 'bg-positive/12 text-positive' : 'bg-destructive/12 text-destructive',
            )}
          >
            {trend.value}
          </span>
        ) : null}
        {hint ? <span className="text-[11px] leading-tight text-muted-foreground">{hint}</span> : null}
      </div>
    </div>
  )
}

const TONES = {
  neutral: 'border-border bg-foreground/[0.04] text-muted-foreground',
  gold: 'border-gold/25 bg-gold/10 text-gold',
  brand: 'border-brand/25 bg-brand/10 text-brand-soft',
  positive: 'border-positive/25 bg-positive/10 text-positive',
  destructive: 'border-destructive/25 bg-destructive/10 text-destructive',
} as const

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: keyof typeof TONES
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em]',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-5 py-10 text-center">
      <p className="text-[13px] font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-[12px] leading-relaxed text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="h-1.5 w-full overflow-hidden rounded-full bg-foreground/10"
    >
      <div className="h-full rounded-full bg-gold-shine transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
    </div>
  )
}
