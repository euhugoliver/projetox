'use client'

import { useState } from 'react'
import { Check, Lock, Palette, Save } from 'lucide-react'
import { Badge, PageHeader, PageShell, Panel } from '@/components/app/ui'
import { setSkinAction } from '@/app/actions/wallet'
import { DEFAULT_SKIN_ID, SKINS, skinById } from '@/lib/app/data'
import { cn } from '@/lib/utils'

export function SkinsView({ equipped, totalRounds }: { equipped: string | null; totalRounds: number }) {
  const [selected, setSelected] = useState(equipped ?? DEFAULT_SKIN_ID)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const skin = skinById(selected)
  const unlockedCount = SKINS.filter((item) => totalRounds >= item.requirement).length

  async function save() {
    if (saving) return
    setSaving(true)
    setError(null)

    const result = await setSkinAction(selected)
    setSaving(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Jogo"
        title="Minha cobra"
        description="Escolha a aparência da sua cobra na arena. Skins não mudam as regras do jogo."
        actions={<Badge tone="gold">{unlockedCount} disponíveis</Badge>}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-5">
          <div aria-hidden="true" className="arena-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted-foreground">Prévia</p>
            <p className="mt-1 font-display text-[24px] leading-none text-foreground">{skin.name}</p>

            <div className="mt-6 flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, index) => (
                <span
                  key={index}
                  className="h-6 w-6 rounded-full"
                  style={{
                    background: index === 0 ? skin.color : skin.dark,
                    opacity: 1 - index * 0.06,
                    boxShadow: index === 0 ? `0 0 18px ${skin.color}66` : undefined,
                  }}
                />
              ))}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={save}
                disabled={saving || selected === equipped}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gold-shine px-5 text-[12.5px] font-bold text-background transition hover:brightness-110 disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Salvando…' : selected === equipped ? 'Skin equipada' : 'Usar esta skin'}
              </button>
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-positive">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Skin equipada
                </span>
              ) : null}
            </div>

            {error ? (
              <p role="alert" className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.08] px-3 py-2.5 text-[11.5px] text-destructive">
                {error}
              </p>
            ) : null}

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              {totalRounds} rodadas concluídas
            </p>
          </div>
        </section>

        <Panel title="Skins" description="Desbloqueie novas cores jogando" bodyClassName="px-3 py-3 sm:px-4">
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {SKINS.map((item) => {
              const unlocked = totalRounds >= item.requirement
              const active = item.id === selected
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => unlocked && setSelected(item.id)}
                    disabled={!unlocked}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full flex-col items-center rounded-xl border p-3 transition',
                      active
                        ? 'border-gold/50 bg-gold/[0.08]'
                        : unlocked
                          ? 'border-border/70 bg-surface/30 hover:border-foreground/25'
                          : 'cursor-not-allowed border-border/50 bg-background/40 opacity-60',
                    )}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full"
                      style={{ background: item.color, boxShadow: `0 0 16px ${item.color}44` }}
                    >
                      {unlocked ? (
                        active ? (
                          <Check className="h-4 w-4 text-background" aria-hidden="true" />
                        ) : (
                          <Palette className="h-4 w-4 text-background/80" aria-hidden="true" />
                        )
                      ) : (
                        <Lock className="h-4 w-4 text-background/80" aria-hidden="true" />
                      )}
                    </span>
                    <span className="mt-2 text-[11.5px] font-semibold text-foreground">{item.name}</span>
                    <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                      {unlocked
                        ? active
                          ? 'Selecionada'
                          : item.id === equipped
                            ? 'Equipada'
                            : 'Disponível'
                        : `${item.requirement} rodadas`}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>
    </PageShell>
  )
}
