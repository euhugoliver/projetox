import Link from 'next/link'
import { Play } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { NAV_LINKS } from '@/lib/landing/content'
import { CONTAINER } from './section-heading'

type Props = {
  onStart: () => void
}

export function SiteHeader({ onStart }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className={`${CONTAINER} flex h-14 items-center justify-between gap-4 sm:h-16`}>
        <a
          href="#topo"
          className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          aria-label="SnakePay — início"
        >
          <Logo />
        </a>

        <nav aria-label="Seções" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-[13px] text-muted-foreground transition hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/entrar"
            className="inline-flex h-9 items-center rounded-full border border-foreground/15 px-3.5 text-[12.5px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4"
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className="hidden h-9 items-center rounded-full border border-foreground/15 px-4 text-[12.5px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:inline-flex"
          >
            Criar conta
          </Link>
          <button
            type="button"
            onClick={onStart}
            className="hidden h-9 items-center gap-1.5 rounded-full bg-gold-shine px-4 text-[13px] font-semibold text-background transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:scale-[0.98] sm:inline-flex"
          >
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
            Jogar
          </button>
        </div>
      </div>
    </header>
  )
}
