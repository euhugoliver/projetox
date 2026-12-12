"use client";

import { useCallback, useRef, useState } from "react";
import type { DemoSession } from "@/components/landing/demo-section";
import {
  BASE_ROUND_VALUE,
  BOT_COUNT,
  MULT_CAP,
  START_LENGTH,
} from "@/lib/game/constants";
import type { GameStats, SnakeGame } from "@/lib/game/engine";
import { GameCanvas } from "./game-canvas";
import { GameHud } from "./game-hud";
import { LobbyScreen } from "./lobby-screen";
import { MenuScreen } from "./menu-screen";
import { DeathOverlay } from "./death-overlay";
import { WithdrawDialog } from "./withdraw-dialog";

type Phase = "menu" | "playing" | "dead";

const PLAYER_NAME = "Você";

const INITIAL_STATS: GameStats = {
  value: BASE_ROUND_VALUE,
  multiplier: 1,
  orbs: 0,
  boosting: false,
  length: START_LENGTH,
  rank: 1,
  total: BOT_COUNT + 1,
  elapsed: 0,
  cause: null,
  seed: "",
  delta: 0,
  peak: 1,
  low: 1,
  ticks: 0,
  history: [1],
};

const INITIAL_SESSION: DemoSession = { balance: 0, bestRound: 0, rounds: 0 };

export function GameShell({ embedded = false }: { embedded?: boolean }) {
  const [phase, setPhase] = useState<Phase>("menu");
  const [runId, setRunId] = useState(0);
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [finalStats, setFinalStats] = useState<GameStats>(INITIAL_STATS);
  const [session, setSession] = useState<DemoSession>(INITIAL_SESSION);
  const [soundOn, setSoundOn] = useState(true);
  const [pulse, setPulse] = useState(0);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawStats, setWithdrawStats] = useState<GameStats>(INITIAL_STATS);
  const [withdrawMilestone, setWithdrawMilestone] = useState(false);
  const engineRef = useRef<SnakeGame | null>(null);
  const capShownRef = useRef(false);

  const startRound = useCallback(() => {
    capShownRef.current = false;
    setStats(INITIAL_STATS);
    setWithdrawMilestone(false);
    setWithdrawOpen(false);
    setRunId((id) => id + 1);
    setPhase("playing");
  }, []);

  const handleStats = useCallback((next: GameStats) => {
    setStats(next);
    if (next.multiplier < MULT_CAP || capShownRef.current) return;

    capShownRef.current = true;
    engineRef.current?.pause();
    setWithdrawStats(next);
    setWithdrawMilestone(true);
    setWithdrawOpen(true);
  }, []);

  const handleDeath = useCallback((next: GameStats) => {
    setFinalStats(next);
    setSession((current) => ({ ...current, rounds: current.rounds + 1 }));
    setPhase("dead");
  }, []);

  const handleCollect = useCallback(() => setPulse((value) => value + 1), []);

  const openWithdraw = useCallback((current: GameStats) => {
    engineRef.current?.pause();
    setWithdrawStats(current);
    setWithdrawMilestone(false);
    setWithdrawOpen(true);
  }, []);

  const closeWithdraw = useCallback(() => {
    setWithdrawOpen(false);
    if (phase !== "menu") engineRef.current?.resume();
  }, [phase]);

  const confirmWithdraw = useCallback(() => {
    const amount = withdrawStats.value;
    setSession((current) => ({
      balance: current.balance + amount,
      bestRound: Math.max(current.bestRound, amount),
      rounds: current.rounds + 1,
    }));
    setPhase("menu");
  }, [withdrawStats.value]);

  const displayStats = phase === "dead" ? finalStats : stats;

  return (
    <>
      {phase === "menu" ? (
        embedded ? (
          <LobbyScreen session={session} onStart={startRound} />
        ) : (
          <MenuScreen session={session} onStart={startRound} />
        )
      ) : (
        <div
          className={
            embedded
              ? "relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-arena lg:h-dvh"
              : "relative h-dvh w-full overflow-hidden bg-arena"
          }
        >
          <GameCanvas
            key={runId}
            playerName={PLAYER_NAME}
            soundOn={soundOn}
            engineRef={engineRef}
            onStats={handleStats}
            onDeath={handleDeath}
            onCollect={handleCollect}
          />

          <GameHud
            stats={displayStats}
            balance={session.balance}
            soundOn={soundOn}
            pulse={pulse}
            onBack={() => setPhase("menu")}
            onToggleSound={() => setSoundOn((value) => !value)}
            onWithdraw={() => openWithdraw(displayStats)}
          />

          {phase === "dead" && (
            <DeathOverlay
              stats={finalStats}
              onRestart={startRound}
              onMenu={() => setPhase("menu")}
            />
          )}
        </div>
      )}

      <WithdrawDialog
        open={withdrawOpen}
        stats={withdrawStats}
        milestone={withdrawMilestone}
        onClose={closeWithdraw}
        onConfirm={confirmWithdraw}
      />
    </>
  );
}
