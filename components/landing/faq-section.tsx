import { Plus } from 'lucide-react'
import { FAQ } from '@/lib/landing/content'
import { CONTAINER, SectionHeading } from './section-heading'

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-border/60 py-12 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid gap-6 sm:gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14`}>
        <SectionHeading
          index="05"
          eyebrow="Dúvidas"
          title="O que costumam perguntar"
          description="Se ficar qualquer dúvida sobre a rodada, o multiplicador ou o modo demo, comece por aqui."
        />

        <div className="flex flex-col gap-2">
          {FAQ.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border/60 bg-card/30 transition hover:border-border open:bg-card/50"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-[13.5px] font-medium text-foreground transition hover:text-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:gap-4 sm:px-5 sm:py-4 sm:text-[14.5px] [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-[46rem] px-4 pb-4 pr-9 text-[12.5px] leading-relaxed text-muted-foreground sm:px-5 sm:pb-5 sm:pr-10 sm:text-[13.5px]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
