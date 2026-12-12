import { ArrowUp } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { NAV_LINKS } from '@/lib/landing/content'
import { CONTAINER } from './section-heading'

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-8 py-10 sm:flex-row sm:items-start sm:justify-between sm:gap-12 sm:py-14">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3.5 text-[12.5px] leading-relaxed text-pretty text-muted-foreground">
              Arena de cobras com multiplicador. Modo demo com saldo de treino, sem depósito e sem
              cadastro.
            </p>
          </div>

          <div className="flex flex-col gap-5 sm:items-end">
            <nav
              aria-label="Rodapé"
              className="grid grid-cols-2 gap-x-8 gap-y-2.5 sm:flex sm:flex-wrap sm:justify-end sm:gap-x-7"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13px] text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <a
              href="#topo"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/70 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground transition hover:border-brand/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              Voltar ao topo
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/60 py-5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted-foreground/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span>© 2026 SnakePay</span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
            Modo demo · saldo de treino
          </span>
        </div>
      </div>
    </footer>
  )
}
