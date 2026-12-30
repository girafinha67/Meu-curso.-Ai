import { useEffect, useState } from 'react'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { ShieldCheck, AlertCircle, QrCode, CheckCircle2, Copy, Zap } from 'lucide-react'
import { Navbar } from '@/components/landing/navbar'
import { Footer } from '@/components/landing/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import { useCourse, useLessons } from '@/hooks/use-course'
import { useIsEnrolled } from '@/hooks/use-progress'
import { supabase, supabaseConfigured } from '@/lib/supabase'
import { formatBRL } from '@/lib/utils'

const BASE_INCLUDED_ITEMS = ['Exercícios com feedback de IA', 'Certificado de conclusão', 'Acesso imediato após a confirmação']

type Charge = { orderId: string; copyPaste: string; qrCode: string; expiresAt: string }

export const Route = createFileRoute('/checkout')({
  component: CheckoutPage,
})

function CheckoutPage() {
  const { user, loading } = useAuth()
  const { data: course } = useCourse()
  const { data: lessons } = useLessons(course?.id)
  const { data: isEnrolled } = useIsEnrolled(course?.id)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [charge, setCharge] = useState<Charge | null>(null)
  const [copied, setCopied] = useState(false)

  // Enquanto o PIX está na tela, pergunta ao servidor se já foi pago.
  useEffect(() => {
    if (!charge) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    async function check() {
      const { data } = await supabase.functions.invoke('create-checkout', { body: { orderId: charge!.orderId } })
      if (stopped) return
      if (data?.status === 'paid') {
        window.location.href = '/sucesso'
      } else if (data?.status === 'failed' || Date.now() > Date.parse(charge!.expiresAt) + 120_000) {
        setCharge(null)
        setError('Esse PIX venceu. Gere um novo.')
      } else {
        timer = setTimeout(check, 6000)
      }
    }
    timer = setTimeout(check, 6000)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [charge])

  if (!loading && !user) {
    return <Navigate to="/login" />
  }

  if (isEnrolled) {
    return <Navigate to="/dashboard" />
  }

  async function handleCheckout() {
    setSubmitting(true)
    setError(null)
    const { data, error } = await supabase.functions.invoke('create-checkout', { body: {} })
    setSubmitting(false)

    if (error || data?.error) {
      // Em respostas de erro a mensagem vem dentro de error.context.
      const body = await (error as { context?: Response } | null)?.context?.json?.().catch(() => null)
      setError(data?.error ?? body?.error ?? 'Não foi possível iniciar o pagamento. Tente novamente.')
      return
    }
    if (data?.copyPaste) setCharge(data as Charge)
    else if (data?.checkoutUrl) window.location.href = data.checkoutUrl
    else if (data?.alreadyEnrolled) window.location.href = '/dashboard'
  }

  async function copyPix() {
    try {
      await navigator.clipboard.writeText(charge!.copyPaste)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setError('Não deu para copiar. Selecione o código e copie manualmente.')
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="gradient-hero container flex-1 py-8 md:py-16">
        <div className="mx-auto max-w-lg">
          <h1 className="text-center font-display text-2xl font-bold tracking-tight">Finalizar compra</h1>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">Você está a um passo de começar.</p>
          {!supabaseConfigured && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-900">
              Modo demonstração: a compra é simulada e libera o acesso na hora, só neste navegador.
            </p>
          )}

          <Card className="mt-8 shadow-elevated">
            <CardContent className="pt-6">
              {course && (
                <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                  <div className="min-w-0">
                    <p className="truncate font-display font-semibold">{course.title}</p>
                    <p className="text-sm text-muted-foreground">Acesso completo às {lessons?.length ?? 7} aulas</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {course.compare_price_cents && (
                      <p className="text-xs text-muted-foreground line-through">{formatBRL(course.compare_price_cents)}</p>
                    )}
                    <p className="text-xl font-bold">{formatBRL(course.price_cents)}</p>
                  </div>
                </div>
              )}

              <ul className="mt-4 flex flex-col gap-2">
                {BASE_INCLUDED_ITEMS.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-600" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <QrCode className="h-4 w-4" /> Pix
                </span>
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-danger">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {charge ? (
                <div className="mt-6 flex flex-col items-center gap-3 text-center">
                  <p className="text-sm font-medium">Pague com o app do seu banco</p>
                  {charge.qrCode && (
                    <img src={charge.qrCode} alt="QR Code do PIX" className="h-56 w-56 rounded-xl border border-border bg-white p-2" />
                  )}
                  <p className="w-full select-all break-all rounded-xl bg-muted p-3 text-left text-xs">{charge.copyPaste}</p>
                  <Button size="lg" className="w-full" onClick={copyPix}>
                    <Copy className="h-4 w-4" />
                    {copied ? 'Código copiado!' : 'Copiar código PIX'}
                  </Button>
                  <p role="status" className="text-xs text-muted-foreground">
                    Aguardando o pagamento. Esta tela avança sozinha quando ele for confirmado.
                  </p>
                </div>
              ) : (
                <Button size="lg" className="mt-6 w-full" onClick={handleCheckout} loading={submitting}>
                  <Zap className="h-4 w-4" />
                  Garantir meu acesso
                </Button>
              )}

              <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" /> Pagamento processado com segurança pela PromissePay
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
