'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, KeyRound, Save, ShieldCheck } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel } from '@/components/app/ui'
import { updateProfileAction } from '@/app/actions/wallet'
import { authClient } from '@/lib/auth-client'
import { formatDate } from '@/lib/format-date'
import { cn } from '@/lib/utils'

type Account = {
  name: string
  email: string
  phone: string
  role: string
  referralCode: string
  createdAt: string
}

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

export function ProfileView({ account }: { account: Account }) {
  const router = useRouter()
  const [name, setName] = useState(account.name)
  const [phone, setPhone] = useState(account.phone)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordFeedback, setPasswordFeedback] = useState<{ tone: 'ok' | 'error'; message: string } | null>(null)
  const [changingPassword, setChangingPassword] = useState(false)

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault()
    if (saving) return

    setSaving(true)
    setProfileError(null)
    const result = await updateProfileAction(name, phone)
    setSaving(false)

    if (!result.ok) {
      setProfileError(result.error)
      return
    }

    setSaved(true)
    router.refresh()
    setTimeout(() => setSaved(false), 2500)
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault()
    if (changingPassword) return

    if (newPassword.length < 8) {
      setPasswordFeedback({ tone: 'error', message: 'A nova senha precisa ter ao menos 8 caracteres.' })
      return
    }

    setChangingPassword(true)
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    })
    setChangingPassword(false)

    if (error) {
      setPasswordFeedback({ tone: 'error', message: 'Não foi possível trocar a senha. Confira a senha atual.' })
      return
    }

    setPasswordFeedback({ tone: 'ok', message: 'Senha atualizada com sucesso.' })
    setCurrentPassword('')
    setNewPassword('')
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Conta"
        title="Perfil"
        description="Mantenha seus dados atualizados para receber saques sem atraso."
        actions={<Badge tone="positive">Conta ativa</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Panel title="Dados pessoais" description="Informações usadas na sua conta">
          <form className="space-y-3" onSubmit={saveProfile}>
            <Field id="profile-name" label="Nome completo" value={name} onChange={setName} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="profile-email" label="E-mail" type="email" value={account.email} disabled hint="Não é possível alterar" />
              <Field id="profile-phone" label="Telefone" value={phone} onChange={setPhone} placeholder="(11) 98888-1234" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="profile-created" label="Conta criada em" value={formatDate(account.createdAt)} disabled />
              <Field
                id="profile-code"
                label="Código de convite"
                value={account.referralCode || '—'}
                disabled
                hint="Compartilhe em Indicar amigos"
              />
            </div>

            {profileError ? (
              <p role="alert" className="rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive">
                {profileError}
              </p>
            ) : null}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold-shine px-5 text-[12.5px] font-bold text-background transition hover:brightness-110 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Salvando…' : 'Salvar alterações'}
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
            <form className="space-y-3" onSubmit={changePassword}>
              <Field
                id="profile-current"
                label="Senha atual"
                type="password"
                value={currentPassword}
                onChange={setCurrentPassword}
                placeholder="••••••••"
              />
              <Field
                id="profile-new"
                label="Nova senha"
                type="password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Mínimo de 8 caracteres"
              />
              <button
                type="submit"
                disabled={changingPassword || currentPassword.length === 0 || newPassword.length === 0}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-foreground/15 text-[12px] font-semibold text-foreground/80 transition hover:border-foreground/30 hover:text-foreground disabled:opacity-50"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                {changingPassword ? 'Atualizando…' : 'Atualizar senha'}
              </button>
            </form>

            {passwordFeedback ? (
              <p
                className={cn(
                  'mt-3 rounded-xl border px-3 py-2.5 text-[11.5px] leading-relaxed',
                  passwordFeedback.tone === 'ok'
                    ? 'border-positive/25 bg-positive/[0.08] text-positive'
                    : 'border-destructive/25 bg-destructive/[0.08] text-destructive',
                )}
              >
                {passwordFeedback.message}
              </p>
            ) : null}
          </Panel>

          <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-card/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
            Seus dados ficam salvos na sua conta e são usados apenas para o funcionamento do jogo.
          </p>
        </div>
      </div>
    </PageShell>
  )
}
