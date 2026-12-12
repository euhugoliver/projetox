import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app/app-shell'
import { WalletProvider } from '@/components/app/wallet-provider'
import { auth } from '@/lib/auth'
import { ensureWallet, getBalanceCents, listTransactions, toReais } from '@/lib/wallet'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  const userId = session.user.id
  await ensureWallet(userId)

  const [balanceCents, transactions] = await Promise.all([
    getBalanceCents(userId),
    listTransactions(userId),
  ])

  return (
    <WalletProvider
      initialBalance={toReais(balanceCents)}
      initialTransactions={transactions}
      user={{
        id: userId,
        name: session.user.name,
        email: session.user.email,
        role: (session.user as { role?: string }).role ?? 'player',
      }}
    >
      <AppShell>{children}</AppShell>
    </WalletProvider>
  )
}
