import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useCourse, useLessons } from '@/hooks/use-course'
import { useSiteSetting } from '@/hooks/use-site-settings'
import { formatBRL } from '@/lib/utils'
import { TrailPreview } from '@/components/landing/trail-preview'

export function HeroSection() {
  const { data: landing } = useSiteSetting('landing')
  const { data: course } = useCourse()
  const { data: lessons } = useLessons(course?.id)

  return (
    <section className="overflow-hidden bg-[#123a8f] text-white">
      <div className="container grid grid-cols-1 items-center gap-8 pb-10 pt-10 md:grid-cols-2 md:py-20">
        <div className="min-w-0">
          <h1 className="text-[2rem] font-bold leading-[1.15] tracking-tight sm:text-4xl md:text-5xl">
            {landing?.hero_title ?? 'Aprenda a criar e vender sites profissionais usando Inteligência Artificial.'}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-blue-100 md:text-lg">
            {landing?.hero_subtitle ?? 'Do zero até o primeiro cliente pagante, sem precisar programar.'}
          </p>
          <Link
            to="/checkout"
            className="mt-7 flex min-h-[3.5rem] items-center justify-center gap-2 rounded-2xl bg-[#ffd92e] px-8 text-base font-bold text-[#14213d] active:scale-[0.98] sm:inline-flex"
          >
            {landing?.cta_primary ?? 'Quero aprender agora'}
            <ArrowRight className="h-5 w-5" />
          </Link>
          <a href="#curriculo" className="mt-2 flex min-h-[3rem] items-center justify-center text-sm font-semibold text-white underline underline-offset-4 sm:ml-5 sm:inline-flex">
            {landing?.cta_secondary ?? 'Ver o currículo'}
          </a>
          <p className="mt-3 text-center text-sm text-blue-200 sm:text-left">
            {lessons?.length ?? 7} aulas práticas{course ? ` por ${formatBRL(course.price_cents)}` : ''}, com certificado
          </p>
        </div>
        <TrailPreview />
      </div>
    </section>
  )
}
