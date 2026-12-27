/** Prévia da trilha do curso: o mesmo desenho de blocos do mapa do aluno. */
const TONES = {
  green: ['#2fe08b', '#14b866', '#0f9b55'],
  yellow: ['#ffdb2e', '#e8b400', '#c99700'],
  white: ['#ffffff', '#cdd8f2', '#aebde4'],
} as const

const STOPS = [
  { x: 56, y: 196, tone: 'green', label: 'Aprenda' },
  { x: 138, y: 156, tone: 'green', label: 'Crie' },
  { x: 222, y: 114, tone: 'yellow', label: 'Venda' },
  { x: 304, y: 72, tone: 'white', label: 'Entregue' },
] as const

export function TrailPreview() {
  return (
    <svg viewBox="0 0 360 250" className="mx-auto block h-auto w-full max-w-md" role="img" aria-label="Trilha do curso: aprenda, crie, venda e entregue">
      {[...STOPS].reverse().map((s) => {
        const [top, left, right] = TONES[s.tone]
        const w = 40
        const d = 250 - s.y
        return (
          <g key={s.label} transform={`translate(${s.x} ${s.y})`}>
            <path d={`M${-w} 0 L0 ${w / 2} V${d} L${-w} ${d} Z`} fill={left} />
            <path d={`M${w} 0 L0 ${w / 2} V${d} L${w} ${d} Z`} fill={right} />
            <path d={`M0 ${-w / 2} L${w} 0 L0 ${w / 2} L${-w} 0 Z`} fill={top} />
            <text y={-32} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">
              {s.label}
            </text>
          </g>
        )
      })}
      <g transform="translate(222 108)">
        <circle r="15" fill="#10221a" />
        <circle r="10" fill="#2fe08b" />
        <circle cx="-3.5" cy="-2" r="1.6" fill="#10221a" />
        <circle cx="3.5" cy="-2" r="1.6" fill="#10221a" />
        <path d="M-4 3 Q0 7 4 3" fill="none" stroke="#10221a" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  )
}
