import type { Metadata } from 'next'
import { BoxesView } from '@/components/app/boxes-view'

export const metadata: Metadata = {
  title: 'Caixas surpresa — SnakePay',
  description: 'Escolha entre Ovo, Ninho e Toca e descubra multiplicadores de até 500×.',
}

export default function BoxesPage() {
  return <BoxesView />
}
