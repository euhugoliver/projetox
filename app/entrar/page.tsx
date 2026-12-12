import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { SignInForm } from '@/components/auth/sign-in-form'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Entrar — SnakePay',
  description: 'Acesse sua conta para jogar, depositar e acompanhar o seu histórico.',
}

export default async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/jogar')

  return <SignInForm />
}
