import { Code2, Search, Handshake, Rocket } from 'lucide-react'

const items = [
  {
    icon: Code2,
    title: 'Criar sites com IA',
    description: 'Monte sites profissionais do zero usando ferramentas de IA, sem precisar programar.',
  },
  {
    icon: Search,
    title: 'Encontrar clientes',
    description: 'Saiba onde e como prospectar empresas locais que precisam de um site.',
  },
  {
    icon: Handshake,
    title: 'Vender projetos',
    description: 'Estruture uma proposta e feche o projeto com confiança, mesmo sem experiência prévia.',
  },
  {
    icon: Rocket,
    title: 'Escalar seus serviços',
    description: 'Transforme o primeiro cliente em uma fonte de renda recorrente com IA como aliada.',
  },
]

export function CapabilitiesSection() {
  return (
    <section className="scroll-mt-16 py-14 md:py-24">
      <div className="container max-w-3xl">
        <h2 className="font-display text-balance text-[1.75rem] font-bold leading-tight tracking-tight md:text-4xl">O que você vai conseguir fazer</h2>
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {items.map((item) => (
            <li key={item.title} className="flex items-start gap-4 py-5">
              <item.icon className="mt-0.5 h-6 w-6 shrink-0 text-primary-600" />
              <div>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-1 text-muted-foreground">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
