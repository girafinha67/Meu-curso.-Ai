// PromissePay (PIX) — https://promisse.com.br/docs
// A chave vai crua no header Authorization (sem "Bearer") e só existe no servidor.
import type { createAdminClient } from './supabase-admin.ts'

const BASE_URL = 'https://api.promisse.com.br'

export async function promisse(apiKey: string, path: string, body?: unknown) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: apiKey, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(`PromissePay ${res.status}: ${data?.code ?? ''} ${data?.message ?? ''}`)
  return data
}

/**
 * Pergunta à PromissePay o estado real da cobrança e atualiza o pedido.
 * É o único lugar que libera o curso: nada vindo do navegador ou do corpo do webhook é aceito como prova.
 */
export async function confirmOrder(admin: ReturnType<typeof createAdminClient>, apiKey: string, order: any): Promise<string> {
  if (order.status === 'paid' || order.status === 'refunded') return order.status

  const id = order.provider_payment_id
  const tx = await promisse(apiKey, `/transactions/${encodeURIComponent(id)}`)
  const status = String(tx.status ?? '').toUpperCase()

  if (status === 'PAID') {
    if ((tx.id && tx.id !== id) || tx.amount !== order.amount_cents) {
      console.error('PromissePay: transação não confere com o pedido', order.id)
      return order.status
    }
    // Matricula antes de marcar como pago: se falhar, a próxima consulta tenta de novo.
    const { error: enrollError } = await admin.rpc('enroll_user', {
      p_user_id: order.user_id,
      p_course_id: order.course_id,
      p_source: 'checkout',
      p_order_id: order.id,
    })
    if (enrollError) throw enrollError
    const { error } = await admin
      .from('orders')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', order.id)
    if (error) throw error
    await admin.from('payments').update({ status: 'paid' }).eq('provider_payment_id', id)
    return 'paid'
  }

  if (status === 'FAILED' || status === 'EXPIRED') {
    await admin.from('orders').update({ status: 'failed' }).eq('id', order.id).eq('status', 'pending')
    await admin.from('payments').update({ status: status.toLowerCase() }).eq('provider_payment_id', id)
    return 'failed'
  }

  return order.status
}
