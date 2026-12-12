import Image from 'next/image'
import { BOT_COUNT, ORB_COUNT, WORLD_RADIUS } from '@/lib/game/constants'
import { FEATURES } from '@/lib/landing/content'
import { CONTAINER, SectionHeading } from './section-heading'

export function ArenaSection() {
  return (
    <section id="arena" className="border-b border-border/60 py-12 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHeading
          index="04"
          eyebrow="A arena"
          title="Um tabuleiro vivo, sem paredes escondidas"
          description={`${BOT_COUNT + 1} cobras disputam ${ORB_COUNT.toLocaleString('pt-BR')} bolinhas em um mapa circular de ${WORLD_RADIUS.toLocaleString('pt-BR')} unidades de raio.`}
        />

        <figure className="relative mt-6 overflow-hidden rounded-2xl border border-border/60 sm:mt-10">
          <Image
            src="/guide/arena.jpg"
            alt="Vista aérea da arena com várias cobras coloridas e centenas de bolinhas brilhantes"
            width={1280}
            height={720}
            sizes="(min-width: 1240px) 1200px, 100vw"
            className="h-auto w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-gradient-to-t from-background/95 via-background/20 to-transparent md:block"
          />
          <figcaption className="flex flex-col gap-3 border-t border-border/60 bg-card/40 p-5 sm:p-6 md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:border-0 md:bg-transparent md:p-7">
            <p className="max-w-md text-[13px] leading-relaxed text-foreground/80 sm:text-[13.5px]">
              Cada cobra tem skin, nome e comportamento próprios. Quanto mais comprida, mais fácil
              é de encurralar — inclusive você.
            </p>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-foreground/50 sm:text-[9.5px] sm:tracking-[0.2em]">
              Arena 01 · raio {WORLD_RADIUS.toLocaleString('pt-BR')}
            </span>
          </figcaption>
        </figure>

        <div className="mt-3 grid gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-card/30 p-4 sm:gap-3 sm:p-5"
            >
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
              />
              <div>
                <h3 className="text-[13px] font-medium text-foreground sm:text-[13.5px]">
                  {feature.title}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-[12.5px]">
                  {feature.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
