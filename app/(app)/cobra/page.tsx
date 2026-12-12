import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { SkinsView } from '@/components/app/skins-view'
import { auth } from '@/lib/auth'
import { countRounds, getAccount } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Minha cobra — SnakePay',
  description: 'Escolha a aparência da sua cobra na arena. Skins não mudam as regras do jogo.',
}

export default async function SnakePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const userId = session.user.id
  const [account, totalRounds] = await Promise.all([getAccount(userId), countRounds(userId)])
  if (!account) redirect('/entrar')

  return (
    <SkinsView
      equipped={account.skin}
      nickname={account.nickname ?? session.user.name}
      totalRounds={totalRounds}
    />
  )
}
