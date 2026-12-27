import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useCourse } from '@/hooks/use-course'
import { formatBRL } from '@/lib/utils'

/** Barra de compra fixa no celular; aparece depois que o herói sai da tela. */
export function StickyCta() {
  const { data: course } = useCourse()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!show) return null
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background md:hidden">
      <div className="container flex items-center justify-between gap-3 py-3">
        {course && <span className="font-display text-lg font-bold">{formatBRL(course.price_cents)}</span>}
        <Link to="/checkout" className="flex min-h-[3rem] flex-1 items-center justify-center rounded-xl bg-primary-600 font-semibold text-white">
          Quero aprender
        </Link>
      </div>
    </div>
  )
}
