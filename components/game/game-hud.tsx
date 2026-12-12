"use client";

import { MULT_CAP, MULT_FLOOR } from "@/lib/game/constants";
import {
  formatBRL,
  formatDuration,
  formatMult,
  formatMultPrecise,
  formatSignedMultPrecise,
} from "@/lib/game/format";
import type { GameStats } from "@/lib/game/engine";
import { cn } from "@/lib/utils";

type Props = {
  stats: GameStats;
  balance: number;
  mode: "real" | "demo";
  soundOn: boolean;
  pulse: number;
  onBack: () => void;
  onToggleSound: () => void;
  onWithdraw: () => void;
};

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-foreground/12 bg-background/70 text-foreground/65 backdrop-blur-md transition hover:border-foreground/30 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground active:scale-95"
    >
      {children}
    </button>
  );
}

export function GameHud({
  stats,
  balance,
  mode,
  soundOn,
  pulse,
  onBack,
  onToggleSound,
  onWithdraw,
}: Props) {
  const rising = stats.delta > 0;
  const falling = stats.delta < 0;
  const progress = Math.min(
    100,
    Math.max(
      0,
      ((stats.multiplier - MULT_FLOOR) / (MULT_CAP - MULT_FLOOR)) * 100,
    ),
  );

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-3 pt-3 sm:px-6 sm:pt-4">
        <IconButton label="Voltar ao menu" onClick={onBack}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
            <path
              d="M15 5l-7 7 7 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>

        <span className="rounded-full border border-gold/20 bg-background/70 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-foreground/40 backdrop-blur-md">
          <span className="text-gold">{mode === "real" ? "Real" : "Demo"}</span>
          <span className="mx-1.5 text-foreground/20">·</span>
          Saldo{" "}
          <span className="text-foreground/85 tabular-nums">
            {formatBRL(balance)}
          </span>
        </span>

        <IconButton
          label={soundOn ? "Desativar som" : "Ativar som"}
          onClick={onToggleSound}
        >
          {soundOn ? (
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 9.5h3L12 5.5v13L7 14.5H4z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 9.5h3L12 5.5v13L7 14.5H4z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M16.5 9.5l5 5m0-5l-5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}
        </IconButton>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[58px] z-20 px-3 sm:top-[62px] sm:px-6">
        <div className="rounded-xl border border-foreground/10 bg-background/60 px-3 py-2 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-foreground/40">
                Valor da rodada
              </p>
              <p className="mt-0.5 font-display text-[24px] leading-none tracking-tight text-foreground tabular-nums">
                {formatBRL(stats.value)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span
                key={`${pulse}-${stats.ticks}`}
                className={cn(
                  "animate-chip-pop inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] font-medium tabular-nums",
                  rising && "bg-positive/15 text-positive",
                  falling && "bg-destructive/15 text-destructive",
                  !rising && !falling && "bg-foreground/10 text-foreground/50",
                )}
              >
                <span aria-hidden="true">
                  {rising ? "▲" : falling ? "▼" : "•"}
                </span>
                {formatSignedMultPrecise(stats.delta)}
              </span>
              <div className="text-right">
                <p className="font-mono text-[13px] font-semibold text-gold tabular-nums">
                  {formatMultPrecise(stats.multiplier)}
                </p>
                <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-foreground/30">
                  teto {formatMult(MULT_CAP)}
                </p>
              </div>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Progresso até o teto do multiplicador"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="mt-1.5 h-0.5 w-full overflow-hidden rounded-full bg-foreground/10"
          >
            <div
              className="h-full rounded-full bg-gold-shine transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 px-1 font-mono text-[8px] uppercase tracking-[0.12em] text-foreground/35">
          <span>
            <span className="text-foreground/70 tabular-nums">
              {stats.orbs}
            </span>{" "}
            bolinhas
          </span>
          <span className="text-foreground/70 tabular-nums">
            {formatDuration(stats.elapsed)}
          </span>
          <span className="text-foreground/70 tabular-nums">
            #{stats.rank}
            <span className="text-foreground/25">/{stats.total}</span>
          </span>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-1.5 px-3 pb-3 sm:items-center sm:gap-2 sm:px-4 sm:pb-5">
        <p className="text-center font-mono text-[8.5px] uppercase tracking-[0.12em] text-foreground/35 sm:text-[9.5px] sm:tracking-[0.14em]">
          <span className="sm:hidden">Arraste para guiar</span>
          <span className="hidden sm:inline">
            Mova o mouse para guiar · clique/Espaço para acelerar
          </span>
        </p>

        <button
          type="button"
          onClick={onWithdraw}
          aria-label={
            mode === "real"
              ? `Retirar ${formatBRL(stats.value)}`
              : `Retirar ${formatBRL(stats.value)} no modo demo`
          }
          className="pointer-events-auto inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine px-5 text-sm font-bold text-background shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] sm:h-11 sm:w-auto sm:px-9"
        >
          Retirar
          <span className="font-mono text-[13px] tabular-nums">
            {formatBRL(stats.value)}
          </span>
        </button>
      </div>
    </>
  );
}
