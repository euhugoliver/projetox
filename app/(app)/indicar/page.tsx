import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ReferralView } from '@/components/app/referral-view'
import { auth } from '@/lib/auth'
import { formatDate } from '@/lib/format-date'
import { getAccount, listReferrals } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Indicar amigos — SnakePay',
  description: 'Convide quem você confia e ganhe bônus para os dois lados.',
}

export default async function ReferralPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const account = await getAccount(session.user.id)
  if (!account) redirect('/entrar')

  const code = account.referralCode ?? ''
  const referrals = code ? await listReferrals(code) : []

  return (
    <ReferralView
      code={code}
      referrals={referrals.map((referral) => ({
        id: referral.id,
        name: referral.name,
        joinedAt: formatDate(referral.createdAt),
        active: referral.rewardedAt !== null,
      }))}
    />
  )
}
