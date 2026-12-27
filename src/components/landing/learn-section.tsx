import { CheckCircle2 } from 'lucide-react'
import { useSiteSetting } from '@/hooks/use-site-settings'

const fallback = [
  'Criar sites profissionais com IA',
  'Entender os fundamentos da web',
  'Publicar sites na internet',
  'Criar prompts melhores',
  'Encontrar potenciais clientes',
  'Abordar empresas',
  'Fechar projetos',
  'Entregar sites profissionalmente',
]

export function LearnSection() {
  const { data: landing } = useSiteSetting('landing')
  const items = landing?.learn_items ?? fallback

  return (
    <section className="scroll-mt-16 py-14 md:py-24">
      <div className="container max-w-3xl">
        <h2 className="font-display text-balance text-[1.75rem] font-bold leading-tight tracking-tight md:text-4xl">O que você vai aprender</h2>
        <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
              <span className="font-medium">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
