import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SnakePay — A cobrinha que multiplica sua aposta',
  description:
    'Guie sua cobra pela arena, engula bolinhas para subir a cotação e retire antes de bater. O valor oscila: dá para ganhar e dá para perder. Modo demo com saldo de treino.',
  generator: 'v0.app',
  applicationName: 'SnakePay',
  icons: {
    icon: [{ url: '/brand/favicon.png', type: 'image/png', sizes: '64x64' }],
    apple: '/brand/apple-touch-icon.png',
  },
  openGraph: {
    title: 'SnakePay — A cobrinha que multiplica sua aposta',
    description:
      'Colete bolinhas, multiplique até 20,00× e retire quando quiser. Modo demo com saldo de treino.',
    images: ['/brand/banner-poster.jpg'],
    type: 'website',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b0d16',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark bg-background ${inter.variable}`}
    >
      <body className="bg-background font-sans antialiased">{children}</body>
      <Analytics />
    </html>
  )
}
