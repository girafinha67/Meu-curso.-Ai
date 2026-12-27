import { useEffect, useRef, useState } from 'react'

export type QuestStatus = 'completed' | 'current' | 'available' | 'locked'
export interface QuestStop {
  id: string
  number: number
  title: string
  minutes: number
  status: QuestStatus
}
interface Props {
  stops: QuestStop[]
  courseCompleted: boolean
  initial: string
  avatarUrl?: string | null
  xp: number
  xpNext?: number
  level: number
  levelName?: string
  streak: number
  xpPerLesson?: number
  onOpen: (id: string) => void
  onCertificate: () => void
}

/* cores: [topo, lado esquerdo, lado direito] */
const TONES = {
  green: ['#2fe08b', '#14b866', '#0f9b55'],
  yellow: ['#ffdb2e', '#e8b400', '#c99700'],
  gray: ['#f4f4f1', '#dededa', '#cfcfca'],
} as const
type Tone = keyof typeof TONES

const W = 360
const STEP = 172

function Block({ x, y, w, depth, tone }: { x: number; y: number; w: number; depth: number; tone: Tone }) {
  const [top, left, right] = TONES[tone]
  const h = w / 2
  return (
    <g>
      <path d={`M${x - w} ${y} L${x} ${y + h} V${y + h + depth} L${x - w} ${y + depth} Z`} fill={left} />
      <path d={`M${x + w} ${y} L${x} ${y + h} V${y + h + depth} L${x + w} ${y + depth} Z`} fill={right} />
      <path d={`M${x} ${y - h} L${x + w} ${y} L${x} ${y + h} L${x - w} ${y} Z`} fill={top} stroke={top} strokeWidth="7" strokeLinejoin="round" />
    </g>
  )
}

