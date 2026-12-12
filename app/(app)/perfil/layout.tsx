import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Perfil — SnakePay',
  description: 'Seus dados pessoais, segurança e preferências.',
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return children
}
