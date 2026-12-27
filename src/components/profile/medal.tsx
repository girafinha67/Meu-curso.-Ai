import * as Icons from 'lucide-react'
import { iconNameToPascalCase } from '@/lib/icon-name'
import { cn } from '@/lib/utils'
import type { Achievement } from '@/types/database'

/* cor por tipo de conquista: [claro, escuro] */
const COLORS: Record<string, [string, string]> = {
  lessons_completed: ['#3b82f6', '#1d4ed8'],
  course_completed: ['#ffc21c', '#c98600'],
  perfect_quizzes: ['#ff6fae', '#c8367a'],
  questions_correct: ['#8b6cff', '#5637d6'],
  study_days: ['#ff8a3d', '#d4540c'],
  xp_reached: ['#22cf80', '#0b8a50'],
}

/** Medalha hexagonal com o ícone da conquista; cinza enquanto bloqueada. */
export function Medal({ achievement, earned, className }: { achievement: Achievement; earned: boolean; className?: string }) {
  const Icon = (Icons as any)[iconNameToPascalCase(achievement.icon)] ?? (Icons as any).Award
  const [light, dark] = earned ? (COLORS[achievement.condition_type] ?? COLORS.lessons_completed) : ['#d8dee8', '#b6bfce']
  return (
    <span className={cn('relative flex h-16 w-16 shrink-0 items-center justify-center', className)}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" fill={dark} stroke={dark} strokeWidth="4" strokeLinejoin="round" />
        <path d="M32 7 52 18.6v23L32 53 12 41.6v-23Z" fill={light} stroke={light} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <Icon className="relative -mt-1 h-[42%] w-[42%] text-white" />
    </span>
  )
}
