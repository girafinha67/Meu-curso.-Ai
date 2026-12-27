import { BrandLogo } from '@/components/brand-logo'
import { type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Users,
  ShoppingCart,
  Settings,
  Award,
  ArrowLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/aulas', label: 'Aulas', icon: BookOpen },
  { to: '/admin/questoes', label: 'Questões', icon: HelpCircle },
  { to: '/admin/alunos', label: 'Alunos', icon: Users },
  { to: '/admin/vendas', label: 'Vendas', icon: ShoppingCart },
  { to: '/admin/certificados', label: 'Certificados', icon: Award },
  { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
] as const

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-border bg-background md:block">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6 font-semibold">
          <BrandLogo />
          Admin
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&.active]:bg-primary-50 [&.active]:text-primary-700"
              activeProps={{ className: 'active' }}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <Link to="/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 border-b border-border bg-background p-3 md:hidden">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display font-semibold">Admin</span>
            <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <ArrowLeft className="h-4 w-4" /> Voltar ao site
            </Link>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: 'exact' in link }}
                className={cn('flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted [&.active]:bg-primary-50 [&.active]:text-primary-700')}
                activeProps={{ className: 'active' }}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="mx-auto max-w-6xl p-4 pb-12 md:p-8">{children}</div>
      </main>
    </div>
  )
}
