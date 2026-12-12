import type { Metadata } from 'next'
import { GameShell } from '@/components/game/game-shell'

export const metadata: Metadata = {
  title: 'Treino gratuito — SnakePay',
  description:
    'Aprenda a jogar SnakePay com R$ 5,00 simulados. Colete bolinhas, acompanhe o multiplicador e retire antes de bater.',
}

export default function TrainingPage() {
  return <GameShell />
}
