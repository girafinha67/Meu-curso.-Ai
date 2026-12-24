import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { KeyRound, CheckCircle2 } from 'lucide-react'
import { supabase, supabaseConfigured } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export const Route = createFileRoute('/recuperar-senha')({
  component: RecoverPasswordPage,
})

function RecoverPasswordPage() {
  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-md p-6 text-center">
        <h1 className="text-xl font-bold">Recuperar senha</h1>
        <p className="mt-3 text-muted-foreground">
          No modo demonstração não há envio de e-mail. A recuperação funciona quando o Supabase está configurado.
        </p>
        <Link to="/login" className="mt-4 inline-block underline">Voltar para o login</Link>
      </div>
    )
  }
  return <RecoverForm />
}

function RecoverForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${import.meta.env.VITE_APP_URL || window.location.origin}/redefinir-senha`,
    })
    setLoading(false)
    // Sempre mostramos sucesso, mesmo se o e-mail não existir — evita enumeração de contas.
    setSent(true)
  }

  return (
    <div className="gradient-hero flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm animate-scale-in">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white">
            <KeyRound className="h-5 w-5" />
          </span>
          <CardTitle>Recuperar senha</CardTitle>
          <CardDescription>Enviaremos um link para redefinir sua senha.</CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <CheckCircle2 className="h-8 w-8 text-success" />
              <p className="text-sm text-muted-foreground">
                Se houver uma conta com o e-mail <strong>{email}</strong>, você receberá um link em instantes.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="email">
                  E-mail
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
              </div>
              <Button type="submit" loading={loading}>
                Enviar link de recuperação
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link to="/login" className="font-medium text-primary-600 hover:underline">
              Voltar para o login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
