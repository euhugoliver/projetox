import { AppShell } from '@/components/app/app-shell'
import { WalletProvider } from '@/components/app/wallet-provider'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <WalletProvider>
      <AppShell>{children}</AppShell>
    </WalletProvider>
  )
}
