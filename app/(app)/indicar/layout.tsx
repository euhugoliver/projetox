import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Indicar amigos — SnakePay',
  description: 'Convide amigos e ganhe bônus para os dois lados.',
}

export default function ReferralLayout({ children }: { children: React.ReactNode }) {
  return children
}
