import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Award, Camera, CheckCircle2, Clock, Download, LogOut, Share2, Trash2 } from 'lucide-react'
import { RequireAuth } from '@/components/auth-guard'
import { AppShell } from '@/components/app-shell'
import { Avatar, resizeAvatar } from '@/components/profile/avatar'
import { Medal } from '@/components/profile/medal'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useCourse, useLessons } from '@/hooks/use-course'
import { useCourseProgress, useLessonProgressList, useAchievements, useUserAchievements, useCertificate } from '@/hooks/use-progress'
import { computeLevel } from '@/components/course/level-card'
import { useSiteSetting } from '@/hooks/use-site-settings'
import { loadPrefs, savePrefs, type Prefs } from '@/lib/preferences'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/perfil')({
  component: () => (
    <RequireAuth>
      <ProfilePage />
    </RequireAuth>
  ),
})

type Tab = 'resumo' | 'conquistas' | 'ajustes'
type Msg = { ok: boolean; text: string } | null

const TABS: { id: Tab; label: string }[] = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'conquistas', label: 'Conquistas' },
  { id: 'ajustes', label: 'Configurações' },
]

function tabFromHash(): Tab {
  const hash = typeof window === 'undefined' ? '' : window.location.hash
  if (hash.includes('conquistas')) return 'conquistas'
  if (hash.includes('configuracoes')) return 'ajustes'
  return 'resumo'
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h2 className="mb-4 font-display text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Notice({ msg }: { msg: Msg }) {
  if (!msg) return null
  return (
    <p role="status" className={cn('rounded-xl p-3 text-sm', msg.ok ? 'bg-green-50 text-success' : 'bg-red-50 text-danger')}>
      {msg.text}
    </p>
  )
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="focus-ring flex min-h-[3.5rem] w-full items-center gap-4 text-left">
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span className={cn('relative h-7 w-12 shrink-0 rounded-full', checked ? 'bg-primary-600' : 'bg-border')}>
        <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow', checked ? 'left-6' : 'left-1')} />
      </span>
    </button>
  )
}

