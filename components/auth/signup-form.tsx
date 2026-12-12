'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { authClient } from '@/lib/auth-client'
import { formatBRL } from '@/lib/game/format'
import { cn } from '@/lib/utils'

type FormState = {
  name: string
  email: string
  phone: string
  password: string
  confirm: string
  terms: boolean
  invite: string
}

type Errors = Partial<Record<keyof FormState, string>>

const BENEFITS = [
  { icon: Gift, title: 'Bônus de boas-vindas', text: 'Crédito de treino liberado no primeiro acesso.' },
  { icon: Sparkles, title: 'Caixas surpresa', text: 'Multiplicadores de até 500× nas caixas Ovo, Ninho e Toca.' },
  { icon: ShieldCheck, title: 'Saque via PIX', text: 'Retire quando quiser, com conferência de segurança.' },
]

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function passwordScore(password: string): number {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

const STRENGTH_LABEL = ['Muito fraca', 'Fraca', 'Razoável', 'Boa', 'Forte']

type Props = {
  origem?: string
  valor?: string
  codigo?: string
}

export function SignupForm({ origem, valor, codigo }: Props) {
  const router = useRouter()
  const trainingValue = Number(valor)
  const hasTrainingValue = Number.isFinite(trainingValue) && trainingValue > 0
  const fromTraining = origem === 'retirada' || origem === 'batida'

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    terms: false,
    invite: codigo ?? '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const strength = passwordScore(form.password)

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function validate(): Errors {
    const next: Errors = {}
    if (form.name.trim().length < 3) next.name = 'Informe seu nome completo.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Informe um e-mail válido.'
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Informe um telefone com DDD.'
    if (form.password.length < 8) next.password = 'A senha precisa ter ao menos 8 caracteres.'
    if (form.confirm !== form.password) next.confirm = 'As senhas não conferem.'
    if (!form.terms) next.terms = 'É preciso aceitar os termos para continuar.'
    return next
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (pending) return

    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setError(null)
    setPending(true)

    const { error: authError } = await authClient.signUp.email({
      email: form.email.trim(),
      password: form.password,
      name: form.name.trim(),
      phone: form.phone.trim(),
      referredBy: form.invite.trim().toUpperCase(),
    })

    if (authError) {
      setError(
        authError.message?.toLowerCase().includes('exist')
          ? 'Já existe uma conta com este e-mail.'
          : 'Não foi possível criar a conta. Confira os dados e tente novamente.',
      )
      setPending(false)
      return
    }

    setPending(false)
    setDone(true)
    router.refresh()
  }

  return (
    <main className="relative min-h-dvh bg-background">
      <div aria-hidden="true" className="arena-grid pointer-events-none fixed inset-0" />

      <div className="relative mx-auto grid min-h-dvh w-full max-w-[1180px] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden flex-col justify-between border-r border-border/60 p-10 lg:flex">
          <Link
            href="/"
            aria-label="SnakePay — página inicial"
            className="w-fit rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <Logo />
          </Link>

          <div>
            <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              <span aria-hidden="true" className="h-px w-6 bg-gold/50" />
              Criar conta
            </p>
            <h1 className="mt-4 font-display text-[44px] leading-[0.98] tracking-tight text-balance text-foreground">
              Sua próxima rodada começa aqui.
            </h1>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-pretty text-muted-foreground">
              Crie sua conta em menos de um minuto e receba um crédito de treino para conhecer a arena.
            </p>

            <ul className="mt-8 space-y-4">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon
                return (
                  <li key={benefit.title} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-gold/[0.08] text-gold">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12.5px] font-semibold text-foreground">{benefit.title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{benefit.text}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
            Conteúdo destinado a maiores de 18 anos. Jogue com responsabilidade.
          </p>
        </aside>

        <section className="flex flex-col px-4 py-6 sm:px-8 lg:justify-center lg:px-12 lg:py-10">
          <div className="flex items-center justify-between gap-3 lg:hidden">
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

          {done ? (
            <div className="mt-6 rounded-3xl border border-positive/25 bg-card/70 p-6 text-center lg:mt-0">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-positive/12 text-positive">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-[28px] leading-tight text-foreground">Cadastro concluído</h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                Bem-vindo, {form.name.split(' ')[0] || 'jogador'}. Sua conta está pronta — deposite para jogar valendo.
              </p>
              <Link
                href="/carteira/depositar"
                className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-sm font-bold text-background transition hover:brightness-110"
              >
                Depositar e jogar
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/jogar"
                className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-xl border border-foreground/15 text-[12.5px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground"
              >
                Explorar o app
              </Link>
            </div>
          ) : (
            <div className="mt-6 lg:mt-0">
              <div className="lg:hidden">
                <h1 className="font-display text-[26px] leading-tight text-foreground">Criar sua conta</h1>
                <p className="mt-1 text-[12px] text-muted-foreground">Leva menos de um minuto.</p>
              </div>
              <div className="hidden lg:block">
                <h2 className="font-display text-[30px] leading-tight text-foreground">Criar sua conta</h2>
                <p className="mt-1.5 text-[12.5px] text-muted-foreground">
                  Já tem conta?{' '}
                  <Link href="/jogar" className="font-medium text-gold transition hover:text-gold/80">
                    Entrar
                  </Link>
                </p>
              </div>

              {fromTraining && hasTrainingValue ? (
                <div className="mt-4 rounded-2xl border border-gold/25 bg-gold/[0.07] p-3.5 lg:mt-5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-gold">
                    Sua rodada no treino
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/80">
                    Você chegou a{' '}
                    <span className="font-semibold tabular-nums text-gold">{formatBRL(trainingValue)}</span>{' '}
                    no modo treino. Crie sua conta e deposite para jogar valendo.
                  </p>
                </div>
              ) : null}

              <form onSubmit={submit} noValidate className="mt-4 space-y-3 lg:mt-6">
                <div>
                  <label htmlFor="signup-name" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Nome completo
                  </label>
                  <div
                    className={cn(
                      'mt-1.5 flex items-center gap-2 rounded-xl border bg-background/60 px-3 transition focus-within:border-gold/50',
                      errors.name ? 'border-destructive/60' : 'border-border',
                    )}
                  >
                    <User className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-name"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      autoComplete="name"
                      placeholder="Como no seu documento"
                      aria-invalid={Boolean(errors.name)}
                      className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                  </div>
                  {errors.name ? <p className="mt-1 text-[10.5px] text-destructive">{errors.name}</p> : null}
                </div>

                <div>
                  <label htmlFor="signup-email" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    E-mail
                  </label>
                  <div
                    className={cn(
                      'mt-1.5 flex items-center gap-2 rounded-xl border bg-background/60 px-3 transition focus-within:border-gold/50',
                      errors.email ? 'border-destructive/60' : 'border-border',
                    )}
                  >
                    <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                      autoComplete="email"
                      placeholder="voce@email.com"
                      aria-invalid={Boolean(errors.email)}
                      className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                  </div>
                  {errors.email ? <p className="mt-1 text-[10.5px] text-destructive">{errors.email}</p> : null}
                </div>

                <div>
                  <label htmlFor="signup-phone" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Telefone
                  </label>
                  <div
                    className={cn(
                      'mt-1.5 flex items-center gap-2 rounded-xl border bg-background/60 px-3 transition focus-within:border-gold/50',
                      errors.phone ? 'border-destructive/60' : 'border-border',
                    )}
                  >
                    <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-phone"
                      inputMode="tel"
                      value={form.phone}
                      onChange={(event) => update('phone', formatPhone(event.target.value))}
                      autoComplete="tel"
                      placeholder="(11) 98888-1234"
                      aria-invalid={Boolean(errors.phone)}
                      className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                  </div>
                  {errors.phone ? <p className="mt-1 text-[10.5px] text-destructive">{errors.phone}</p> : null}
                </div>

                <div>
                  <label htmlFor="signup-invite" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Código de convite (opcional)
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 transition focus-within:border-gold/50">
                    <Gift className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-invite"
                      value={form.invite}
                      onChange={(event) => update('invite', event.target.value.toUpperCase())}
                      placeholder="SNAKE-XXXXXX"
                      className="h-11 w-full bg-transparent font-mono text-[13px] tracking-[0.06em] text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                  </div>
                  <p className="mt-1 text-[10.5px] text-muted-foreground">
                    Se um amigo te indicou, use o código dele. Vocês dois ganham R$ 20,00 após a sua primeira rodada.
                  </p>
                </div>

                <div>
                  <label htmlFor="signup-password" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Senha
                  </label>
                  <div
                    className={cn(
                      'mt-1.5 flex items-center gap-2 rounded-xl border bg-background/60 px-3 transition focus-within:border-gold/50',
                      errors.password ? 'border-destructive/60' : 'border-border',
                    )}
                  >
                    <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(event) => update('password', event.target.value)}
                      autoComplete="new-password"
                      placeholder="Mínimo de 8 caracteres"
                      aria-invalid={Boolean(errors.password)}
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
                  {form.password ? (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[0, 1, 2, 3].map((index) => (
                          <span
                            key={index}
                            className={cn(
                              'h-1 flex-1 rounded-full transition-colors',
                              index < strength
                                ? strength <= 1
                                  ? 'bg-destructive'
                                  : strength === 2
                                    ? 'bg-gold-shine'
                                    : 'bg-positive'
                                : 'bg-foreground/10',
                            )}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted-foreground">
                        {STRENGTH_LABEL[strength]}
                      </span>
                    </div>
                  ) : null}
                  {errors.password ? <p className="mt-1 text-[10.5px] text-destructive">{errors.password}</p> : null}
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    Confirmar senha
                  </label>
                  <div
                    className={cn(
                      'mt-1.5 flex items-center gap-2 rounded-xl border bg-background/60 px-3 transition focus-within:border-gold/50',
                      errors.confirm ? 'border-destructive/60' : 'border-border',
                    )}
                  >
                    <Lock className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <input
                      id="signup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={form.confirm}
                      onChange={(event) => update('confirm', event.target.value)}
                      autoComplete="new-password"
                      placeholder="Repita a senha"
                      aria-invalid={Boolean(errors.confirm)}
                      className="h-11 w-full bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60"
                    />
                    {form.confirm && form.confirm === form.password ? (
                      <Check className="h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                    ) : null}
                  </div>
                  {errors.confirm ? <p className="mt-1 text-[10.5px] text-destructive">{errors.confirm}</p> : null}
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/70 bg-card/40 p-3">
                    <input
                      type="checkbox"
                      checked={form.terms}
                      onChange={(event) => update('terms', event.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--gold)]"
                    />
                    <span className="text-[11px] leading-relaxed text-muted-foreground">
                      Tenho 18 anos ou mais e aceito os{' '}
                      <span className="font-medium text-foreground/80">termos de uso</span> e a{' '}
                      <span className="font-medium text-foreground/80">política de privacidade</span>.
                    </span>
                  </label>
                  {errors.terms ? <p className="mt-1 text-[10.5px] text-destructive">{errors.terms}</p> : null}
                </div>

                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive"
                  >
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-shine text-sm font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.99] disabled:opacity-60"
                >
                  {pending ? 'Criando conta…' : 'Criar conta'}
                  {pending ? null : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </button>

                <p className="text-center text-[11px] text-muted-foreground lg:hidden">
                  Já tem conta?{' '}
                  <Link href="/jogar" className="font-medium text-gold">
                    Entrar
                  </Link>
                </p>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
