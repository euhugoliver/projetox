import type { Metadata } from 'next'
import { GameShell } from '@/components/game/game-shell'

export const metadata: Metadata = {
  title: 'Jogar — SnakePay',
  description: 'Entre na arena, colete bolinhas e retire antes de bater.',
}

export default function PlayPage() {
  return <GameShell embedded />
}