function ProfilePage() {
  const { profile, user, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const { data: course } = useCourse()
  const { data: courseProgress } = useCourseProgress(course?.id)
  const { data: lessons } = useLessons(course?.id)
  const { data: lessonProgressList } = useLessonProgressList(user?.id)
  const { data: gamification } = useSiteSetting('gamification')
  const { data: achievements } = useAchievements()
  const { data: userAchievements } = useUserAchievements(user?.id)
  const { data: certificate } = useCertificate(user?.id, course?.id)

  const [tab, setTab] = useState<Tab>(tabFromHash)
  const fileRef = useRef<HTMLInputElement>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMsg, setPhotoMsg] = useState<Msg>(null)
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [nameMsg, setNameMsg] = useState<Msg>(null)
  const [emailMsg, setEmailMsg] = useState<Msg>(null)
  const [passwordMsg, setPasswordMsg] = useState<Msg>(null)
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs)

  useEffect(() => {
    const onHash = () => setTab(tabFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => setFullName(profile?.full_name ?? ''), [profile?.full_name])

  const earned = new Map((userAchievements ?? []).map((a) => [a.achievement_id, a.earned_at]))
  const all = achievements ?? []
  const mine = all.filter((a) => earned.has(a.id))
  const xp = courseProgress?.xp ?? 0
  const levels = gamification?.levels ?? []
  const { current, next } = levels.length ? computeLevel(xp, levels) : { current: undefined, next: undefined }
  const history = (lessons ?? [])
    .map((lesson) => ({ lesson, at: lessonProgressList?.find((p) => p.lesson_id === lesson.id && p.completed)?.completed_at }))
    .filter((e) => e.at)
    .sort((a, b) => new Date(b.at as string).getTime() - new Date(a.at as string).getTime())

  async function saveAvatar(url: string | null) {
    const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user!.id)
    if (error) throw error
    await refreshProfile()
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return
    setPhotoBusy(true)
    setPhotoMsg(null)
    try {
      await saveAvatar(await resizeAvatar(file))
      setPhotoMsg({ ok: true, text: 'Foto atualizada.' })
    } catch {
      setPhotoMsg({ ok: false, text: 'Não foi possível usar essa imagem. Tente uma foto em JPG ou PNG.' })
    }
    setPhotoBusy(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleRemovePhoto() {
    try {
      await saveAvatar(null)
      setPhotoMsg({ ok: true, text: 'Foto removida.' })
    } catch {
      setPhotoMsg({ ok: false, text: 'Não foi possível remover a foto. Tente novamente.' })
    }
  }

  async function handleName(e: FormEvent) {
    e.preventDefault()
    if (fullName.trim().length < 2) return setNameMsg({ ok: false, text: 'Digite seu nome.' })
    const { error } = await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', user!.id)
    setNameMsg(error ? { ok: false, text: 'Não foi possível salvar. Tente novamente.' } : { ok: true, text: 'Nome atualizado.' })
    if (!error) await refreshProfile()
  }

  async function handleEmail(e: FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setEmailMsg({ ok: false, text: 'Digite um e-mail válido.' })
    const { error } = await supabase.auth.updateUser({ email })
    setEmailMsg(
      error
        ? { ok: false, text: 'Não foi possível trocar o e-mail. Ele pode já estar em uso.' }
        : { ok: true, text: 'Pedido enviado. Se chegar um e-mail de confirmação, abra o link para concluir.' }
    )
  }

  async function handlePassword(e: FormEvent) {
    e.preventDefault()
    if (password.length < 8) return setPasswordMsg({ ok: false, text: 'A senha precisa ter pelo menos 8 caracteres.' })
    if (password !== confirm) return setPasswordMsg({ ok: false, text: 'As duas senhas não são iguais.' })
    const { error } = await supabase.auth.updateUser({ password })
    setPasswordMsg(error ? { ok: false, text: 'Não foi possível alterar a senha.' } : { ok: true, text: 'Senha alterada.' })
    if (!error) {
      setPassword('')
      setConfirm('')
    }
  }

  function updatePrefs(patch: Partial<Prefs>) {
    const value = { ...prefs, ...patch }
    setPrefs(value)
    savePrefs(value)
  }

  function downloadData() {
    const data = { perfil: { ...profile, avatar_url: undefined }, progresso: courseProgress, aulas: lessonProgressList, conquistas: userAchievements, certificado: certificate }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'meus-dados.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function shareCertificate() {
    if (!certificate) return
    const url = `${window.location.origin}/certificado/${certificate.code}`
    try {
      if (navigator.share) await navigator.share({ title: 'Meu certificado', url })
      else await navigator.clipboard.writeText(url)
    } catch {
      /* compartilhamento cancelado */
    }
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <header className="overflow-hidden rounded-3xl bg-[#123a8f] p-5 text-center text-white shadow-elevated">
          <div className="relative mx-auto h-28 w-28">
            <Avatar url={profile?.avatar_url} name={profile?.full_name} className="h-28 w-28 border-4 border-white text-3xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={photoBusy}
              aria-label="Trocar foto de perfil"
              className="focus-ring absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full bg-[#ffd92e] text-[#14213d]"
            >
              <Camera className="h-5 w-5" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0])} />
          </div>
          <h1 className="mt-3 truncate text-xl font-bold">{profile?.full_name || 'Aluno'}</h1>
          <p className="truncate text-sm text-blue-200">{profile?.email ?? user?.email}</p>
          {mine.length > 0 && (
            <button type="button" onClick={() => setTab('conquistas')} aria-label={`${mine.length} conquistas`} className="mt-3 flex w-full flex-wrap justify-center gap-1">
              {mine.slice(0, 8).map((a) => (
                <Medal key={a.id} achievement={a} earned className="h-9 w-9" />
              ))}
            </button>
          )}
          <div className="mt-4 text-left">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-semibold">{current?.name ?? 'Iniciante'}</span>
              <span className="text-blue-200">
                {xp}
                {next ? ` de ${next.min_xp}` : ''} XP
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-[#ffd92e]" style={{ width: `${next && current ? Math.min(100, ((xp - current.min_xp) / (next.min_xp - current.min_xp)) * 100) : 100}%` }} />
            </div>
          </div>
        </header>
        <Notice msg={photoMsg} />

        <div role="tablist" className="grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn('focus-ring min-h-[2.75rem] rounded-xl text-sm font-semibold', tab === t.id ? 'bg-primary-600 text-white' : 'text-muted-foreground')}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'resumo' && (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                [`${courseProgress?.lessons_completed ?? 0}/${lessons?.length ?? 0}`, 'aulas'],
                [(courseProgress?.average_score ?? 0).toFixed(1), 'nota média'],
                [`${mine.length}/${all.length}`, 'conquistas'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-border bg-card py-4 shadow-soft">
                  <p className="font-display text-xl font-bold">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
            <Panel title="Certificado">
              {certificate ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Award className="h-6 w-6 text-accent-600" />
                  <p className="min-w-0 flex-1 text-sm font-medium">{certificate.course_title}</p>
                  <Button size="sm" variant="ghost" onClick={shareCertificate} aria-label="Compartilhar certificado">
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Link to="/certificado/$code" params={{ code: certificate.code }}>
                    <Button size="sm" variant="outline">Ver</Button>
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Conclua todas as aulas para liberar seu certificado.</p>
              )}
            </Panel>
            <Panel title="Últimas aulas concluídas">
              {history.length ? (
                <ul className="flex flex-col divide-y divide-border">
                  {history.slice(0, 5).map(({ lesson, at }) => (
                    <li key={lesson.id} className="flex items-center gap-3 py-3">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-600" />
                      <span className="min-w-0 flex-1 truncate text-sm">{lesson.title}</span>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(at as string).toLocaleDateString('pt-BR')}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Link to="/trilha" className="text-sm font-semibold text-primary-700 underline">Começar a primeira aula</Link>
              )}
            </Panel>
          </>
        )}

        {tab === 'conquistas' && (
          <Panel title={`${mine.length} de ${all.length} conquistas`}>
            <ProgressBar value={all.length ? (mine.length / all.length) * 100 : 0} size="sm" />
            <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
              {all.map((a) => {
                const at = earned.get(a.id)
                return (
                  <li key={a.id} className="flex flex-col items-center text-center">
                    <Medal achievement={a} earned={!!at} />
                    <p className={cn('mt-2 text-sm font-semibold', !at && 'text-muted-foreground')}>{a.title}</p>
                    <p className="text-xs text-muted-foreground">{at ? `Ganha em ${new Date(at).toLocaleDateString('pt-BR')}` : a.description}</p>
                  </li>
                )
              })}
            </ul>
          </Panel>
        )}

        {tab === 'ajustes' && (
          <>
            <Panel title="Foto de perfil">
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => fileRef.current?.click()} loading={photoBusy}>
                  <Camera className="h-4 w-4" /> Escolher foto
                </Button>
                {profile?.avatar_url && (
                  <Button type="button" variant="outline" onClick={handleRemovePhoto}>
                    <Trash2 className="h-4 w-4" /> Remover
                  </Button>
                )}
              </div>
            </Panel>
            <Panel title="Nome">
              <form onSubmit={handleName} className="flex flex-col gap-3">
                <Input aria-label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                <Notice msg={nameMsg} />
                <Button type="submit">Salvar nome</Button>
              </form>
            </Panel>
            <Panel title="E-mail">
              <form onSubmit={handleEmail} className="flex flex-col gap-3">
                <Input aria-label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Notice msg={emailMsg} />
                <Button type="submit" variant="outline">Trocar e-mail</Button>
              </form>
            </Panel>
            <Panel title="Senha">
              <form onSubmit={handlePassword} className="flex flex-col gap-3">
                <Input aria-label="Nova senha" type="password" autoComplete="new-password" placeholder="Nova senha" value={password} onChange={(e) => setPassword(e.target.value)} />
                <Input aria-label="Repita a nova senha" type="password" autoComplete="new-password" placeholder="Repita a nova senha" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                <Notice msg={passwordMsg} />
                <Button type="submit" variant="outline">Alterar senha</Button>
              </form>
            </Panel>
            <Panel title="Leitura neste aparelho">
              <Toggle label="Letras maiores" hint="Aumenta o texto do site inteiro" checked={prefs.bigText} onChange={(v) => updatePrefs({ bigText: v })} />
              <Toggle label="Menos animações" hint="Desliga movimentos e transições" checked={prefs.calm} onChange={(v) => updatePrefs({ calm: v })} />
            </Panel>
            <Panel title="Sua conta">
              <div className="flex flex-col gap-2">
                <Button type="button" variant="outline" onClick={downloadData}>
                  <Download className="h-4 w-4" /> Baixar meus dados
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={async () => {
                    await signOut()
                    navigate({ to: '/login' })
                  }}
                >
                  <LogOut className="h-4 w-4" /> Sair da conta
                </Button>
              </div>
            </Panel>
          </>
        )}
      </div>
    </AppShell>
  )
}
