// Edge Function: payment-webhook
// Recebe os avisos da PromissePay. O aviso só diz QUAL cobrança olhar: o estado e o valor
// são sempre conferidos na API, com a nossa chave. Um aviso falso não libera nada.
import { createAdminClient } from '../_shared/supabase-admin.ts'
import { confirmOrder } from '../_shared/promissepay.ts'

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' }, 405)

  try {
    const body = await req.json().catch(() => null)
    const id = body?.data?.id
    if (!String(body?.event ?? '').startsWith('payment.') || typeof id !== 'string') return json({ received: true })

    const admin = createAdminClient()
    const { data: order } = await admin
      .from('orders')
      .select('*')
      .eq('provider', 'promissepay')
      .eq('provider_payment_id', id)
      .maybeSingle()
    if (!order) return json({ received: true })

    const apiKey = Deno.env.get('PROMISSEPAY_API_KEY')?.trim()
    if (!apiKey) return json({ error: 'Pagamento não configurado.' }, 503)

    const status = await confirmOrder(admin, apiKey, order)
    // Aviso de aprovação que a API ainda não confirma: pede para reenviarem.
    if (body.event === 'payment.approved' && status !== 'paid') return json({ error: 'Ainda não confirmado.' }, 503)
    return json({ received: true })
  } catch (err) {
    console.error('payment-webhook error:', err)
    return json({ error: 'Erro interno.' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
