import { cn } from '@/lib/utils'

export function Avatar({ url, name, className }: { url?: string | null; name?: string | null; className?: string }) {
  if (url) return <img src={url} alt={name ?? 'Foto de perfil'} className={cn('shrink-0 rounded-full object-cover', className)} />
  return (
    <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700', className)}>
      {(name || '?')[0].toUpperCase()}
    </span>
  )
}

/** Recorta no centro e reduz a imagem para 200x200 (JPEG), pequena o bastante para salvar no perfil. */
export function resizeAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('leitura'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('formato'))
      img.onload = () => {
        const side = Math.min(img.width, img.height)
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 200
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('canvas'))
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, 200, 200)
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 200, 200)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
