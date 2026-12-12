import type { Metadata } from 'next'
import { WalletView } from '@/components/app/wallet-view'

export const metadata: Metadata = {
  title: 'Extrato — SnakePay',
  description: 'Acompanhe depósitos, saques, rodadas e bônus.',
}

export default function StatementPage() {
  return <WalletView tab="extrato" />
}
