// Edge Function: create-checkout
// { }                 → cria (ou reaproveita) a cobrança PIX na PromissePay.
// { orderId: '...' }  → consulta se o pedido já foi pago.
// A chave PROMISSEPAY_API_KEY nunca é exposta ao frontend.
import { createAdminClient, corsHeaders, getAuthenticatedUser } from '../_shared/supabase-admin.ts'
import { confirmOrder, promisse } from '../_shared/promissepay.ts'

const MAX_CHARGES_PER_HOUR = 10

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    const { user, admin } = await getAuthenticatedUser(req)
    if (!user) return json({ error: 'Não autenticado.' }, 401)

    const apiKey = Deno.env.get('PROMISSEPAY_API_KEY')?.trim()
    if (!apiKey) return json({ error: 'Pagamento ainda não configurado. Avise o suporte.' }, 503)

    const body = await req.json().catch(() => ({}))

    if (body?.orderId) {
      const { data: order } = await admin
        .from('orders')
        .select('*')
        .eq('id', body.orderId)
        .eq('user_id', user.id)
        .eq('provider', 'promissepay')
        .maybeSingle()
      if (!order?.provider_payment_id) return json({ error: 'Pedido não encontrado.' }, 404)
      return json({ status: await confirmOrder(admin, apiKey, order) })
    }

    const { data: course } = await admin.from('courses').select('*').eq('is_published', true).limit(1).maybeSingle()
    if (!course) return json({ error: 'Curso não encontrado.' }, 404)

    const { data: enrollment } = await admin
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .eq('status', 'active')
      .maybeSingle()
    if (enrollment) return json({ alreadyEnrolled: true })

    // Reaproveita o PIX que ainda está valendo em vez de gerar outro.
    const { data: pending } = await admin
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .eq('provider', 'promissepay')
      .eq('status', 'pending')
      .eq('amount_cents', course.price_cents)
      .not('provider_payment_id', 'is', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (pending) {
      const status = await confirmOrder(admin, apiKey, pending)
      if (status === 'paid') return json({ alreadyEnrolled: true })
      const { data: payment } = await admin
        .from('payments')
        .select('raw')
        .eq('provider_payment_id', pending.provider_payment_id)
        .maybeSingle()
      const charge = payment?.raw
      if (status === 'pending' && charge && Date.parse(charge.expiresAt) > Date.now() + 60_000) {
        return json({ orderId: pending.id, ...charge })
      }
    }

    const { count } = await admin
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 3_600_000).toISOString())
    if ((count ?? 0) >= MAX_CHARGES_PER_HOUR) {
      return json({ error: 'Muitas tentativas. Tente de novo daqui a uma hora.' }, 429)
    }

    const { data: order, error: orderError } = await admin
      .from('orders')
      .insert({
        user_id: user.id,
        course_id: course.id,
        amount_cents: course.price_cents,
        status: 'pending',
        provider: 'promissepay',
        payment_method: 'pix',
        customer_email: user.email,
      })
      .select()
      .single()
    if (orderError) throw orderError

    let charge
    try {
      const tx = await promisse(apiKey, '/transactions', {
        amount: course.price_cents,
        webhook: `${Deno.env.get('SUPABASE_URL')}/functions/v1/payment-webhook`,
      })
      if (!tx.id || !tx.copyPaste) throw new Error('resposta incompleta da PromissePay')
      const qr = String(tx.qrCodeBase64 ?? '')
      charge = {
        id: String(tx.id),
        amountCents: course.price_cents,
        copyPaste: String(tx.copyPaste),
        qrCode: !qr || qr.startsWith('data:') ? qr : `data:image/png;base64,${qr}`,
        expiresAt: tx.expiresAt ?? new Date(Date.now() + 15 * 60_000).toISOString(),
      }
    } catch (err) {
      console.error('Erro PromissePay:', err)
      await admin.from('orders').update({ status: 'failed' }).eq('id', order.id)
      return json({ error: 'Não foi possível gerar o PIX agora. Tente novamente.' }, 502)
    }

    const { id, ...raw } = charge
    const { error: paymentError } = await admin.from('payments').insert({
      order_id: order.id,
      provider: 'promissepay',
      provider_payment_id: id,
      status: 'pending',
      amount_cents: course.price_cents,
      method: 'pix',
      raw,
    })
    if (paymentError) throw paymentError
    const { error: linkError } = await admin.from('orders').update({ provider_payment_id: id }).eq('id', order.id)
    if (linkError) throw linkError

    return json({ orderId: order.id, ...raw })
  } catch (err) {
    console.error('create-checkout error:', err)
    return json({ error: 'Não foi possível iniciar o pagamento. Tente novamente.' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}
