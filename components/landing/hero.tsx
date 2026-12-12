import { ArrowRight, Play } from 'lucide-react'
import { HERO, HERO_STATS } from '@/lib/landing/content'
import { BannerVideo } from './banner-video'
import { CONTAINER } from './section-heading'

type Props = {
  onStart: () => void
}

function HeroCopy({ onStart }: Props) {
  return (
    <div className="flex max-w-[52%] flex-col items-start sm:max-w-[30rem]">
      <h1 className="font-display text-[clamp(1.35rem,5.6vw,4.2rem)] leading-[1.02] tracking-[-0.015em] text-foreground sm:mt-5 sm:leading-[0.94]">
        <span className="block">{HERO.titleLead}</span>
        <span className="relative inline-block text-gold-shine">{HERO.titleAccent}</span>
      </h1>

      <p className="mt-3 max-w-[15rem] text-[12px] leading-snug text-pretty text-foreground/80 sm:hidden">
        {HERO.subtitleShort}
      </p>
      <p className="mt-5 hidden max-w-[26rem] text-sm leading-relaxed text-pretty text-foreground/75 sm:block">
        {HERO.subtitle}
      </p>

      <div className="mt-4 flex items-center gap-2.5 sm:mt-6">
        <button
          type="button"
          onClick={onStart}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-gold-shine bg-gold-shine px-4 text-[12.5px] font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] sm:h-12 sm:gap-2 sm:px-7 sm:text-sm"
        >
          <Play className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          {HERO.primaryCta}
        </button>
        <a
          href="#como-jogar"
          className="group hidden h-12 items-center justify-center gap-2 rounded-full border border-foreground/20 bg-background/40 px-6 text-sm text-foreground/80 backdrop-blur-sm transition hover:border-foreground/40 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:inline-flex"
        >
          {HERO.secondaryCta}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  )
}

export function Hero({ onStart }: Props) {
  return (
    <section id="topo" className="relative isolate border-b border-border/60">
      <div className="relative flex aspect-[4/3] max-h-[60rem] w-full items-center overflow-hidden min-[480px]:aspect-video">
        <BannerVideo className="absolute inset-0 object-[70%_center] sm:object-center" />

        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[70%] bg-gradient-to-r from-background/95 via-background/60 to-transparent sm:w-[65%] sm:from-background sm:via-background/70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-background/80 to-transparent"
        />

        <div className={`${CONTAINER} relative`}>
          <HeroCopy onStart={onStart} />
        </div>
      </div>

      <div className="hero-stats-marquee overflow-hidden bg-border/40" aria-label="Indicadores da rodada">
        <div className="hero-stats-track flex w-max">
          <dl className="hero-stats-group flex shrink-0" aria-label="Indicadores da rodada">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="w-[68vw] shrink-0 border-r border-border/40 bg-background px-4 py-3 sm:w-[25vw] sm:px-6 sm:py-4 lg:px-8">
                <dt className="font-mono text-[9px] uppercase leading-tight tracking-[0.14em] text-muted-foreground/80 sm:tracking-[0.16em]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-lg leading-none tabular-nums text-foreground sm:text-xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <dl className="hero-stats-group flex shrink-0" aria-hidden="true">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="w-[68vw] shrink-0 border-r border-border/40 bg-background px-4 py-3 sm:w-[25vw] sm:px-6 sm:py-4 lg:px-8">
                <dt className="font-mono text-[9px] uppercase leading-tight tracking-[0.14em] text-muted-foreground/80 sm:tracking-[0.16em]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-lg leading-none tabular-nums text-foreground sm:text-xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
