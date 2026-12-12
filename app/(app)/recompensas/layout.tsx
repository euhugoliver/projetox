import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Recompensas — SnakePay',
  description: 'Bônus diário, missões e conquistas da sua conta.',
}

export default function RewardsLayout({ children }: { children: React.ReactNode }) {
  return children
}
