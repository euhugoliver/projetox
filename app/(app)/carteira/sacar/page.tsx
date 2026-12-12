import type { Metadata } from 'next'
import { WalletView } from '@/components/app/wallet-view'

export const metadata: Metadata = {
  title: 'Sacar — SnakePay',
  description: 'Solicite o saque do seu saldo via PIX.',
}

export default function WithdrawPage() {
  return <WalletView tab="sacar" />
}
