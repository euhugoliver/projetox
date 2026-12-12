import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Box,
  Gamepad2,
  Gift,
  Play,
  type LucideIcon,
} from 'lucide-react'
import { Badge, PageShell } from '@/components/app/ui'
import { MULT_CAP, ORB_GAIN_CHANCE } from '@/lib/game/constants'

export const metadata: Metadata = {
  title: 'Cassino — SnakePay',
  description: 'Escolha a arena Snake ou um dos jogos instantâneos da SnakePay.',
}

type Original = { name: string; description: string; icon: string }

const ORIGINALS: Original[] = [
  { name: 'Crash', description: 'Saia antes do multiplicador explodir.', icon: '/icons/games/crash.png' },
  { name: 'Mines', description: 'Encontre gemas evitando minas ocultas.', icon: '/icons/games/mines.png' },
  { name: 'Double', description: 'Gire as cores com pagamentos rápidos.', icon: '/icons/games/double.png' },
  { name: 'Plinko', description: 'Escolha o risco e acompanhe a bolinha entre os pinos.', icon: '/icons/games/plinko.png' },
  { name: 'Tower', description: 'Suba andares multiplicando a entrada.', icon: '/icons/games/tower.png' },
  { name: 'Dice', description: 'Ajuste o alvo e escolha acima ou abaixo.', icon: '/icons/games/dice.png' },
  { name: 'Limbo', description: 'Mire alto e busque multiplicadores livres.', icon: '/icons/games/limbo.png' },
]

const formatMult = (value: number) => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}×`

const SNAKE_STATS = [
  { label: 'Chance', value: `${Math.round(ORB_GAIN_CHANCE * 100)}%` },
  { label: 'Teto', value: formatMult(MULT_CAP) },
  { label: 'Entrada', value: 'R$ 1 - 500' },
]

export default function CasinoPage() {
  return (
    <PageShell>
      <header>
        <h1 className="text-[26px] font-bold tracking-tight text-foreground sm:text-[30px]">Cassino</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Escolha a arena ou um dos jogos instantâneos da plataforma.
        </p>
      </header>

      <SnakeFeature />

      <section aria-labelledby="originais" className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 id="originais" className="text-lg font-bold text-foreground">
            Originais
          </h2>
          <Badge>{ORIGINALS.length} jogos</Badge>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ORIGINALS.map((game) => (
            <OriginalCard key={game.name} game={game} />
          ))}
        </ul>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <ShortcutCard
          href="/caixas"
          icon={Box}
          tag="Caixas surpresa"
          title="Abrir caixas Ovo, Ninho e Toca"
          description="Veja o preço e as chances de cada caixa antes de abrir."
        />
        <ShortcutCard
          href="/recompensas"
          icon={Gift}
          tag="Recompensas"
          title="VIP, Giro diário e Check-in"
          description="Resgate o giro e o check-in diários e consulte o cashback da semana."
        />
      </div>
    </PageShell>
  )
}

function SnakeFeature() {
  return (
    <section
      aria-labelledby="snake-destaque"
      className="mt-6 flex flex-col gap-5 rounded-2xl border border-gold/30 bg-gradient-to-br from-gold/[0.08] via-card/80 to-brand/[0.08] p-5 sm:gap-6 sm:p-7 xl:flex-row xl:items-center xl:justify-between"
    >
      <div className="w-full min-w-0 max-w-xl">
        <Badge tone="gold" className="normal-case tracking-normal">
          <Gamepad2 className="h-3 w-3" aria-hidden="true" />
          Destaque da Arena · Ao vivo
        </Badge>
        <h2 id="snake-destaque" className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
          Snake Multiplicador
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
          Controle sua cobra em tempo real, colete bolinhas que somam ou tiram da cotação e retire até{' '}
          <strong className="font-semibold text-foreground">{formatMult(MULT_CAP)}</strong> antes da colisão.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-3">
          <Link
            href="/jogar"
            className="inline-flex h-11 min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gold-shine px-3 text-sm font-bold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-5"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
            <span className="sm:hidden">Jogar</span>
            <span className="hidden sm:inline">Jogar Snake</span>
          </Link>
          <Link
            href="/treino"
            className="inline-flex h-11 min-w-0 items-center justify-center whitespace-nowrap rounded-xl border border-border bg-surface/60 px-3 text-sm font-semibold text-foreground transition hover:border-gold/40 sm:px-4"
          >
            Testar grátis
          </Link>
        </div>
      </div>

      <dl className="grid w-full grid-cols-3 gap-2 sm:gap-3 xl:w-auto xl:shrink-0">
        {SNAKE_STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 flex-col items-center justify-center gap-1.5 py-2 text-center"
          >
            <dt className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-[10px]">
              {stat.label}
            </dt>
            <dd
  className={`whitespace-nowrap font-bold tabular-nums text-gold sm:text-lg ${
  stat.label === 'Entrada' ? 'text-xs' : 'text-sm'
  }`}
  >
  {stat.value}
  </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function OriginalCard({ game }: { game: Original }) {
  const mask = `url(${game.icon}) center / contain no-repeat`
  return (
    <li className="flex flex-col rounded-2xl border border-border/80 bg-card/60 p-4 transition hover:border-gold/30">
      <div className="flex items-start justify-between gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold/25 bg-gold/10">
          <span
            aria-hidden="true"
            className="h-6 w-6 bg-gold-shine"
            style={{ mask, WebkitMask: mask }}
          />
        </span>
        <Badge>Em breve</Badge>
      </div>
      <h3 className="mt-4 text-[15px] font-bold text-foreground">{game.name}</h3>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{game.description}</p>
    </li>
  )
}

function ShortcutCard({
  href,
  icon: Icon,
  tag,
  title,
  description,
}: {
  href: string
  icon: LucideIcon
  tag: string
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card/60 p-5 transition hover:border-gold/40"
    >
      <div className="min-w-0">
        <Badge tone="gold" className="normal-case tracking-normal">
          <Icon className="h-3 w-3" aria-hidden="true" />
          {tag}
        </Badge>
        <h3 className="mt-3 text-base font-bold text-foreground sm:text-lg">{title}</h3>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <ArrowRight
        className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-gold"
        aria-hidden="true"
      />
    </Link>
  )
}
