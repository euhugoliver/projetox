"use client";

import { useEffect } from "react";
import { Play, X } from "lucide-react";
import {
  BASE_ROUND_VALUE,
  MULT_CAP,
  MULT_FLOOR,
  ORB_GAIN_CHANCE,
  ORB_WEIGHTS,
  QUOTE_INTERVAL,
  QUOTE_SWING,
} from "@/lib/game/constants";
import { formatBRL, formatMult } from "@/lib/game/format";

type Props = {
  open: boolean;
  onClose: () => void;
  onStart: () => void;
};

export const RULES = [
  {
    title: "Colete bolinhas",
    text: `Cada bolinha sorteia um peso fixo, de ${formatBRL(ORB_WEIGHTS[0].value * BASE_ROUND_VALUE)} a ${formatBRL(ORB_WEIGHTS[ORB_WEIGHTS.length - 1].value * BASE_ROUND_VALUE)} na entrada mínima, e pode somar ou tirar da cotação. ${Math.round(ORB_GAIN_CHANCE * 100)}% das bolinhas somam.`,
  },
  {
    title: "A cotação oscila",
    text: `A cada ${QUOTE_INTERVAL.toFixed(1).replace(".", ",")}s o valor se ajusta sozinho em até ±${formatMult(QUOTE_SWING)}. Pode subir ou descer — você ganha e perde valor durante a rodada.`,
  },
  {
    title: `Piso ${formatMult(MULT_FLOOR)} · teto ${formatMult(MULT_CAP)}`,
    text: `A cotação nunca cai abaixo de ${formatMult(MULT_FLOOR)} nem passa de ${formatMult(MULT_CAP)}. A aposta de ${formatBRL(BASE_ROUND_VALUE)} é multiplicada pelo valor do momento.`,
  },
  {
    title: "Retire quando quiser",
    text: "Encerre a rodada pelo botão Retirar e o valor daquele instante fica com você.",
  },
];

export function RulesDialog({ open, onClose, onStart }: Props) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/85 p-3 backdrop-blur-md animate-in fade-in duration-150 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        className="flex max-h-[88dvh] w-full max-w-[360px] flex-col overflow-hidden rounded-xl border border-foreground/12 bg-card shadow-[0_50px_120px_-40px_rgba(0,0,0,1)] animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200 ease-out"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 p-4 pb-0">
          <div>
            <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-foreground/40">
              <span className="h-px w-6 bg-foreground/25" />
              Regras
            </p>
            <h2
              id="rules-title"
              className="mt-2 font-display text-[26px] leading-none tracking-tight text-foreground"
            >
              Como funciona
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-foreground/45">
              Quatro pontos entre a entrada na arena e a retirada do valor.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 -mt-2 flex h-8 w-8 shrink-0 items-center justify-center text-foreground/40 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <ol className="mt-4 border-t border-foreground/10">
            {RULES.map((rule, index) => (
              <li
                key={rule.title}
                className="flex items-start gap-3 border-b border-foreground/10 py-2.5"
              >
                <span className="mt-0.5 font-mono text-[11px] text-gold/70">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-foreground">
                    {rule.title}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-foreground/45">
                    {rule.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-3 rounded-lg border border-foreground/10 bg-foreground/[0.03] px-3 py-2.5">
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-foreground/35">
              <span>Piso {formatMult(MULT_FLOOR)}</span>
              <span>Teto {formatMult(MULT_CAP)}</span>
            </div>
            <div className="relative mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gradient-to-r from-destructive/70 via-gold/70 to-positive/70" />
            <p className="mt-2 text-[11px] leading-relaxed text-foreground/40">
              A faixa mostra onde a cotação pode andar. Ela se move sozinha e
              você decide o momento de sair.
            </p>
          </div>

          <p className="my-3 border-l border-destructive/50 pl-3 text-[11.5px] leading-relaxed text-foreground/45">
            Encostar em outra cobra ou na borda da arena encerra a rodada e o
            valor do momento é perdido.
          </p>
        </div>

        <div className="shrink-0 border-t border-foreground/10 p-3">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gold-shine text-sm font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
            Começar treino gratuito
          </button>
        </div>
      </div>
    </div>
  );
}
