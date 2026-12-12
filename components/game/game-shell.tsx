'use client'

import { useCallback, useRef, useState } from 'react'
import type { DemoSession } from '@/components/landing/demo-section'
import { useWalletOptional } from '@/components/app/wallet-provider'
import { settleSnakeRoundAction, startSnakeRoundAction } from '@/app/actions/game'
import type { Round } from '@/lib/app/data'
import { BASE_ROUND_VALUE, BOT_COUNT, MULT_CAP, START_LENGTH } from '@/lib/game/constants'
import type { GameStats, SnakeGame } from '@/lib/game/engine'
import { GameCanvas } from './game-canvas'
import { GameHud } from './game-hud'
import { LobbyScreen } from './lobby-screen'
import { MenuScreen } from './menu-screen'
import { DeathOverlay } from './death-overlay'
import { WithdrawDialog } from './withdraw-dialog'

type Phase = 'menu' | 'playing' | 'dead'
type Mode = 'real' | 'demo'

const PLAYER_NAME = 'Você'

function initialStats(baseValue: number): GameStats {
  return {
    value: baseValue,
    multiplier: 1,
    orbs: 0,
    boosting: false,
    length: START_LENGTH,
    rank: 1,
    total: BOT_COUNT + 1,
    elapsed: 0,
    cause: null,
    seed: '',
    delta: 0,
    peak: 1,
    low: 1,
    ticks: 0,
    history: [1],
  }
}

const INITIAL_SESSION: DemoSession = { balance: 0, bestRound: 0, rounds: 0 }

type Props = {
  embedded?: boolean
  mode?: Mode
  recentRounds?: Round[]
  playerName?: string
  equippedSkin?: string | null
  totalRounds?: number
}

