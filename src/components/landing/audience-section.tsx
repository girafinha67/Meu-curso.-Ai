import { useSiteSetting } from '@/hooks/use-site-settings'

const fallbackItems = [
  'Iniciantes',
  'Pessoas que querem começar a trabalhar com criação de sites',
  'Freelancers',
  'Pessoas interessadas em IA',
  'Pessoas que querem criar uma nova fonte de renda',
  'Pessoas que querem vender sites para empresas locais',
]

export function AudienceSection() {
  const { data: landing } = useSiteSetting('landing')
  const items = landing?.audience_items ?? fallbackItems

  return (
    <section className="bg-muted/40 scroll-mt-16 py-14 md:py-24">
      <div className="container max-w-3xl">
        <h2 className="font-display text-balance text-[1.75rem] font-bold leading-tight tracking-tight md:text-4xl">Feito para quem está começando</h2>
        <p className="mt-3 text-muted-foreground">
          {landing?.audience_note ??
            'Não é necessário ser programador experiente. O curso começa do zero e usa IA como ferramenta principal.'}
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {items.map((item, i) => (
            <li key={i} className="rounded-xl bg-background px-4 py-2.5 text-sm font-medium shadow-soft">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
