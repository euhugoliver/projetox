import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ProfileView } from '@/components/app/profile-view'
import { auth } from '@/lib/auth'
import { getAccount } from '@/lib/wallet'

export const metadata: Metadata = {
  title: 'Perfil — SnakePay',
  description: 'Mantenha seus dados atualizados para receber saques sem atraso.',
}

export default async function ProfilePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const account = await getAccount(session.user.id)
  if (!account) redirect('/entrar')

  return (
    <ProfileView
      account={{
        name: account.name,
        email: account.email,
        phone: account.phone ?? '',
        role: account.role,
        referralCode: account.referralCode ?? '',
        createdAt: account.createdAt.toISOString(),
      }}
    />
  )
}
