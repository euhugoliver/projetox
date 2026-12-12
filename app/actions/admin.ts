'use server'

import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import type { ActionResult } from '@/lib/action-result'
import { isAdmin, resolveWithdrawal } from '@/lib/admin'

export async function resolveWithdrawalAction(id: string, approve: boolean): Promise<ActionResult<null>> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return { ok: false, error: 'Sessão expirada' }
    if (!(await isAdmin(session.user.id))) return { ok: false, error: 'Acesso restrito a administradores' }

    await resolveWithdrawal(id, approve)
    return { ok: true, data: null }
  } catch (error) {
    console.error('[v0] ação de administração falhou:', error)
    const message = error instanceof Error ? error.message : 'Não foi possível analisar o saque'
    return { ok: false, error: message }
  }
}
