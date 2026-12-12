import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { RewardsView } from '@/components/app/rewards-view'
import { auth } from '@/lib/auth'
import { getRewards } from '@/lib/rewards'
import { countRounds, getAccount, getBestMultiplier } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Recompensas — SnakePay',
  description: 'Bônus diário, missões e conquistas calculados a partir das suas rodadas.',
}

export default async function RewardsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const userId = session.user.id
  const account = await getAccount(userId)
  if (!account) redirect('/entrar')

  const [rewards, totalRounds, bestMultiplier] = await Promise.all([
    getRewards(userId, account.referralCode ?? null),
    countRounds(userId),
    getBestMultiplier(userId),
  ])

  return <RewardsView initialRewards={rewards} totalRounds={totalRounds} bestMultiplier={bestMultiplier} />
}
