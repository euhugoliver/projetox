import type { Metadata } from 'next'
import { WalletView } from '@/components/app/wallet-view'

export const metadata: Metadata = {
  title: 'Depositar — SnakePay',
  description: 'Adicione saldo à sua conta via PIX.',
}

export default function DepositPage() {
  return <WalletView tab="depositar" />
}
