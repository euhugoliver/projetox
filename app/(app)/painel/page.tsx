import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { ShieldAlert } from 'lucide-react'
import { AdminPanel } from '@/components/app/admin-panel'
import { PageHeader, PageShell, Panel } from '@/components/app/ui'
import { auth } from '@/lib/auth'
import { getAdminOverview, isAdmin } from '@/lib/admin'

export const metadata: Metadata = {
  title: 'Painel — SnakePay',
  description: 'Acompanhe contas, saldos e a operação em um só lugar.',
}

export default async function AdminPanelPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/entrar')

  if (!(await isAdmin(session.user.id))) {
    return (
      <PageShell>
        <PageHeader
          eyebrow="Gestão"
          title="Painel"
          description="Esta área reúne os dados de todas as contas da plataforma."
        />
        <Panel className="mt-6" title="Acesso restrito" description="Somente administradores">
          <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            Sua conta é de jogador, então o painel mostra apenas os seus próprios dados. Para liberar a visão
            completa, um administrador precisa definir o seu papel como <span className="font-mono text-foreground">admin</span>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/perfil"
              className="inline-flex h-10 items-center rounded-xl bg-gold-shine px-4 text-[12.5px] font-bold text-background transition hover:brightness-110"
            >
              Ver meu perfil
            </Link>
            <Link
              href="/carteira/extrato"
              className="inline-flex h-10 items-center rounded-xl border border-foreground/15 px-4 text-[12.5px] font-medium text-foreground/75 transition hover:border-foreground/30 hover:text-foreground"
            >
              Ver meu extrato
            </Link>
          </div>
        </Panel>
      </PageShell>
    )
  }

  const overview = await getAdminOverview()
  return <AdminPanel overview={overview} />
}
