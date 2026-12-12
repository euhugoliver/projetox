'use client'

import { useState } from 'react'
import { Check, Info, Lock, Sparkles, User } from 'lucide-react'
import { setNicknameAction, setSkinAction } from '@/app/actions/wallet'
import { SnakePreview } from '@/components/game/snake-preview'
import { SnakeSwatch } from '@/components/game/snake-swatch'
import { DEFAULT_SKIN_ID, SKINS, skinById } from '@/lib/app/data'
import { cn } from '@/lib/utils'

const NICKNAME_PATTERN = /^[A-Za-z0-9_.-]{3,16}$/
const NICKNAME_HINT = '3 a 16 caracteres: letras, números, _ . -'

type Props = {
  equipped: string | null
  nickname: string
  totalRounds: number
}

export function SkinsView({ equipped, nickname, totalRounds }: Props) {
  const [skinId, setSkinId] = useState(equipped ?? DEFAULT_SKIN_ID)
  const [savingSkin, setSavingSkin] = useState(false)
  const [skinError, setSkinError] = useState<string | null>(null)

  const [nickDraft, setNickDraft] = useState(nickname)
  const [savedNick, setSavedNick] = useState(nickname)
  const [savingNick, setSavingNick] = useState(false)
  const [nickError, setNickError] = useState<string | null>(null)
  const [nickSaved, setNickSaved] = useState(false)

  const skin = skinById(skinId)
  const unlockedCount = SKINS.filter((item) => totalRounds >= item.requirement).length
  const nickValid = NICKNAME_PATTERN.test(nickDraft.trim())
  const nickDirty = nickDraft.trim() !== savedNick
  const previewNick = nickValid ? nickDraft.trim() : savedNick

  async function chooseSkin(id: string) {
    if (id === skinId || savingSkin) return
    const previous = skinId
    setSkinId(id)
    setSavingSkin(true)
    setSkinError(null)

    const result = await setSkinAction(id)
    setSavingSkin(false)

    if (!result.ok) {
      setSkinId(previous)
      setSkinError(result.error)
    }
  }

  async function saveNickname() {
    if (savingNick || !nickValid || !nickDirty) return
    setSavingNick(true)
    setNickError(null)

    const result = await setNicknameAction(nickDraft.trim())
    setSavingNick(false)

    if (!result.ok) {
      setNickError(result.error)
      return
    }

    setSavedNick(nickDraft.trim())
    setNickSaved(true)
    setTimeout(() => setNickSaved(false), 2200)
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <header>
        <h1 className="font-display text-[26px] leading-[1.05] tracking-tight text-balance text-foreground sm:text-[34px]">
          Minha cobra
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-pretty text-muted-foreground sm:text-sm">
          Escolha o visual e o apelido que aparecem no jogo.
        </p>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-stretch">
        <section className="relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(90% 80% at 50% 45%, ${skin.color}1f, transparent 70%)` }}
          />

          <div className="relative flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-2.5 py-1">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: skin.color }} />
              <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-foreground/80">
                {previewNick}
              </span>
            </span>
            <span className="shrink-0 rounded-full border border-border/70 bg-background/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {skin.name} · {skin.pattern}
            </span>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-6 py-8 sm:py-10">
            <SnakePreview color={skin.color} dark={skin.dark} className="max-w-[300px]" />
          </div>

          <div className="relative flex items-start gap-2 border-t border-border/60 px-4 py-3 sm:px-5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              Só visual: skins não mudam as regras nem as chances.
            </p>
          </div>
        </section>

        <div className="grid content-start gap-4">
          <section className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
            <label htmlFor="nickname" className="text-[13px] font-semibold tracking-tight text-foreground">
              Apelido
            </label>

            <div className="mt-3 flex h-12 items-center gap-2 rounded-xl border border-border/70 bg-background/50 px-3.5 transition focus-within:border-gold/50">
              <User className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                id="nickname"
                value={nickDraft}
                onChange={(event) => setNickDraft(event.target.value.slice(0, 16))}
                onBlur={saveNickname}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void saveNickname()
                  }
                }}
                maxLength={16}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!nickValid}
                aria-describedby="nickname-hint"
                className="h-full w-full bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground/60"
              />
              <span className="shrink-0 font-mono text-[10.5px] tabular-nums text-muted-foreground">
                {nickDraft.length}/16
              </span>
            </div>

            <p
              id="nickname-hint"
              className={cn('mt-2 text-[11.5px] leading-relaxed', nickError ? 'text-destructive' : 'text-muted-foreground')}
            >
              {nickError ?? NICKNAME_HINT}
            </p>

            {nickSaved ? (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-positive">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Apelido salvo
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-foreground">
                <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                Skin
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {unlockedCount}/{SKINS.length} liberadas
              </span>
            </div>

            <ul className="mt-3.5 grid grid-cols-3 gap-2.5">
              {SKINS.map((item) => {
                const unlocked = totalRounds >= item.requirement
                const active = item.id === skinId

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => unlocked && void chooseSkin(item.id)}
                      disabled={!unlocked || savingSkin}
                      aria-pressed={active}
                      aria-label={
                        unlocked
                          ? `Usar skin ${item.name}`
                          : `${item.name} — desbloqueia com ${item.requirement} rodadas`
                      }
                      className={cn(
                        'relative flex w-full flex-col items-center gap-2 rounded-xl border px-2 pb-2.5 pt-5 transition',
                        active
                          ? 'border-gold/60 bg-gold/[0.08]'
                          : unlocked
                            ? 'border-border/70 bg-surface/30 hover:border-foreground/25'
                            : 'cursor-not-allowed border-border/50 bg-background/40 opacity-55',
                      )}
                    >
                      <SnakeSwatch color={item.color} dark={item.dark} className="w-full max-w-[56px]" />
                      <span className="text-[11.5px] font-semibold text-foreground">{item.name}</span>

                      {!unlocked ? (
                        <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full border border-border/70 bg-background/80 px-1.5 py-0.5 font-mono text-[8.5px] tabular-nums text-muted-foreground">
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                          {item.requirement}
                        </span>
                      ) : null}

                      {active ? (
                        <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold-shine text-background">
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>

            {skinError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive"
              >
                {skinError}
              </p>
            ) : null}

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              {totalRounds} rodadas concluídas
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
