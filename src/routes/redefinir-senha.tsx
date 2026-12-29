import { useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useAuth } from '@/hooks/use-auth'
import { supabase, supabaseConfigured } from '@/lib/supabase'

export const Route = createFileRoute('/redefinir-senha')({ component: ResetPage })

// O Supabase devolve o erro na própria URL quando o link expirou ou já foi usado.
function linkFailed() {
  return /[#?&]error(_code)?=/.test(window.location.hash + window.location.search)
}

const field = { fontFamily: 'inherit', width: '100%', padding: '14px 16px', borderRadius: 14, border: '1px solid #cbd5e1', fontSize: 16, color: '#0f172a', background: '#fff' } as const
const button = { fontFamily: 'inherit', display: 'block', width: '100%', padding: '15px 24px', borderRadius: 14, border: 0, background: '#2563eb', color: '#fff', fontSize: 16, fontWeight: 700, textAlign: 'center', textDecoration: 'none', cursor: 'pointer' } as const
const title = { margin: '20px 0 0', fontSize: 24, fontWeight: 700, color: '#0f172a', textAlign: 'center' } as const
const text = { margin: '10px 0 24px', fontSize: 15, lineHeight: 1.6, color: '#475569', textAlign: 'center', overflowWrap: 'anywhere' } as const

function Badge({ path, color = '#2563eb', background = '#eff6ff' }: { path: string; color?: string; background?: string }) {
  return (
    <div style={{ width: 72, height: 72, margin: '0 auto', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background }}>
      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </div>
  )
}

function Rule({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li style={{ color: ok ? '#15803d' : '#64748b' }}>
      <span aria-hidden="true">{ok ? '✓' : '○'}</span> {label}
    </li>
  )
}

function ResetPage() {
  const { user, loading } = useAuth()
  const [failed] = useState(linkFailed)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [signOutOthers, setSignOutOthers] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const longEnough = password.length >= 8
  const matches = confirm.length > 0 && password === confirm

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!longEnough) return setError('A senha precisa ter pelo menos 8 caracteres.')
    if (!matches) return setError('As duas senhas não são iguais.')
    setError('')
    setSaving(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setSaving(false)
      if (updateError.code === 'same_password') return setError('Essa já é a sua senha atual. Escolha outra.')
      if (updateError.code === 'weak_password') return setError('Essa senha é fraca demais. Misture letras e números.')
      return setError('Não foi possível salvar. Tente de novo ou peça um novo link.')
    }
    // A senha já mudou: falhar aqui não desfaz a troca.
    if (signOutOthers && supabaseConfigured) await supabase.auth.signOut({ scope: 'others' })
    setSaving(false)
    setDone(true)
  }

  let content
  if (done) {
    content = (
      <>
        <Badge path="M5 12.5l4.5 4.5L19 7.5" />
        <h1 style={title}>Senha alterada!</h1>
        <p style={text}>Sua nova senha já está valendo e você continua conectado. Seu perfil e seu progresso estão do mesmo jeito.</p>
        <Link to="/perfil" style={button}>Voltar para o meu perfil</Link>
      </>
    )
  } else if (failed || (!loading && !user)) {
    content = (
      <>
        <Badge path="M7 7l10 10M17 7L7 17" color="#dc2626" background="#fef2f2" />
        <h1 style={title}>Este link não é mais válido</h1>
        <p style={text}>Ele expirou ou já foi usado. Peça um novo e abra o e-mail mais recente.</p>
        <Link to="/recuperar-senha" style={button}>Pedir novo link</Link>
      </>
    )
  } else if (loading) {
    content = <p role="status" style={{ ...text, margin: 0 }}>Conferindo seu link…</p>
  } else {
    content = (
      <>
        <Badge path="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3" />
        <h1 style={title}>Crie sua nova senha</h1>
        <p style={text}>Conta: <strong style={{ color: '#0f172a' }}>{user?.email}</strong></p>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label htmlFor="nova" style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Nova senha</label>
          <input id="nova" type={show ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} style={field} />
          <label htmlFor="confirmar" style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', marginTop: 6 }}>Repita a nova senha</label>
          <input id="confirmar" type={show ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={field} />

          <ul style={{ listStyle: 'none', margin: '6px 0', padding: 0, fontSize: 13, lineHeight: 1.9 }}>
            <Rule ok={longEnough} label="Pelo menos 8 caracteres" />
            <Rule ok={matches} label="As duas senhas são iguais" />
          </ul>

          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: '#475569' }}>
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Mostrar senha
          </label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, color: '#475569' }}>
            <input type="checkbox" checked={signOutOthers} onChange={(e) => setSignOutOthers(e.target.checked)} /> Sair da conta nos outros aparelhos
          </label>

          {error && (
            <p role="alert" style={{ margin: '4px 0 0', padding: 12, borderRadius: 12, background: '#fef2f2', color: '#b91c1c', fontSize: 14 }}>{error}</p>
          )}

          <button type="submit" disabled={saving} style={{ ...button, marginTop: 12, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Salvando…' : 'Confirmar nova senha'}
          </button>
        </form>
      </>
    )
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: '#eef3fa', position: 'relative', overflow: 'hidden' }}>
      <svg aria-hidden="true" viewBox="0 0 560 200" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: '32vh' }}>
        <path d="M0 80C80 30 150 120 250 90S420 10 560 60V200H0Z" fill="#46b1ff" />
        <path d="M0 130C110 95 180 170 300 140S470 95 560 120V200H0Z" fill="#2563eb" />
      </svg>

      <section className="animate-scale-in" style={{ position: 'relative', width: '100%', maxWidth: 400, background: '#fff', borderRadius: 24, padding: '32px 24px', boxShadow: '0 16px 40px -16px rgba(15,23,42,.25)' }}>
        <img src="/logo.png" alt="Dex.ai sites" width={56} height={56} style={{ display: 'block', margin: '0 auto 24px', borderRadius: '50%', border: '1px solid #e2e8f0' }} />
        {content}
      </section>
    </main>
  )
}
