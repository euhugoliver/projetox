import type { Metadata } from 'next'
import { SignupForm } from '@/components/auth/signup-form'

export const metadata: Metadata = {
  title: 'Criar conta — SnakePay',
  description:
    'Crie sua conta em menos de um minuto, deposite via PIX e jogue valendo na arena.',
}

type SearchParams = Promise<{ origem?: string; valor?: string }>

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  return <SignupForm origem={params.origem} valor={params.valor} />
}
