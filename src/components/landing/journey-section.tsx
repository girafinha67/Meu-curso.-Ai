import { GraduationCap, Code2, Search, FileText, Handshake, PackageCheck } from 'lucide-react'

const steps = [
  { icon: GraduationCap, title: 'Aprenda', description: 'Fundamentos da web e como usar IA para criar sites.' },
  { icon: Code2, title: 'Crie', description: 'Monte seu primeiro site profissional na prática.' },
  { icon: Search, title: 'Encontre empresas', description: 'Identifique negócios locais que precisam de um site.' },
  { icon: FileText, title: 'Faça sua proposta', description: 'Estruture uma oferta clara e justifique o preço.' },
  { icon: Handshake, title: 'Feche o cliente', description: 'Conduza a conversa até o "sim" com confiança.' },
  { icon: PackageCheck, title: 'Entregue o site', description: 'Publique, ajuste e entregue um projeto profissional.' },
]

export function JourneySection() {
  return (
    <section className="bg-muted/40 scroll-mt-16 py-14 md:py-24">
      <div className="container max-w-3xl">
        <h2 className="font-display text-balance text-[1.75rem] font-bold leading-tight tracking-tight md:text-4xl">Do zero ao primeiro cliente</h2>
        <ol className="mt-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
              {i < steps.length - 1 && <span className="absolute left-5 top-10 h-full w-0.5 bg-primary-200" aria-hidden="true" />}
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white">
                <step.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-0.5 text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
