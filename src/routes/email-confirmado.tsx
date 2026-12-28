import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/email-confirmado')({
  component: EmailConfirmedPage,
})

// O Supabase devolve o erro na própria URL quando o link expirou ou já foi usado.
function linkFailed() {
  return /[#?&]error(_code)?=/.test(window.location.hash + window.location.search)
}

function EmailConfirmedPage() {
  const [failed] = useState(linkFailed)

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: '#eef3fa', position: 'relative', overflow: 'hidden' }}>
      <svg aria-hidden="true" viewBox="0 0 560 200" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: '32vh' }}>
        <path d="M0 80C80 30 150 120 250 90S420 10 560 60V200H0Z" fill="#46b1ff" />
        <path d="M0 130C110 95 180 170 300 140S470 95 560 120V200H0Z" fill="#2563eb" />
      </svg>

      <section className="animate-scale-in" style={{ position: 'relative', width: '100%', maxWidth: 400, background: '#fff', borderRadius: 24, padding: '40px 28px', textAlign: 'center', boxShadow: '0 16px 40px -16px rgba(15,23,42,.25)' }}>
        <img src="/logo.png" alt="Dex.ai sites" width={56} height={56} style={{ display: 'block', margin: '0 auto 28px', borderRadius: '50%', border: '1px solid #e2e8f0' }} />

        <div style={{ width: 72, height: 72, margin: '0 auto', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: failed ? '#fef2f2' : '#eff6ff' }}>
          <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={failed ? '#dc2626' : '#2563eb'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d={failed ? 'M7 7l10 10M17 7L7 17' : 'M5 12.5l4.5 4.5L19 7.5'} />
          </svg>
        </div>

        <h1 style={{ margin: '20px 0 0', fontSize: 24, fontWeight: 700, color: '#0f172a' }}>
          {failed ? 'Este link não é mais válido' : 'E-mail verificado!'}
        </h1>
        <p style={{ margin: '10px 0 28px', fontSize: 15, lineHeight: 1.6, color: '#475569' }}>
          {failed
            ? 'Ele expirou ou já foi usado. Volte ao site e tente entrar com seu e-mail e senha.'
            : 'Sua conta está ativa. Se preferir continuar onde começou o cadastro, feche esta aba e entre por lá.'}
        </p>

        <Link to={failed ? '/login' : '/dashboard'} style={{ display: 'block', padding: '15px 24px', borderRadius: 14, background: '#2563eb', color: '#fff', fontWeight: 700, textDecoration: 'none' }}>
          Voltar ao site
        </Link>
      </section>
    </main>
  )
}
