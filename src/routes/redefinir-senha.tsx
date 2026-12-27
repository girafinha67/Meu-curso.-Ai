import { useState } from 'react'
import { AuthLayout } from '@/components/auth-layout'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const Route = createFileRoute('/redefinir-senha')({ component: ResetPage })

function ResetPage() {
  const { user, loading } = useAuth()
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password })
    setDone(!error)
    setMessage(error ? 'Não foi possível salvar. Peça um novo link.' : 'Senha alterada.')
  }

  return (
    <AuthLayout>
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-soft">
      <h1 className="mb-4 text-xl font-bold">Criar nova senha</h1>
      {!loading && !user ? (
        <p>Link inválido ou expirado. <Link to="/recuperar-senha" className="underline">Pedir outro</Link></p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="nova">Nova senha (mínimo 8 caracteres)</label>
          <Input id="nova" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit">Salvar senha</Button>
        </form>
      )}
      <p role="status" className="mt-3">{message}</p>
      {done && <Link to="/dashboard" className="underline">Ir para o dashboard</Link>}
    </div>
    </AuthLayout>
  )
}
