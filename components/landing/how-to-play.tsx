import Image from 'next/image'
import { AlertTriangle, BookOpen, Fingerprint, LayoutGrid, ShieldCheck } from 'lucide-react'
import { CONTROLS, RULES, STEPS } from '@/lib/landing/content'
import { CONTAINER, SectionHeading } from './section-heading'

const RULE_ICONS = [ShieldCheck, LayoutGrid, Fingerprint]

type Props = {
  onOpenRules: () => void
}

export function HowToPlay({ onOpenRules }: Props) {
  return (
    <section id="como-jogar" className="border-b border-border/60 py-12 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <SectionHeading
            index="01"
            eyebrow="Como funciona"
            title="Quatro passos até a retirada"
            description="A rodada começa com R$ 5,00. Cada bolinha sorteia um peso e pode somar ou tirar da cotação — e você decide o momento de sair."
          />
          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex h-9 w-fit shrink-0 items-center gap-2 rounded-full border border-border px-3.5 text-[12.5px] text-foreground/75 transition hover:border-brand/50 hover:bg-brand/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-10 sm:px-4 sm:text-[13px]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Regras rápidas
          </button>
        </div>

        <ol className="mt-6 grid gap-2.5 sm:mt-8 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step.id}
              className="group flex gap-3 overflow-hidden rounded-xl border border-border/60 bg-card/30 p-2.5 transition hover:border-brand/40 hover:bg-card/50 sm:block sm:p-0"
            >
              <div className="relative w-[4.5rem] shrink-0 self-stretch overflow-hidden rounded-lg sm:aspect-16/10 sm:w-full sm:self-auto sm:rounded-none">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 72px"
                  className="object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-card/90 via-card/10 to-transparent"
                />
                <span className="absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-foreground/20 bg-background/70 px-1 font-mono text-[9px] tabular-nums text-foreground/85 backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:h-6 sm:min-w-6 sm:text-[10px]">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="min-w-0 py-0.5 sm:p-3.5">
                <h3 className="font-display text-[15px] leading-tight tracking-tight text-foreground sm:text-[17px]">
                  {step.title}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-[12.5px]">
                  {step.text}
                </p>
                <p className="mt-1.5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-brand-soft/85 sm:mt-2.5 sm:border-t sm:border-border/60 sm:pt-2.5 sm:text-[9.5px] sm:tracking-[0.12em]">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-2.5 grid gap-px overflow-hidden rounded-xl border border-border/60 bg-border/40 sm:mt-3 sm:grid-cols-3">
          {CONTROLS.map((control) => (
            <div key={control.label} className="flex items-start gap-3 bg-card/30 p-3.5 sm:block">
              <div className="flex shrink-0 flex-wrap gap-1.5">
                {control.keys.map((key) => (
                  <kbd
                    key={key}
                    className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-foreground/80"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
              <div className="min-w-0 sm:mt-2.5">
                <p className="text-[12.5px] font-medium text-foreground">{control.label}</p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                  {control.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2.5 grid gap-px overflow-hidden rounded-xl border border-border/60 bg-border/40 sm:mt-3 sm:grid-cols-3">
          {RULES.map((rule, index) => {
            const Icon = RULE_ICONS[index] ?? ShieldCheck
            return (
              <div key={rule.title} className="flex items-start gap-3 bg-card/40 p-3.5 sm:block">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/10 text-brand-soft sm:h-7 sm:w-7">
                  <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 sm:mt-2.5">
                  <h3 className="text-[12.5px] font-medium text-foreground">{rule.title}</h3>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                    {rule.text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3.5 py-3 text-[12px] leading-relaxed text-foreground/70 sm:mt-3 sm:gap-3 sm:text-[12.5px]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            Bater na borda da arena ou encostar em outra cobra encerra a rodada na hora — e o valor
            do momento é perdido. Não existe saque automático.
          </span>
        </p>
      </div>
    </section>
  )
}
