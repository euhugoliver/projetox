import { Play } from 'lucide-react'
import { formatBRL } from '@/lib/game/format'
import { DEMO } from '@/lib/landing/content'
import { OrbScale } from './orb-scale'
import { CONTAINER, SectionHeading } from './section-heading'

export type DemoSession = {
  balance: number
  bestRound: number
  rounds: number
}

type Props = {
  session: DemoSession
  onStart: () => void
}

export function DemoSection({ session, onStart }: Props) {
  const stats = [
    { label: 'Saldo de treino', value: formatBRL(session.balance) },
    { label: 'Melhor retirada', value: formatBRL(session.bestRound) },
    { label: 'Rodadas', value: String(session.rounds) },
  ]

  return (
    <section id="demo" className="border-b border-border/60 py-12 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid gap-7 sm:gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-14`}>
        <div>
          <SectionHeading
            index="03"
            eyebrow={DEMO.eyebrow}
            title={DEMO.title}
            description={DEMO.description}
          />

          <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border/60 bg-border/40 sm:mt-8">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card/60 px-2.5 py-2.5 sm:px-4 sm:py-3.5">
                <dt className="font-mono text-[8px] uppercase leading-tight tracking-[0.1em] text-muted-foreground/80 sm:text-[9px] sm:tracking-[0.16em]">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-[15px] leading-none tabular-nums text-foreground sm:mt-1.5 sm:text-lg">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={onStart}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gold-shine bg-gold-shine px-7 text-sm font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] sm:mt-6 sm:h-12 sm:w-auto"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {DEMO.cta}
          </button>

          <p className="mt-2.5 max-w-sm text-[11.5px] leading-relaxed text-muted-foreground/80 sm:mt-3 sm:text-[12px]">
            {DEMO.note}
          </p>
        </div>

        <OrbScale />
      </div>
    </section>
  )
}
