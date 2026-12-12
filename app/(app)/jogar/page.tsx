import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { GameShell } from '@/components/game/game-shell'
import { auth } from '@/lib/auth'
import { listRounds } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Jogar — SnakePay',
  description: 'Entre na arena, colete bolinhas e retire antes de bater.',
}

export default async function PlayPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const rounds = await listRounds(session.user.id, 5, 'arena')
  return <GameShell embedded mode="real" recentRounds={rounds} />
}