/* objetos sobre as plataformas, um diferente por aula (desenhos próprios) */
function Prize({ kind, tone, done }: { kind: number; tone: Tone; done: boolean }) {
  const gray = tone === 'gray'
  const c = (color: string, mute = '#cfcfca') => (gray ? mute : color)
  const shapes = [
    /* monitor */
    <g key="0">
      <Block x={0} y={-10} w={16} depth={6} tone={gray ? 'gray' : 'green'} />
      <rect x="-28" y="-66" width="56" height="42" rx="8" fill={c('#10221a')} />
      <rect x="-22" y="-60" width="44" height="30" rx="4" fill={c('#6fd3f2', '#eeeeea')} />
      <path d="M-14 -50 H6 M-14 -41 H14" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M0 -24 V-12" stroke={c('#10221a')} strokeWidth="8" />
    </g>,
    /* balão de conversa */
    <g key="1">
      <path d="M-28 -66 H28 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 H0 L-16 -12 V-26 H-28 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8 Z" fill={c('#ff7eb6')} />
      <circle cx="-16" cy="-46" r="5" fill="#fff" /><circle cx="0" cy="-46" r="5" fill="#fff" /><circle cx="16" cy="-46" r="5" fill="#fff" />
    </g>,
    /* blocos empilhados */
    <g key="2">
      <Block x={-14} y={-22} w={17} depth={16} tone={gray ? 'gray' : 'green'} />
      <Block x={15} y={-22} w={17} depth={16} tone={gray ? 'gray' : 'yellow'} />
      <Block x={0} y={-48} w={17} depth={16} tone={gray ? 'gray' : 'green'} />
    </g>,
    /* plantinha */
    <g key="3">
      <path d="M0 -30 V-54" stroke={c('#0f9b55', '#b9b9b3')} strokeWidth="5" strokeLinecap="round" />
      <path d="M0 -50 C-8 -72 -28 -68 -30 -66 C-26 -48 -10 -46 0 -50 Z" fill={c('#2fe08b')} />
      <path d="M0 -54 C6 -78 28 -76 30 -74 C28 -56 12 -50 0 -54 Z" fill={c('#14b866', '#dededa')} />
      <path d="M-24 -32 H24 L16 -4 Q0 4 -16 -4 Z" fill={c('#c9773a', '#dededa')} />
      <ellipse cy="-32" rx="24" ry="9" fill={c('#8a4f25', '#b9b9b3')} />
    </g>,
    /* foguete */
    <g key="4">
      <path d="M-14 -30 L-28 -6 L-10 -14 Z M14 -30 L28 -6 L10 -14 Z" fill={c('#ff5a5f', '#b9b9b3')} />
      <path d="M0 -82 C18 -64 18 -36 12 -14 H-12 C-18 -36 -18 -64 0 -82 Z" fill={c('#fff', '#f4f4f1')} stroke={c('#d5dbe0')} strokeWidth="2" />
      <circle cy="-50" r="8" fill={c('#3b82f6', '#b9b9b3')} />
      <path d="M-8 -14 L0 4 L8 -14 Z" fill={c('#ffb020', '#dededa')} />
    </g>,
    /* lupa */
    <g key="5">
      <path d="M10 -32 L26 -10" stroke={c('#10221a', '#b9b9b3')} strokeWidth="11" strokeLinecap="round" />
      <circle cx="-6" cy="-50" r="24" fill={c('#bdeaff', '#eeeeea')} stroke={c('#7c5cff')} strokeWidth="8" />
      <path d="M-18 -56 q4 -8 14 -9" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </g>,
    /* moedas */
    <g key="6">
      {[-10, -20, -30, -40].map((y) => (
        <g key={y}>
          <path d={`M-22 ${y} v6 a22 9 0 0 0 44 0 v-6`} fill={c('#c99700')} />
          <ellipse cy={y} rx="22" ry="9" fill={c('#ffdb2e', '#f4f4f1')} />
        </g>
      ))}
    </g>,
  ]
  return (
    <g>
      {shapes[kind % shapes.length]}
      {gray && (
        <g transform="translate(22 -16)">
          <circle r="13" fill="#fff" />
          <path d="M-6 -1 H6 V7 H-6 Z M-4 -1 V-4 a4 4 0 0 1 8 0 V-1" fill="none" stroke="#868e89" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
      {done && (
        <g transform="translate(26 -68)">
          <circle r="11" fill="#fff" />
          <path d="M-5 0 L-1 4 L6 -4" fill="none" stroke="#0f9b55" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  )
}

/* mascote que marca a posição do aluno */
function Buddy() {
  return (
    <g pointerEvents="none">
      <circle r="27" fill="#10221a" />
      <circle r="18" fill="#2fe08b" />
      <circle cx="-6" cy="-3" r="2.8" fill="#10221a" /><circle cx="6" cy="-3" r="2.8" fill="#10221a" />
      <path d="M-7 5 Q0 12 7 5" fill="none" stroke="#10221a" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

function Gift({ done }: { done: boolean }) {
  const tone: Tone = done ? 'yellow' : 'gray'
  const ribbon = done ? '#3b82f6' : '#b9b9b3'
  return (
    <g>
      <Block x={0} y={-48} w={28} depth={28} tone={tone} />
      <path d="M-14 -55 L14 -41 M14 -55 L-14 -41" stroke={ribbon} strokeWidth="6" />
      <path d="M0 -34 V-6" stroke={ribbon} strokeWidth="6" />
      <path d="M0 -62 C-22 -84 -26 -60 0 -62 C26 -60 22 -84 0 -62 Z" fill="none" stroke={ribbon} strokeWidth="6" strokeLinejoin="round" />
    </g>
  )
}

const CSS = `
.qm{--ink:#10221a;position:relative;max-width:460px;margin:-24px auto -24px;width:calc(100% + 2rem);left:50%;transform:translateX(-50%);background:linear-gradient(180deg,#f6f4ee 0%,#eef7ea 45%,#c9f6d8 100%);color:var(--ink)}
.qm-hud{position:sticky;top:72px;z-index:20;padding:12px 12px 0;pointer-events:none}
.qm-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border-radius:999px;padding:6px 16px 6px 6px;box-shadow:0 6px 20px rgba(16,34,26,.10);font-weight:700;font-size:14px;white-space:nowrap}
.qm-av{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:#10221a;color:#fff}
.qm-stat{display:flex;align-items:center;gap:6px}
.qm-stat small{font-weight:600;color:#9aa39e;font-size:12px}
.qm-gem{width:14px;height:14px;border-radius:4px;transform:rotate(45deg)}
.qm-row{display:flex;justify-content:space-between;margin-top:8px}
.qm-chip{border-radius:999px;padding:6px 12px;font-weight:800;font-size:12px;background:#2fe08b}
.qm-chip.dark{background:#10221a;color:#fff}
.qm svg.qm-map{display:block;width:100%;height:auto}
.qm-node{cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent}
.qm-node:focus-visible .qm-ring{opacity:1}
.qm-ring{opacity:0}
.qm-node[aria-pressed="true"] .qm-ring{opacity:1}
.qm-bob{animation:qm-bob 2.2s ease-in-out infinite}
@keyframes qm-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.qm-bob{animation:none}}
.qm-card{position:sticky;bottom:76px;z-index:20;margin:0 12px;padding:14px;display:flex;align-items:center;gap:12px;background:#fff;border-radius:24px;box-shadow:0 10px 30px rgba(16,34,26,.18)}
@media (min-width:768px){.qm-card{bottom:16px}}
.qm-card div{flex:1;min-width:0}
.qm-card strong{display:block;font-size:16px;line-height:1.3}
.qm-card span{font-size:13px;color:#5d6b64}
.qm-go{min-height:48px;padding:0 20px;border:0;border-radius:999px;background:#10221a;color:#fff;font-weight:700;font-size:15px}
.qm-go:disabled{background:#e6e8e5;color:#868e89}
`

export function QuestMap(p: Props) {
  const current = p.stops.find((s) => s.status === 'current' || s.status === 'available')
  const [picked, setPicked] = useState<string | null>(null)
  const selectedId = picked ?? current?.id ?? 'fim'
  const selected = p.stops.find((s) => s.id === selectedId)
  const currentRef = useRef<SVGGElement>(null)

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' })
  }, [])

  const count = p.stops.length + 1
  const H = 150 + count * STEP
  // o caminho sobe: a primeira aula fica embaixo, o certificado no topo
  const pos = (i: number) => ({ x: i % 2 === 0 ? 92 : 268, y: H - 112 - i * STEP })
  const toneOf = (s: QuestStatus): Tone => (s === 'completed' ? 'green' : s === 'locked' ? 'gray' : 'yellow')

  const node = (id: string, i: number, label: string, tone: Tone, object: JSX.Element, isCurrent: boolean) => {
    const { x, y } = pos(i)
    return (
      <g
        key={id}
        ref={isCurrent ? currentRef : undefined}
        className="qm-node"
        role="button"
        tabIndex={0}
        aria-pressed={selectedId === id}
        aria-label={label}
        transform={`translate(${x} ${y})`}
        onClick={() => setPicked(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setPicked(id)
          }
        }}
      >
        <path d="M-58 0 L0 29 L58 0 V74 L0 100 L-58 74 Z" fill={`url(#qm-fade-${tone})`} />
        <ellipse className="qm-ring" cy="6" rx="78" ry="42" fill="none" stroke="#10221a" strokeWidth="2.5" strokeDasharray="6 7" />
        <Block x={0} y={0} w={58} depth={14} tone={tone} />
        <path d="M-36 0 L0 -18 L36 0 L0 18 Z" fill="#000" opacity=".08" />
        <g className={isCurrent ? 'qm-bob' : undefined}>{object}</g>
      </g>
    )
  }

  const items = [
    ...p.stops.map((s, i) =>
      node(
        s.id,
        i,
        `Aula ${s.number}: ${s.title}${s.status === 'locked' ? ' (bloqueada)' : s.status === 'completed' ? ' (concluída)' : ''}`,
        toneOf(s.status),
        <Prize kind={i} tone={toneOf(s.status)} done={s.status === 'completed'} />,
        s.id === current?.id
      )
    ),
    node('fim', p.stops.length, 'Certificado de conclusão', p.courseCompleted ? 'yellow' : 'gray', <Gift done={p.courseCompleted} />, p.courseCompleted),
  ]

  const tiles = p.stops.flatMap((s, i) => {
    const a = pos(i)
    const b = pos(i + 1)
    const tone: Tone = s.status === 'completed' ? 'green' : 'gray'
    return [0.36, 0.64].map((t) => {
      const x = a.x + (b.x - a.x) * t
      const y = a.y + (b.y - a.y) * t + 6
      return (
        <g key={`${s.id}-${t}`} aria-hidden="true">
          <Block x={x} y={y} w={25} depth={6} tone={tone} />
          <path transform={`translate(${x} ${y}) scale(1 .55)`} d="M0 -10 L3 -3 L10 -3 L4 2 L6 10 L0 5 L-6 10 L-4 2 L-10 -3 L-3 -3 Z" fill={tone === 'gray' ? '#b4b4ae' : '#0b7a42'} />
        </g>
      )
    })
  })

  const currentIndex = current ? p.stops.indexOf(current) : -1

  return (
    <div className="qm">
      <style>{CSS}</style>
      <div className="qm-hud">
        <div className="qm-bar">
          {p.avatarUrl ? <img className="qm-av" src={p.avatarUrl} alt="" style={{ objectFit: 'cover' }} /> : <span className="qm-av">{p.initial}</span>}
          <span className="qm-stat">
            <i className="qm-gem" style={{ background: '#22c97a' }} />
            {p.xp}
            <small>{p.xpNext ? `/${p.xpNext} XP` : 'XP'}</small>
          </span>
          <span className="qm-stat">
            <i className="qm-gem" style={{ background: '#f5b800', borderRadius: '50%' }} />
            {p.streak}
            <small>{p.streak === 1 ? 'dia' : 'dias'}</small>
          </span>
          <span className="qm-stat">
            <i className="qm-gem" style={{ background: '#38c6e0' }} />
            {p.stops.filter((s) => s.status === 'completed').length}
            <small>/{p.stops.length} aulas</small>
          </span>
        </div>
        <div className="qm-row">
          <span className="qm-chip">NÍVEL {p.level}{p.levelName ? ` · ${p.levelName}` : ''}</span>
          {p.xpPerLesson ? <span className="qm-chip dark">+{p.xpPerLesson} XP por aula</span> : null}
        </div>
      </div>

      <h1 className="sr-only">Mapa do curso</h1>
      <svg className="qm-map" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          {(Object.keys(TONES) as Tone[]).map((t) => (
            <linearGradient key={t} id={`qm-fade-${t}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={TONES[t][1]} stopOpacity=".55" />
              <stop offset="1" stopColor={TONES[t][1]} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {tiles}
        {/* de cima para baixo, para a plataforma de baixo ficar na frente */}
        {[...items].reverse()}
        {currentIndex >= 0 && (
          <g transform={`translate(${pos(currentIndex).x + (currentIndex % 2 === 0 ? -50 : 50)} ${pos(currentIndex).y + 34})`}>
            <Buddy />
          </g>
        )}
        {currentIndex >= 0 && (
          <g transform={`translate(${pos(currentIndex).x} ${pos(currentIndex).y - 112})`} pointerEvents="none">
            <rect x="-80" y="-17" width="160" height="34" rx="17" fill="#10221a" />
            <path d="M-8 16 L0 26 L8 16 Z" fill="#10221a" />
            <text y="5" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
              {currentIndex === 0 ? 'Comece por aqui!' : 'Continue daqui!'}
            </text>
          </g>
        )}
      </svg>

      <div className="qm-card" aria-live="polite">
        {selected ? (
          <>
            <div>
              <strong>{selected.title}</strong>
              <span>
                Aula {selected.number} · {selected.minutes} min
              </span>
            </div>
            <button type="button" className="qm-go" disabled={selected.status === 'locked'} onClick={() => p.onOpen(selected.id)}>
              {selected.status === 'locked' ? 'Bloqueada' : selected.status === 'completed' ? 'Revisar' : selected.status === 'current' ? 'Continuar' : 'Começar'}
            </button>
          </>
        ) : (
          <>
            <div>
              <strong>Certificado de conclusão</strong>
              <span>{p.courseCompleted ? 'Disponível no seu perfil' : 'Conclua todas as aulas'}</span>
            </div>
            <button type="button" className="qm-go" disabled={!p.courseCompleted} onClick={p.onCertificate}>
              {p.courseCompleted ? 'Ver' : 'Bloqueado'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
