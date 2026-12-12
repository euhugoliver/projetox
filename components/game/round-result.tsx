"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Hash,
  Home,
  RotateCcw,
  Skull,
  UserPlus,
} from "lucide-react";
import { BASE_ROUND_VALUE } from "@/lib/game/constants";
import type { GameStats } from "@/lib/game/engine";
import { formatBRL, formatDuration } from "@/lib/game/format";

type Props = {
  stats: GameStats;
  mode: "real" | "demo";
  bet: number;
  settled: { payout: number; multiplier: number } | null;
  titleId: string;
  onRestart: () => void;
  onMenu: () => void;
};

export function RoundResult({ stats, mode, bet, settled, titleId, onRestart, onMenu }: Props) {
  const [seedOpen, setSeedOpen] = useState(false);
  const real = mode === "real";
  const stake = real ? bet : BASE_ROUND_VALUE;
  const causeText =
    stats.cause === "wall"
      ? "Você encostou na borda da arena e a rodada foi encerrada."
      : "Você encostou em outra cobra e a rodada foi encerrada.";

  return (
    <div className="relative overflow-hidden rounded-xl border border-foreground/12 bg-card shadow-[0_35px_90px_-35px_rgba(0,0,0,1)]">
      <div className="p-3 text-center sm:p-4">
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-destructive/25 bg-destructive/10 text-destructive">
          <Skull className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2
          id={titleId}
          className="mt-2 font-sans text-[21px] font-bold leading-tight tracking-[-0.02em] text-foreground"
        >
          Você bateu
        </h2>
        <p className="mx-auto mt-1 max-w-[290px] text-[12px] leading-relaxed text-foreground/50">
          {causeText}
        </p>

        <div className="mt-2.5 rounded-lg border border-gold/25 bg-gold/[0.06] px-3 py-2.5">
          <p className="font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-gold">
            {real ? "Resultado da rodada" : "Você chegou a acumular na rodada"}
          </p>
          {real ? (
            <>
              <p className="mt-1 text-balance font-sans text-[17px] font-bold leading-tight text-foreground">
                Você perdeu{" "}
                <span className="whitespace-nowrap text-destructive tabular-nums">
                  {formatBRL(stake)}
                </span>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-foreground/50">
                {settled
                  ? "A aposta saiu do seu saldo. Retirar antes da batida é o que garante o valor na carteira."
                  : "A aposta saiu do seu saldo. Retirar antes da batida é o que garante o valor na carteira."}
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-balance font-sans text-[17px] font-bold leading-tight text-foreground">
                Você poderia ter ganhado{" "}
                <span className="whitespace-nowrap text-gold tabular-nums">
                  {formatBRL(stats.value)}
                </span>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-foreground/50">
                Na conta real, retirar antes da batida é o que garante o valor na
                sua carteira.
              </p>
            </>
          )}
        </div>

        <dl className="mt-2 grid grid-cols-3 gap-2 border-y border-foreground/10 py-1.5">
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">
              {real ? "Aposta" : "Aposta demo"}
            </dt>
            <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">
              {formatBRL(stake)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">
              Bolinhas
            </dt>
            <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">
              {stats.orbs}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">
              Tempo
            </dt>
            <dd className="mt-0.5 text-[11px] font-medium text-foreground/75 tabular-nums">
              {formatDuration(stats.elapsed)}
            </dd>
          </div>
        </dl>

        <div className="mt-3 flex flex-col gap-2">
          {real ? null : (
            <Link
              href={`/cadastro?origem=batida&valor=${stats.value.toFixed(2)}`}
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gold-shine px-3 py-2 text-[12px] font-bold leading-snug text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99]"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              Criar conta e depositar para jogar
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-foreground/10 bg-foreground/[0.07] px-2 text-[11.5px] font-semibold text-foreground transition hover:bg-foreground/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:scale-[0.99]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Jogar de novo
            </button>
            <button
              type="button"
              onClick={onMenu}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-foreground/10 px-2 text-[11.5px] font-medium text-foreground/60 transition hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Voltar ao lobby
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSeedOpen((open) => !open)}
          aria-expanded={seedOpen}
          aria-controls={`${titleId}-seed`}
          className="mt-1.5 inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <Hash className="h-3 w-3" aria-hidden="true" />
          Ver verificação da rodada
          <ChevronDown
            className={`h-3 w-3 transition-transform ${seedOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        {seedOpen && (
          <div
            id={`${titleId}-seed`}
            className="mt-1 rounded-lg border border-foreground/10 bg-foreground/[0.03] px-2.5 py-2.5 text-left"
          >
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-foreground/35">
              Seed da rodada
            </p>
            <p className="mt-1 break-all font-mono text-[11px] text-foreground/80">
              {stats.seed || "—"}
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-foreground/40">
              A arena é gerada a partir desta seed. Guarde o código para
              conferir o resultado.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
