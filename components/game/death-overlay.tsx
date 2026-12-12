import type { GameStats } from "@/lib/game/engine";
import { RoundResult } from "./round-result";

type Props = {
  stats: GameStats;
  mode: "real" | "demo";
  bet: number;
  settled: { payout: number; multiplier: number } | null;
  onRestart: () => void;
  onMenu: () => void;
};

export function DeathOverlay({ stats, mode, bet, settled, onRestart, onMenu }: Props) {
  return (
    <div className="absolute inset-0 z-30 flex items-start justify-center overflow-y-auto bg-background/85 px-3 py-3 backdrop-blur-md animate-in fade-in duration-150 sm:px-4 sm:py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="death-result-title"
        className="my-auto w-full max-w-[320px] animate-in fade-in zoom-in-95 slide-in-from-bottom-2 duration-200 ease-out"
      >
        <RoundResult
          stats={stats}
          mode={mode}
          bet={bet}
          settled={settled}
          titleId="death-result-title"
          onRestart={onRestart}
          onMenu={onMenu}
        />
      </div>
    </div>
  );
}
