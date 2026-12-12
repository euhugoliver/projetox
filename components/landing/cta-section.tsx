import { Play } from 'lucide-react'
import { LogoStack } from '@/components/brand/logo'
import { BASE_ROUND_VALUE, MULT_CAP } from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { CONTAINER } from './section-heading'

type Props = {
  onStart: () => void
}

export function CtaSection({ onStart }: Props) {
  return (
    <section className="border-b border-border/60 py-12 sm:py-20">
      <div className={CONTAINER}>
        <div className="relative isolate overflow-hidden rounded-2xl border border-border/60 bg-card/40">
          <div aria-hidden="true" className="arena-grid absolute inset-0 -z-10 opacity-70" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/70 to-transparent"
          />

          <div className="grid items-center gap-6 px-5 py-8 sm:gap-8 sm:px-10 sm:py-10 md:grid-cols-[1fr_auto] md:gap-12 lg:gap-14 lg:px-14 lg:py-14">
            <div className="order-2 max-w-xl md:order-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brand-soft">
                Sua vez
              </p>
              <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.95] tracking-tight text-balance text-foreground">
                Pronto para entrar na arena?
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-pretty text-muted-foreground">
                A rodada começa com {formatBRL(BASE_ROUND_VALUE)} e a cotação vai até{' '}
                {formatMult(MULT_CAP)}. Ela sobe e desce — você decide quando parar.
              </p>
              <button
                type="button"
                onClick={onStart}
                className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-shine bg-gold-shine px-7 text-sm font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] sm:w-auto"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Jogar agora
              </button>
            </div>

            <LogoStack className="order-1 w-24 drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:w-28 md:order-2 md:w-32 md:justify-self-end lg:w-40" />
          </div>
        </div>
      </div>
    </section>
  )
}
