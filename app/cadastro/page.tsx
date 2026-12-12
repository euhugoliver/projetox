import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { SignupForm } from '@/components/auth/signup-form'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Criar conta — SnakePay',
  description: 'Crie sua conta, deposite via PIX e jogue valendo na arena.',
}

type SearchParams = Promise<{ origem?: string; valor?: string; codigo?: string }>

export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/jogar')

  const params = await searchParams
  return <SignupForm origem={params.origem} valor={params.valor} codigo={params.codigo} />
}
