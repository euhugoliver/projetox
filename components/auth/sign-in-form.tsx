'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'

export function SignInForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return

    setError(null)
    setPending(true)

    const { error: authError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    })

    if (authError) {
      setError('E-mail ou senha incorretos.')
      setPending(false)
      return
    }

    router.push('/jogar')
    router.refresh()
  }

  return (
    <main className="relative min-h-dvh bg-background">
      <div aria-hidden="true" className="arena-grid pointer-events-none fixed inset-0" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-4 py-6 sm:px-8 lg:justify-center">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="SnakePay — página inicial">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar
          </Link>
        </div>

        <div className="mt-8 lg:mt-10">
          <h1 className="font-display text-[30px] leading-tight text-foreground">Entrar na sua conta</h1>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            Ainda não tem conta?{' '}
            <Link href="/cadastro" className="font-medium text-gold transition hover:text-gold/80">
              Criar conta
            </Link>
          </p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-3">
            <div>
              <label htmlFor="signin-email" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                E-mail
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 transition focus-within:border-gold/50">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                  placeholder="voce@email.com"
                  className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signin-password" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                Senha
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 transition focus-within:border-gold/50">
                <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  placeholder="Sua senha"
                  className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="shrink-0 text-muted-foreground transition hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className={cn('rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive')}
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-sm font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] disabled:opacity-60"
            >
              {pending ? 'Entrando…' : 'Entrar'}
              {pending ? null : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          <p className="mt-6 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
            Conteúdo destinado a maiores de 18 anos. Jogue com responsabilidade.
          </p>
        </div>
      </div>
    </main>
  )
}
