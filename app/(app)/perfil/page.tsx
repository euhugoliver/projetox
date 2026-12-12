'use client'

import { useState } from 'react'
import { Check, KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel } from '@/components/app/ui'
import { cn } from '@/lib/utils'

type FieldProps = {
  id: string
  label: string
  value: string
  onChange?: (value: string) => void
  type?: string
  placeholder?: string
  disabled?: boolean
  hint?: string
}

function Field({ id, label, value, onChange, type = 'text', placeholder, disabled, hint }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        className={cn(
          'mt-1.5 h-11 w-full rounded-xl border border-border bg-background/60 px-3 text-[13px] text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-gold/50',
          disabled && 'cursor-not-allowed text-muted-foreground',
        )}
      />
      {hint ? <p className="mt-1 text-[10.5px] text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function Toggle({ label, description, defaultOn }: { label: string; description: string; defaultOn: boolean }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[12.5px] font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => setOn((value) => !value)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition',
          on ? 'border-gold/40 bg-gold-shine' : 'border-border bg-surface',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4.5 w-4.5 rounded-full bg-background transition-all',
            on ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
    </div>
  )
}

export default function ProfilePage() {
  const [name, setName] = useState('Ana Ribeiro')
  const [email, setEmail] = useState('ana.ribeiro@email.com')
  const [phone, setPhone] = useState('(11) 98888-1234')
  const [saved, setSaved] = useState(false)

  return (
    <PageShell>
      <PageHeader
        eyebrow="Conta"
        title="Perfil"
        description="Mantenha seus dados atualizados para receber saques sem atraso."
        actions={<Badge tone="positive">Conta verificada</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Panel title="Dados pessoais" description="Informações usadas na sua conta">
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              setSaved(true)
              setTimeout(() => setSaved(false), 2500)
            }}
          >
            <Field id="profile-name" label="Nome completo" value={name} onChange={setName} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="profile-email" label="E-mail" type="email" value={email} onChange={setEmail} />
              <Field id="profile-phone" label="Telefone" value={phone} onChange={setPhone} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="profile-cpf" label="CPF" value="•••.•••.•••-24" disabled hint="Não é possível alterar" />
              <Field id="profile-birth" label="Nascimento" value="14/03/1996" disabled />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold-shine px-5 text-[12.5px] font-bold text-background transition hover:brightness-110"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Salvar alterações
              </button>
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-positive">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Dados atualizados
                </span>
              ) : null}
            </div>
          </form>
        </Panel>

        <div className="space-y-4">
          <Panel title="Segurança" description="Troque sua senha periodicamente">
            <div className="space-y-3">
              <Field id="profile-current" label="Senha atual" type="password" value="" onChange={() => {}} placeholder="••••••••" />
              <Field id="profile-new" label="Nova senha" type="password" value="" onChange={() => {}} placeholder="Mínimo de 8 caracteres" />
              <button
                type="button"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-foreground/15 text-[12px] font-semibold text-foreground/80 transition hover:border-foreground/30 hover:text-foreground"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Atualizar senha
              </button>
            </div>
          </Panel>

          <Panel title="Preferências" description="Como falamos com você">
            <div className="divide-y divide-border/60">
              <Toggle label="Notificações de rodada" description="Avisos quando uma rodada termina." defaultOn />
              <Toggle label="Novidades e bônus" description="E-mails com promoções e recompensas." defaultOn={false} />
            </div>
          </Panel>

          <div className="rounded-2xl border border-destructive/25 bg-destructive/[0.05] p-4">
            <p className="flex items-center gap-2 text-[12.5px] font-semibold text-destructive">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Encerrar conta
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              A conta é desativada e o saldo restante precisa ser sacado antes.
            </p>
            <button
              type="button"
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-destructive/30 px-3 text-[11.5px] font-semibold text-destructive transition hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Solicitar encerramento
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
