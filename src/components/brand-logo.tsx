import { useSiteSetting } from '@/hooks/use-site-settings'
import { cn } from '@/lib/utils'

/** Logo da marca. Uma URL cadastrada no painel (Configurações) tem prioridade. */
export function BrandLogo({ className }: { className?: string }) {
  const { data: general } = useSiteSetting('general')
  return (
    <img
      src={general?.logo_url || '/logo.png'}
      alt={general?.platform_name ?? 'Dex.ai sites'}
      className={cn('h-11 w-11 shrink-0 rounded-full border border-border object-cover', className)}
    />
  )
}
