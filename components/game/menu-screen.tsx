'use client'

import { useState } from 'react'
import { ArenaSection } from '@/components/landing/arena-section'
import { CtaSection } from '@/components/landing/cta-section'
import { DemoSection, type DemoSession } from '@/components/landing/demo-section'
import { FaqSection } from '@/components/landing/faq-section'
import { Hero } from '@/components/landing/hero'
import { HowToPlay } from '@/components/landing/how-to-play'
import { MultiplierSection } from '@/components/landing/multiplier-section'
import { SiteFooter } from '@/components/landing/site-footer'
import { SiteHeader } from '@/components/landing/site-header'
import { RulesDialog } from './rules-dialog'

type Props = {
  session: DemoSession
  onStart: () => void
}

export function MenuScreen({ session, onStart }: Props) {
  const [rulesOpen, setRulesOpen] = useState(false)

  return (
    <div className="relative min-h-dvh bg-background">
      <div aria-hidden="true" className="arena-grid pointer-events-none fixed inset-0" />

      <div className="relative">
        <SiteHeader onStart={onStart} />
        <main>
          <Hero onStart={onStart} />
          <HowToPlay onOpenRules={() => setRulesOpen(true)} />
          <MultiplierSection />
          <DemoSection session={session} onStart={onStart} />
          <ArenaSection />
          <FaqSection />
          <CtaSection onStart={onStart} />
        </main>
        <SiteFooter />
      </div>

      <RulesDialog open={rulesOpen} onClose={() => setRulesOpen(false)} onStart={onStart} />
    </div>
  )
}
