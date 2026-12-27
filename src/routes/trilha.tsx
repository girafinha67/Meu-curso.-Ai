import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { RequireAuth } from '@/components/auth-guard'
import { AppShell } from '@/components/app-shell'
import { useAuth } from '@/hooks/use-auth'
import { useCourse, useLessons } from '@/hooks/use-course'
import { useCourseProgress, useLessonProgressList, useStudyStreak } from '@/hooks/use-progress'
import { useSiteSetting } from '@/hooks/use-site-settings'
import { computeLevel } from '@/components/course/level-card'
import { QuestMap } from '@/components/course/quest-map'
import { LoadingState, EmptyState } from '@/components/ui/states'
import { getLessonStatus } from '@/lib/lesson-status'

export const Route = createFileRoute('/trilha')({
  component: () => (
    <RequireAuth>
      <TrilhaPage />
    </RequireAuth>
  ),
})

function TrilhaPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const { data: gamification } = useSiteSetting('gamification')
  const { data: streakData } = useStudyStreak(user?.id)
  const { data: course, isLoading: loadingCourse } = useCourse()
  const { data: lessons, isLoading: loadingLessons } = useLessons(course?.id)
  const { data: courseProgress } = useCourseProgress(course?.id)
  const { data: lessonProgressList } = useLessonProgressList(user?.id)

  if (loadingCourse || loadingLessons) {
    return (
      <AppShell>
        <LoadingState label="Montando sua trilha..." />
      </AppShell>
    )
  }

  if (!course || !lessons?.length) {
    return (
      <AppShell>
        <EmptyState title="Curso ainda não disponível" description="Volte em breve — o conteúdo está sendo preparado." />
      </AppShell>
    )
  }

  const progressMap = new Map((lessonProgressList ?? []).map((p) => [p.lesson_id, p]))
  const completedIds = new Set((lessonProgressList ?? []).filter((p) => p.completed).map((p) => p.lesson_id))
  const courseCompleted = courseProgress?.completed ?? (completedIds.size >= lessons.length)

  const xp = courseProgress?.xp ?? 0
  const levels = gamification?.levels ?? []
  const { current, next } = levels.length ? computeLevel(xp, levels) : { current: undefined, next: undefined }
  const level = current ? [...levels].sort((a, b) => a.min_xp - b.min_xp).indexOf(current) + 1 : (courseProgress?.level ?? 1)

  return (
    <AppShell>
      <QuestMap
        stops={lessons.map((lesson, index) => ({
          id: lesson.id,
          number: lesson.position,
          title: lesson.title,
          minutes: lesson.duration_minutes,
          status: getLessonStatus(lessons, index, progressMap.get(lesson.id), completedIds),
        }))}
        courseCompleted={courseCompleted}
        avatarUrl={profile?.avatar_url}
        initial={profile?.full_name?.[0]?.toUpperCase() ?? '?'}
        xp={xp}
        xpNext={next?.min_xp}
        level={level}
        levelName={current?.name}
        streak={streakData?.streak ?? 0}
        xpPerLesson={gamification?.xp_lesson_completed}
        onOpen={(lessonId) => navigate({ to: '/aula/$lessonId', params: { lessonId } })}
        onCertificate={() => navigate({ to: '/perfil' })}
      />
    </AppShell>
  )
}
