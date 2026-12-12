import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { GameShell } from '@/components/game/game-shell'
import { auth } from '@/lib/auth'
import { countRounds, getAccount, listRounds } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Jogar — SnakePay',
  description: 'Entre na arena, colete bolinhas e retire antes de bater.',
}

export default async function PlayPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const userId = session.user.id
  const [rounds, account, totalRounds] = await Promise.all([
    listRounds(userId, 5, 'arena'),
    getAccount(userId),
    countRounds(userId),
  ])

  return (
    <GameShell
      embedded
      mode="real"
      recentRounds={rounds}
      playerName={account?.nickname ?? session.user.name}
      equippedSkin={account?.skin ?? null}
      totalRounds={totalRounds}
    />
  )
}
