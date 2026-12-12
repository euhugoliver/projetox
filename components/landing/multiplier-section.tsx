import {
  BASE_ROUND_VALUE,
  MULT_CAP,
  MULT_FLOOR,
  ORB_AVG_GAIN,
  QUOTE_SWING,
} from '@/lib/game/constants'
import { formatBRL, formatMult } from '@/lib/game/format'
import { GAIN_PERCENT, LOSS_PERCENT, MAX_PRIZE, ORB_TABLE } from '@/lib/landing/content'
import { cn } from '@/lib/utils'
import { LiveQuote } from './live-quote'
import { CONTAINER, SectionHeading } from './section-heading'

export function MultiplierSection() {
  return (
    <section id="multiplicadores" className="border-b border-border/60 py-12 sm:py-20 lg:py-24">
      <div className={`${CONTAINER} grid gap-7 sm:gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14`}>
        <div>
          <SectionHeading
            title="O valor sobe e desce"
            description={`Cada bolinha sorteia um peso e pode somar ou tirar do multiplicador. A cotação ainda se ajusta sozinha em até ±${formatMult(QUOTE_SWING)}.`}
          />

          <div className="mt-6 sm:mt-8">
            <LiveQuote />
          </div>

          <div className="mt-3 rounded-xl border border-border/60 bg-card/30 p-4 sm:mt-4 sm:p-5">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-muted-foreground/80">
              Cálculo da rodada
            </p>
            <p className="mt-3 font-display text-[1.6rem] leading-none tracking-tight text-foreground">
              valor = aposta × cotação
            </p>
            <p className="mt-3 font-mono text-[12px] text-muted-foreground tabular-nums">
              {formatBRL(BASE_ROUND_VALUE)} × {formatMult(MULT_CAP)} ={' '}
              <span className="text-gold">{formatBRL(MAX_PRIZE)}</span>
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground/80">
              A cotação anda entre {formatMult(MULT_FLOOR)} e {formatMult(MULT_CAP)}. O teto é o
              limite, não a promessa.
            </p>
          </div>

          <a
            href="#demo"
            className="mt-3.5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-soft transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:mt-4"
          >
            Simular bolinha a bolinha
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="self-start overflow-hidden rounded-xl border border-border/60 bg-card/30">
          <div className="border-b border-border/60 px-4 py-4 sm:px-5 sm:py-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/80">
              Pesos fixos
            </p>
            <h3 className="mt-2 font-display text-[1.35rem] leading-tight tracking-tight text-foreground sm:text-2xl">
              Tamanho das bolinhas
            </h3>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground/80 sm:text-[12px]">
              Quanto cada bolinha soma ou subtrai do valor da rodada na entrada mínima de{' '}
              {formatBRL(BASE_ROUND_VALUE)}, e a probabilidade exata de cada peso no sorteio.
            </p>
          </div>

          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              Peso de cada bolinha, chance de sair no sorteio e distribuição das probabilidades
            </caption>
            <thead>
              <tr className="border-b border-border/60 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted-foreground/80 sm:text-[9.5px] sm:tracking-[0.18em]">
                <th scope="col" className="px-4 py-2.5 font-normal sm:px-5">
                  Peso
                </th>
                <th scope="col" className="px-4 py-2.5 text-right font-normal sm:px-5">
                  Chance
                </th>
                <th scope="col" className="w-[34%] px-4 py-2.5 font-normal sm:px-5">
                  <span className="sr-only">Distribuição</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ORB_TABLE.map((row) => (
                <tr
                  key={row.value}
                  className={cn(
                    'border-b border-border/40 last:border-b-0',
                    row.chance === 1 && 'bg-gold/[0.07]',
                  )}
                >
                  <td className="px-4 py-2.5 sm:px-5 sm:py-3">
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="shrink-0 rounded-full bg-brand-soft/70"
                        style={{ width: row.dot, height: row.dot }}
                      />
                      <span className="font-mono text-[12.5px] tabular-nums text-foreground/85 sm:text-[13px]">
                        ±{formatBRL(row.reais)}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[12.5px] tabular-nums text-foreground/85 sm:px-5 sm:py-3 sm:text-[13px]">
                    {row.chance}%
                  </td>
                  <td className="px-4 py-2.5 sm:px-5 sm:py-3">
                    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
                      <span
                        className="block h-full rounded-full bg-gold-shine"
                        style={{ width: `${row.bar}%` }}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="border-t border-border/60 px-4 py-3.5 text-[11px] leading-relaxed text-muted-foreground/80 sm:px-5 sm:text-[11.5px]">
            O sorteio também decide o sinal: {GAIN_PERCENT}% das bolinhas somam e {LOSS_PERCENT}%
            subtraem. Na média, cada bolinha vale{' '}
            <span className="text-gold">+{formatBRL(ORB_AVG_GAIN * BASE_ROUND_VALUE)}</span>.
          </p>
        </div>
      </div>
    </section>
  )
}
