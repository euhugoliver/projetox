import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Minha cobra — SnakePay',
  description: 'Escolha a aparência da sua cobra na arena.',
}

export default function SnakeLayout({ children }: { children: React.ReactNode }) {
  return children
}