export function GameShell({
  embedded = false,
  mode = 'demo',
  recentRounds = [],
  playerName = 'Jogador',
  equippedSkin = null,
  totalRounds = 0,
}: Props) {
  const wallet = useWalletOptional()
  const real = mode === 'real' && wallet !== null

  const [phase, setPhase] = useState<Phase>('menu')
  const [runId, setRunId] = useState(0)
  const [bet, setBet] = useState(BASE_ROUND_VALUE)
  const [stats, setStats] = useState<GameStats>(() => initialStats(BASE_ROUND_VALUE))
  const [finalStats, setFinalStats] = useState<GameStats>(() => initialStats(BASE_ROUND_VALUE))
  const [session, setSession] = useState<DemoSession>(INITIAL_SESSION)
  const [soundOn, setSoundOn] = useState(true)
  const [pulse, setPulse] = useState(0)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [withdrawStats, setWithdrawStats] = useState<GameStats>(() => initialStats(BASE_ROUND_VALUE))
  const [withdrawMilestone, setWithdrawMilestone] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [settled, setSettled] = useState<{ payout: number; multiplier: number } | null>(null)

  const engineRef = useRef<SnakeGame | null>(null)
  const capShownRef = useRef(false)
  const roundIdRef = useRef<string | null>(null)
  const settlingRef = useRef(false)

  const baseValue = real ? bet : BASE_ROUND_VALUE

  const startRound = useCallback(async () => {
    if (starting) return
    setError(null)

    if (real && wallet) {
      setStarting(true)
      const result = await startSnakeRoundAction(bet)
      setStarting(false)

      if (!result.ok) {
        setError(result.error)
        return
      }

      wallet.applySnapshot(result.data.snapshot)
      roundIdRef.current = result.data.roundId
    }

    settlingRef.current = false
    setSettled(null)
    capShownRef.current = false
    setStats(initialStats(baseValue))
    setWithdrawMilestone(false)
    setWithdrawOpen(false)
    setRunId((id) => id + 1)
    setPhase('playing')
  }, [starting, real, wallet, bet, baseValue])

  const settle = useCallback(
    async (multiplier: number) => {
      if (!real || !wallet || settlingRef.current) return
      const roundId = roundIdRef.current
      if (!roundId) return

      settlingRef.current = true
      roundIdRef.current = null

      const result = await settleSnakeRoundAction(roundId, multiplier)
      if (!result.ok) {
        setError(result.error)
        return
      }

      wallet.applySnapshot(result.data.snapshot)
      setSettled({ payout: result.data.payout, multiplier: result.data.multiplier })
    },
    [real, wallet],
  )

  const handleStats = useCallback(
    (next: GameStats) => {
      setStats(next)
      if (next.multiplier < MULT_CAP || capShownRef.current) return

      capShownRef.current = true
      engineRef.current?.pause()
      setWithdrawStats(next)
      setWithdrawMilestone(true)
      setWithdrawOpen(true)
    },
    [],
  )

  const handleDeath = useCallback(
    (next: GameStats) => {
      setFinalStats(next)
      setSession((current) => ({ ...current, rounds: current.rounds + 1 }))
      setPhase('dead')
      void settle(0)
    },
    [settle],
  )

  const handleCollect = useCallback(() => setPulse((value) => value + 1), [])

  const openWithdraw = useCallback((current: GameStats) => {
    engineRef.current?.pause()
    setWithdrawStats(current)
    setWithdrawMilestone(false)
    setWithdrawOpen(true)
  }, [])

  const closeWithdraw = useCallback(() => {
    setWithdrawOpen(false)
    if (phase !== 'menu') engineRef.current?.resume()
  }, [phase])

  const confirmWithdraw = useCallback(async () => {
    const current = withdrawStats
    setWithdrawOpen(false)

    if (real && wallet) {
      await settle(current.multiplier)
    } else {
      setSession((value) => ({
        balance: value.balance + current.value,
        bestRound: Math.max(value.bestRound, current.value),
        rounds: value.rounds + 1,
      }))
    }

    setPhase('menu')
  }, [withdrawStats, real, wallet, settle])

  const displayStats = phase === 'dead' ? finalStats : stats
  const balance = real && wallet ? wallet.balance : session.balance

  return (
    <>
      {phase === 'menu' ? (
        embedded ? (
          <LobbyScreen
            mode={real ? 'real' : 'demo'}
            balance={balance}
            recentRounds={real ? recentRounds : []}
            bet={bet}
            onBetChange={setBet}
            onStart={startRound}
            starting={starting}
            error={error}
            playerName={playerName}
            equippedSkin={equippedSkin}
            totalRounds={totalRounds}
          />
        ) : (
          <MenuScreen session={session} onStart={startRound} />
        )
      ) : (
        <div
          className={
            embedded
              ? 'relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-arena lg:h-[calc(100dvh-4rem)]'
              : 'relative h-dvh w-full overflow-hidden bg-arena'
          }
        >
          <GameCanvas
            key={runId}
            playerName={PLAYER_NAME}
            soundOn={soundOn}
            baseValue={baseValue}
            engineRef={engineRef}
            onStats={handleStats}
            onDeath={handleDeath}
            onCollect={handleCollect}
          />

          <GameHud
            stats={displayStats}
            balance={balance}
            mode={real ? 'real' : 'demo'}
            soundOn={soundOn}
            pulse={pulse}
            onBack={() => setPhase('menu')}
            onToggleSound={() => setSoundOn((value) => !value)}
            onWithdraw={() => openWithdraw(displayStats)}
          />

          {phase === 'dead' && (
            <DeathOverlay
              stats={finalStats}
              mode={real ? 'real' : 'demo'}
              bet={baseValue}
              settled={settled}
              onRestart={startRound}
              onMenu={() => setPhase('menu')}
            />
          )}
        </div>
      )}

      <WithdrawDialog
        open={withdrawOpen}
        stats={withdrawStats}
        mode={real ? 'real' : 'demo'}
        bet={baseValue}
        milestone={withdrawMilestone}
        onClose={closeWithdraw}
        onConfirm={confirmWithdraw}
      />
    </>
  )
}
