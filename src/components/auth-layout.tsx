import { BrandLogo } from '@/components/brand-logo'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { CheckCircle2 } from 'lucide-react'
import { useSiteSetting } from '@/hooks/use-site-settings'

const highlights = ['Aulas práticas, do zero à entrega', 'Exercícios com feedback de IA', 'Certificado de conclusão']

/** Moldura das telas de conta: painel da marca no desktop, formulário focado no celular. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { data: general } = useSiteSetting('general')
  const name = general?.platform_name ?? 'Dex.ai sites'
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <aside className="surface-brand hidden flex-col justify-between p-12 md:flex">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <BrandLogo className="h-14 w-14" /> {name}
        </Link>
        <div>
          <p className="font-display text-3xl font-bold leading-tight">Aprenda a criar e vender sites com IA.</p>
          <ul className="mt-6 flex flex-col gap-3 text-sm text-primary-100">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <span />
      </aside>
      <main className="gradient-hero flex flex-col items-center justify-center gap-6 p-4">
        <Link to="/" className="flex items-center gap-2 font-semibold md:hidden">
          <BrandLogo />
          {name}
        </Link>
        {children}
      </main>
    </div>
  )
}
