import { useEffect, useRef } from 'react'

/**
 * Animated construction scene behind the hero, drawn as faint blueprint line art:
 *  - a tower crane (top right): the trolley runs along the jib, the cable lowers a beam and lifts it back;
 *  - a building going up (left): floors are set in place one after another, next to the scaffolding;
 *  - a skyline (bottom) that draws itself like a plan, then starts again.
 *
 * Pure SVG + CSS keyframes (see index.css › Construction backdrop): no JS per frame.
 * The animation pauses when the hero is off screen, and is replaced by the
 * finished, still drawing when the visitor prefers reduced motion.
 */
export default function ConstructionBackdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-paused', !e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} aria-hidden className="cx pointer-events-none absolute inset-0 overflow-hidden">
      <style>{FLOOR_KEYFRAMES}</style>
      <div className="cx-sides absolute inset-0 mx-auto max-w-[1180px]">
        <Crane className="absolute -top-2 -right-3 w-[min(60vw,290px)] sm:right-0 lg:top-4" />
        <RisingBuilding className="absolute top-[36%] -left-5 w-[min(36vw,170px)] sm:left-2 lg:top-[30%] lg:left-6" />
      </div>
      <Skyline className="absolute inset-x-0 bottom-0 h-[120px] w-full" />
    </div>
  )
}

/* ── Crane ──────────────────────────────────────────────────────────────── */

const zigzag = (x0: number, x1: number, y0: number, y1: number, step: number, vertical: boolean) => {
  let d = ''
  if (vertical) {
    for (let y = y0, i = 0; y < y1; y += step, i++) d += i % 2 ? `M${x1} ${y}L${x0} ${y + step}` : `M${x0} ${y}L${x1} ${y + step}`
  } else {
    for (let x = x0, i = 0; x < x1; x += step, i++) d += i % 2 ? `M${x} ${y1}L${x + step} ${y0}` : `M${x} ${y0}L${x + step} ${y1}`
  }
  return d
}

const MAST = `M196 70V640M212 70V640${zigzag(196, 212, 70, 640, 16, true)}`
const JIB = `M20 62H196M20 74H196M20 62V74${zigzag(20, 196, 62, 74, 16, false)}`
const TOP = 'M196 70L204 22L212 70M204 22L20 62M204 22L236 62'
const COUNTER = 'M212 62H236M212 74H236M236 62V74'

function Crane({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 240 640" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className="cx-line" strokeWidth="1.1">
        <path d={MAST} />
        <path d={JIB} />
        <path d={TOP} />
        <path d={COUNTER} />
        {/* Counterweight and cab */}
        <rect x="220" y="74" width="16" height="18" rx="1" className="cx-fill" />
        <rect x="184" y="76" width="12" height="13" rx="1.5" />
      </g>
      {/* Trolley, cable, hook and beam: they move together along the jib */}
      <g className="cx-trolley">
        <rect x="164" y="74" width="12" height="4" rx="1" className="cx-line cx-fill" strokeWidth="1" />
        <path d="M170 78V108" className="cx-line cx-cable" strokeWidth="0.9" />
        <g className="cx-hook">
          <path d="M170 108v4a3 3 0 1 1-3 3" className="cx-line" strokeWidth="1.1" />
          <path d="M170 113L152 121M170 113L188 121" className="cx-line" strokeWidth="0.8" />
          {/* I-beam (the load) */}
          <path d="M148 121H192M148 129H192M170 121V129" className="cx-load" strokeWidth="2" />
        </g>
      </g>
    </svg>
  )
}

/* ── Building going up ──────────────────────────────────────────────────── */

const FLOORS = 8
const FLOOR_H = 30
const BASE = 290

/** One keyframe set per floor, so each is placed at its own moment of the same 12 s cycle. */
const FLOOR_KEYFRAMES = Array.from({ length: FLOORS }, (_, i) => {
  const at = 4 + i * 9
  return `@keyframes cx-floor-${i}{0%,${at}%{opacity:0;transform:translateY(-16px)}${at + 5}%,88%{opacity:1;transform:none}95%,100%{opacity:0;transform:none}}
.cx-floor-${i}{animation:cx-floor-${i} 12s var(--ease-soft) infinite}`
}).join('\n')

function RisingBuilding({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 160 300" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Scaffolding: two poles, ledgers and braces */}
      <g className="cx-line cx-scaffold" strokeWidth="0.9">
        <path d={`M22 50V${BASE}M138 50V${BASE}`} />
        <path d={Array.from({ length: 8 }, (_, i) => `M16 ${BASE - i * FLOOR_H}H28M132 ${BASE - i * FLOOR_H}H144`).join('')} />
        <path d={zigzag(132, 144, 50, BASE, FLOOR_H, true)} />
      </g>
      {/* Ground */}
      <path d={`M0 ${BASE}H160`} className="cx-line" strokeWidth="1.2" />
      {Array.from({ length: FLOORS }, (_, i) => {
        const y = BASE - (i + 1) * FLOOR_H
        return (
          <g key={i} className={`cx-floor cx-floor-${i}`}>
            <rect x="32" y={y} width="96" height={FLOOR_H} className="cx-line" strokeWidth="1.1" />
            {[42, 70, 98].map((x) => (
              <rect key={x} x={x} y={y + 8} width="18" height="14" rx="1" className="cx-line" strokeWidth="0.8" />
            ))}
          </g>
        )
      })}
    </svg>
  )
}

/* ── Skyline ────────────────────────────────────────────────────────────── */

/** Building outlines along a baseline, from a fixed seed (same drawing on every visit). */
const SKYLINE = (() => {
  let seed = 7
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  const H = 138
  let x = 0
  let d = `M0 ${H}`
  while (x < 1200) {
    const w = 34 + Math.round(rand() * 60)
    const h = 30 + Math.round(rand() * 80)
    const roof = rand()
    d += `H${x + 6}V${H - h}`
    if (roof < 0.25) d += `L${x + w / 2} ${H - h - 14}L${x + w - 6} ${H - h}` // pitched roof
    else if (roof < 0.45) d += `H${x + w / 2 - 3}V${H - h - 12}H${x + w / 2 + 3}V${H - h}H${x + w - 6}` // antenna
    else d += `H${x + w - 6}`
    d += `V${H}`
    x += w
  }
  return d + `H1200`
})()

function Skyline({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 1200 140" preserveAspectRatio="xMidYMax slice" className={className} fill="none">
      <path d={SKYLINE} pathLength={1} className="cx-line cx-draw" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}
