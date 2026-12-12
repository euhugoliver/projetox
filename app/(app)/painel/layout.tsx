import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Painel — SnakePay',
  description: 'Receita, usuários, saques e configuração das caixas em um só lugar.',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
