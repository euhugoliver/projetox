import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export const CONTAINER = 'mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10'

type Props = {
  index?: string
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  className?: string
}

export function SectionHeading({ index, eyebrow, title, description, className }: Props) {
  return (
    <div className={cn('max-w-2xl', className)}>
      {eyebrow ? (
        <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-brand-soft">
          {index ? <span className="text-foreground/40">{index}</span> : null}
          <span aria-hidden="true" className="h-px w-7 bg-brand/50" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-3.5 font-display text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[0.98] tracking-tight text-balance text-foreground sm:mt-4">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-[13.5px] leading-relaxed text-pretty text-muted-foreground sm:mt-4 sm:text-[14.5px]">
          {description}
        </p>
      ) : null}
    </div>
  )
}
