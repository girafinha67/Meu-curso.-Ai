import { ChevronDown, CheckCircle2 } from 'lucide-react'
import { useCourse, useLessons, useLessonQuestionCounts } from '@/hooks/use-course'
import { Skeleton } from '@/components/ui/states'

export function CurriculumSection() {
  const { data: course } = useCourse()
  const { data: lessons, isLoading } = useLessons(course?.id)
  const { data: questionCounts } = useLessonQuestionCounts(lessons?.map((l) => l.id))

  return (
    <section className="scroll-mt-16 py-14 md:py-24" id="curriculo">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-balance text-[1.75rem] font-bold leading-tight tracking-tight md:text-4xl">Currículo do curso</h2>
          <p className="mt-4 text-muted-foreground">
            {lessons?.length ?? 7} aulas práticas, liberadas após a matrícula. Toque para ver o conteúdo.
          </p>
        </div>

        <div className="mx-auto mt-12 flex max-w-3xl flex-col gap-3">
          {isLoading &&
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}

          {lessons?.map((lesson) => {
            const exerciseCount = questionCounts?.[lesson.id]
            return (
              <details key={lesson.id} className="group rounded-2xl border border-border bg-card shadow-soft">
                <summary className="flex min-h-[4rem] cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 font-display font-bold text-primary-700">
                    {lesson.position}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-semibold leading-snug">{lesson.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {lesson.duration_minutes} min
                      {exerciseCount != null && `, ${exerciseCount} exercício${exerciseCount === 1 ? '' : 's'}`}
                    </span>
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4">
                  <p className="text-sm text-muted-foreground">{lesson.description}</p>
                  {lesson.objectives?.length > 0 && (
                    <ul className="mt-3 flex flex-col gap-1.5">
                      {lesson.objectives.slice(0, 3).map((objective) => (
                        <li key={objective} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                          {objective}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
