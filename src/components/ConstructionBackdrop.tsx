import { useEffect, useRef, type CSSProperties } from 'react'
import './construction.css'

/**
 * Animated construction site at the top of the hero, in blueprint line art
 * (styles and keyframes: src/components/construction.css).
 *
 *  ConstructionPanorama (top of the page, in the flow, on every screen):
 *   - far city whose windows light up (parallax layer);
 *   - a steel frame going up floor by floor in ~4 s, welding sparks at the top,
 *     cladding and windows; then the dimensions draw themselves, the lights come
 *     on and the finished building holds before the cycle starts again;
 *   - a tower crane: the trolley picks a beam from the stack and sets it on top;
 *   - a concrete mixer truck driving across the site (already on screen at load).
 *  ConstructionSides (large screens, behind the content): a floor plan and an
 *  elevation drawn like on a drawing board.
 *
 * No JS per frame: CSS keyframes only. Scroll parallax updates one CSS variable.
 * Paused off screen; finished and still with reduced motion.
 */

/** Pauses the animations of `el` while it is off screen; optional scroll parallax variable. */
function useSiteMotion(parallax: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let visible = true
    let raf = 0
    const onScroll = () => {
      if (!visible || raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        el.style.setProperty('--sy', String(Math.min(window.scrollY, 900)))
      })
    }
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([e]) => {
            visible = e.isIntersecting
            el.toggleAttribute('data-paused', !visible)
          })
        : undefined
    io?.observe(el)
    if (parallax) window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io?.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [parallax])
  return ref
}

export function ConstructionPanorama({ className = '' }: { className?: string }) {
  const ref = useSiteMotion(true)
  return (
    <div ref={ref} aria-hidden className={`cx cx-panorama pointer-events-none relative overflow-hidden ${className}`}>
      <style>{SITE_KEYFRAMES}</style>
      <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" className="cx-far absolute inset-0 h-full w-full">
        <FarCity />
      </svg>
      <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Ground />
        <Building />
        <Crane />
        <Truck />
      </svg>
    </div>
  )
}

export function ConstructionSides() {
  const ref = useSiteMotion(false)
  return (
    <div ref={ref} aria-hidden className="cx pointer-events-none absolute inset-0 mx-auto hidden max-w-[1240px] lg:block">
      <FloorPlan className="cx-side absolute top-[46%] left-4 w-[250px] xl:left-10 xl:w-[290px]" />
      <Elevation className="cx-side absolute top-[42%] right-4 w-[250px] xl:right-10 xl:w-[290px]" />
    </div>
  )
}

/* ── Shared geometry ────────────────────────────────────────────────────── */

const G = 226 // ground line
const COLS = [520, 560, 600, 640, 680]
const FLOORS = 7
const FH = 22
const TOP = G - FLOORS * FH // 72
const level = (k: number) => G - k * FH
const CYCLE = 12 // s, building cycle: built in ~4 s, then held lit

/** Deterministic pseudo-random numbers (same drawing on every visit). */
const rng = (seed: number) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)

/** When floor k (1-based) starts, in % of the building cycle. */
const floorAt = (k: number) => 1 + (k - 1) * 4.5

/** Generated keyframes: one per floor (frame, cladding), the sparks path and the lights. */
const SITE_KEYFRAMES = (() => {
  let css = ''
  for (let k = 1; k <= FLOORS; k++) {
    const a = floorAt(k)
    css += `@keyframes cx-frame-${k}{0%,${a}%{stroke-dashoffset:1;opacity:1}${a + 3.5}%,92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}
.cx-frame-${k} path{animation:cx-frame-${k} ${CYCLE}s linear infinite}
@keyframes cx-slab-${k}{0%,${a + 3}%{opacity:0;transform:translateY(-6px)}${a + 6}%,92%{opacity:1;transform:none}97%,100%{opacity:0;transform:none}}
.cx-slab-${k}{animation:cx-slab-${k} ${CYCLE}s var(--ease-soft) infinite}\n`
  }
  // Sparks follow the top of the frame while it is being built.
  const steps = Array.from({ length: FLOORS }, (_, i) => `${floorAt(i + 1)}%{transform:translateY(${level(i + 1) - TOP}px)}`).join('')
  const end = floorAt(FLOORS) + 4
  css += `@keyframes cx-sparks-pos{0%{transform:translateY(${level(1) - TOP}px);opacity:0}${floorAt(1)}%{opacity:1}${steps}${end}%{opacity:1}${end + 1}%,100%{opacity:0;transform:none}}
.cx-sparks-pos{animation:cx-sparks-pos ${CYCLE}s step-end infinite}\n`
  // Finished: dimensions draw themselves, then lights come on, window by window.
  const done = end + 2
  css += `@keyframes cx-dims{0%,${done}%{stroke-dashoffset:1;opacity:1}${done + 6}%,92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}
.cx-dims path{animation:cx-dims ${CYCLE}s ease-in-out infinite}
@keyframes cx-dims-text{0%,${done + 4}%{opacity:0}${done + 8}%,92%{opacity:1}97%,100%{opacity:0}}
.cx-dims-text{animation:cx-dims-text ${CYCLE}s ease-in-out infinite}
@keyframes cx-light{0%,${done + 3}%{opacity:0}${done + 6}%,91%{opacity:1}96%,100%{opacity:0}}
.cx-lit{animation:cx-light ${CYCLE}s ease-in-out infinite}\n`
  return css
})()

/* ── Far city (parallax layer) ──────────────────────────────────────────── */

const FAR = (() => {
  const r = rng(11)
  const blocks: { x: number; w: number; h: number }[] = []
  for (let x = -10; x < 1210; ) {
    const w = 38 + Math.round(r() * 52)
    const h = 46 + Math.round(r() * 96)
    blocks.push({ x, w, h })
    x += w + 4 + Math.round(r() * 10)
  }
  const lights: { x: number; y: number; delay: number; dur: number }[] = []
  for (const b of blocks) {
    for (let y = G - b.h + 10; y < G - 12; y += 12)
      for (let x = b.x + 7; x < b.x + b.w - 8; x += 10)
        if (r() < 0.16) lights.push({ x, y, delay: -r() * 9, dur: 5 + r() * 6 })
  }
  return { blocks, lights }
})()

function FarCity() {
  return (
    <g>
      {FAR.blocks.map((b) => (
        <rect key={b.x} x={b.x} y={G - b.h} width={b.w} height={b.h} className="cx-far-block" />
      ))}
      {FAR.lights.map((l, i) => (
        <rect
          key={i}
          x={l.x}
          y={l.y}
          width="4"
          height="5"
          rx="0.6"
          className="cx-twinkle"
          style={{ animationDelay: `${l.delay.toFixed(2)}s`, animationDuration: `${l.dur.toFixed(2)}s` } as CSSProperties}
        />
      ))}
    </g>
  )
}

/* ── Ground: section hatching like a technical drawing ─────────────────── */

const HATCH = Array.from({ length: 160 }, (_, i) => `M${i * 8 - 14} ${G + 14}L${i * 8} ${G}`).join('')

function Ground() {
  return (
    <g>
      <path d={HATCH} className="cx-ink cx-hatch" strokeWidth="0.7" />
      <path d={`M0 ${G}H1200`} className="cx-ink cx-strong" strokeWidth="1.4" />
      {/* Stack of beams under the jib, picked up by the crane */}
      <g className="cx-load" strokeWidth="1.8">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M707 ${G - 3 - i * 6}H745`} />
        ))}
      </g>
      {/* Site fences */}
      <path d={`M380 ${G}V${G - 14}M380 ${G - 10}H468M424 ${G}V${G - 14}M468 ${G}V${G - 14}M380 ${G - 4}H468`} className="cx-ink" strokeWidth="0.9" />
      <path d={`M860 ${G}V${G - 14}M860 ${G - 10}H948M904 ${G}V${G - 14}M948 ${G}V${G - 14}M860 ${G - 4}H948`} className="cx-ink" strokeWidth="0.9" />
    </g>
  )
}

/* ── The building going up ──────────────────────────────────────────────── */

const WINDOWS = (() => {
  const r = rng(5)
  return Array.from({ length: FLOORS }, () => COLS.slice(0, -1).map(() => ({ lit: r() < 0.7, delay: (r() * 0.9).toFixed(2) })))
})()

function Building() {
  return (
    <g>
      {/* Steel frame: columns and beam of each floor, drawn one after another */}
      {Array.from({ length: FLOORS }, (_, i) => {
        const k = i + 1
        const d = COLS.map((x) => `M${x} ${level(k - 1)}V${level(k)}`).join('') + `M${COLS[0] - 4} ${level(k)}H${COLS[COLS.length - 1] + 4}`
        const brace = `M${COLS[0]} ${level(k - 1)}L${COLS[1]} ${level(k)}M${COLS[3]} ${level(k)}L${COLS[4]} ${level(k - 1)}`
        return (
          <g key={k} className={`cx-frame-${k}`}>
            <path d={d} pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="1.5" />
            <path d={brace} pathLength={1} className="cx-ink cx-dash" strokeWidth="0.8" />
          </g>
        )
      })}
      {/* Cladding and windows, set after each floor; most windows light up at the end */}
      {Array.from({ length: FLOORS }, (_, i) => {
        const k = i + 1
        const y = level(k)
        return (
          <g key={k} className={`cx-slab-${k}`}>
            <rect x={COLS[0]} y={y} width={COLS[4] - COLS[0]} height={FH} className="cx-panel" />
            {COLS.slice(0, -1).map((x, j) => (
              <g key={x}>
                <rect x={x + 7} y={y + 6} width={26} height={11} rx="1" className="cx-glass" />
                {WINDOWS[i][j].lit && <rect x={x + 7} y={y + 6} width={26} height={11} rx="1" className="cx-lit" style={{ animationDelay: `${WINDOWS[i][j].delay}s` }} />}
              </g>
            ))}
          </g>
        )
      })}
      {/* Welding sparks travelling up with the frame */}
      <g className="cx-sparks-pos">
        <g transform={`translate(${COLS[3]} ${TOP})`}>
          <g className="cx-sparks">
            {Array.from({ length: 9 }, (_, i) => {
              const a = (-160 + i * 17.5) * (Math.PI / 180)
              const r0 = 3
              const r1 = 7 + (i % 3) * 3
              return (
                <path
                  key={i}
                  d={`M${(Math.cos(a) * r0).toFixed(2)} ${(Math.sin(a) * r0).toFixed(2)}L${(Math.cos(a) * r1).toFixed(2)} ${(Math.sin(a) * r1).toFixed(2)}`}
                />
              )
            })}
          </g>
          <circle r="2.2" className="cx-spark-core" />
        </g>
      </g>
      {/* Dimensions, drawn when the building is finished */}
      <g className="cx-dims">
        <path d={`M500 ${G}V${TOP}M496 ${G - 4}L504 ${G + 4}M496 ${TOP - 4}L504 ${TOP + 4}M494 ${G}H506M494 ${TOP}H506`} pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="0.9" />
        <path d={`M${COLS[4] + 8} ${TOP}H${COLS[4] + 40}M${COLS[4] + 24} ${TOP}l-5 -8h10Z`} pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="0.9" />
      </g>
      <g className="cx-dims-text cx-label">
        <text x="491" y={(G + TOP) / 2} transform={`rotate(-90 491 ${(G + TOP) / 2})`} textAnchor="middle">
          R+{FLOORS - 1}
        </text>
        <text x={COLS[4] + 44} y={TOP + 3}>
          +{(FLOORS * 3.06).toFixed(2).replace('.', ',')}
        </text>
      </g>
    </g>
  )
}

/* ── Tower crane ────────────────────────────────────────────────────────── */

const zigzag = (x0: number, x1: number, y0: number, y1: number, step: number, vertical: boolean) => {
  let d = ''
  if (vertical)
    for (let y = y0, i = 0; y < y1; y += step, i++)
      d += i % 2 ? `M${x1} ${y}L${x0} ${Math.min(y + step, y1)}` : `M${x0} ${y}L${x1} ${Math.min(y + step, y1)}`
  else
    for (let x = x0, i = 0; x < x1; x += step, i++)
      d += i % 2 ? `M${x} ${y1}L${Math.min(x + step, x1)} ${y0}` : `M${x} ${y0}L${Math.min(x + step, x1)} ${y1}`
  return d
}

const MX0 = 770
const MX1 = 784
const JY0 = 22
const JY1 = 30

function Crane() {
  return (
    <g>
      <g className="cx-ink cx-strong" strokeWidth="1.1">
        <path d={`M${MX0} ${JY1}V${G}M${MX1} ${JY1}V${G}${zigzag(MX0, MX1, JY1 + 4, G, 14, true)}`} />
        <path d={`M462 ${JY0}H${MX0}M462 ${JY1}H${MX0}M462 ${JY0}V${JY1}${zigzag(462, MX0, JY0, JY1, 14, false)}`} />
        <path d={`M${MX1} ${JY0}H866M${MX1} ${JY1}H866M866 ${JY0}V${JY1}`} />
        <path d={`M${MX0} ${JY1}L777 4L${MX1} ${JY1}M777 4L462 ${JY0}M777 4L866 ${JY0}`} strokeWidth="0.8" />
        <rect x="842" y={JY1} width="22" height="17" rx="1" className="cx-solid" />
        <rect x="752" y={JY1 + 2} width="16" height="12" rx="2" className="cx-solid" />
        <path d={`M760 ${G}H794`} strokeWidth="3" />
      </g>
      <circle cx="777" cy="4" r="2.3" className="cx-beacon" />
      {/* Trolley, cable and hook: pick a beam on the stack (x 726), set it on top of the building (x 600) */}
      <g className="cx-trolley">
        <rect x="720" y={JY1} width="12" height="4" rx="1" className="cx-ink cx-strong cx-solid" strokeWidth="1" />
        <path d={`M726 ${JY1 + 4}V${JY1 + 14}`} className="cx-ink cx-strong cx-cable" strokeWidth="0.9" />
        <g className="cx-hook">
          <path d={`M726 ${JY1 + 14}v3a2.6 2.6 0 1 1 -2.6 2.6`} className="cx-ink cx-strong" strokeWidth="1.1" />
          <g className="cx-beam">
            <path d={`M726 ${JY1 + 18}L710 ${JY1 + 26}M726 ${JY1 + 18}L742 ${JY1 + 26}`} className="cx-ink cx-strong" strokeWidth="0.7" />
            <path d={`M706 ${JY1 + 26}H746M706 ${JY1 + 32}H746M726 ${JY1 + 26}V${JY1 + 32}`} className="cx-load" strokeWidth="2" />
          </g>
        </g>
      </g>
    </g>
  )
}

/* ── Concrete mixer truck ───────────────────────────────────────────────── */

function Wheel({ cx }: { cx: number }) {
  return (
    <g transform={`translate(${cx} ${G - 7})`}>
      <circle r="7" className="cx-ink cx-solid cx-strong" strokeWidth="1.3" />
      {/* Spokes turn around the hub (local origin) */}
      <path d="M-4.5 0H4.5M0 -4.5V4.5" className="cx-ink cx-strong cx-wheel" strokeWidth="1" />
    </g>
  )
}

function Truck() {
  return (
    <g transform="translate(250 0)">
      <g className="cx-truck">
        <path d={`M0 ${G - 12}H112V${G - 20}H0Z`} className="cx-ink cx-solid cx-strong" strokeWidth="1.2" />
        <path d={`M86 ${G - 20}V${G - 44}H102L112 ${G - 30}V${G - 20}Z`} className="cx-ink cx-solid cx-strong" strokeWidth="1.2" />
        <path d={`M92 ${G - 40}H101L107 ${G - 31}H92Z`} className="cx-ink" strokeWidth="0.9" />
        <ellipse cx="44" cy={G - 38} rx="38" ry="17" className="cx-ink cx-solid cx-strong" strokeWidth="1.3" />
        <ellipse cx="44" cy={G - 38} rx="31" ry="11" pathLength={1} className="cx-drum" strokeWidth="2" />
        <path d={`M8 ${G - 20}L14 ${G - 30}M80 ${G - 20}L74 ${G - 30}M-2 ${G - 48}L6 ${G - 42}`} className="cx-ink cx-strong" strokeWidth="1.1" />
        <Wheel cx={18} />
        <Wheel cx={40} />
        <Wheel cx={96} />
      </g>
    </g>
  )
}

/* ── Drawing-board sides (large screens) ────────────────────────────────── */

function FloorPlan({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 260 240" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className="cx-board">
        <path d="M20 30H240V200H20Z" pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="2.2" />
        <path d="M130 30V120M20 120H96M118 120H240M180 120V200M70 120V200" pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="1.4" />
        <path d="M96 120A22 22 0 0 1 118 98M180 160A20 20 0 0 1 200 180" pathLength={1} className="cx-ink cx-dash" strokeWidth="0.8" />
        <path d="M20 14V24M130 14V24M240 14V24M6 30H14M6 120H14M6 200H14" pathLength={1} className="cx-ink cx-dash" strokeWidth="0.8" />
        <path d="M20 216H240M20 212V220M130 212V220M240 212V220" pathLength={1} className="cx-ink cx-dash" strokeWidth="0.8" />
      </g>
      <g className="cx-board-text cx-label">
        <text x="75" y="80" textAnchor="middle">SÉJOUR</text>
        <text x="185" y="80" textAnchor="middle">CUISINE</text>
        <text x="45" y="164" textAnchor="middle">SDB</text>
        <text x="125" y="164" textAnchor="middle">CHAMBRE</text>
        <text x="75" y="232" textAnchor="middle">5,50</text>
        <text x="185" y="232" textAnchor="middle">5,50</text>
        <text x="20" y="10" textAnchor="middle">A</text>
        <text x="130" y="10" textAnchor="middle">B</text>
        <text x="240" y="10" textAnchor="middle">C</text>
      </g>
    </svg>
  )
}

function Elevation({ className }: { className: string }) {
  const floors = 5
  return (
    <svg viewBox="0 0 280 245" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g className="cx-board cx-board-late">
        <path d="M50 220V40H200V220" pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="1.8" />
        <path d={Array.from({ length: floors }, (_, i) => `M50 ${220 - (i + 1) * 36}H200`).join('')} pathLength={1} className="cx-ink cx-dash" strokeWidth="1" />
        <path
          d={Array.from({ length: floors }, (_, i) => [62, 112, 162].map((x) => `M${x} ${220 - (i + 1) * 36 + 10}h26v16h-26Z`).join('')).join('')}
          pathLength={1}
          className="cx-ink cx-dash"
          strokeWidth="0.8"
        />
        <path d="M20 220H230" pathLength={1} className="cx-ink cx-strong cx-dash" strokeWidth="1.6" />
        <path d={Array.from({ length: floors + 1 }, (_, i) => `M206 ${220 - i * 36}H232M219 ${220 - i * 36}l-4 -6h8Z`).join('')} pathLength={1} className="cx-ink cx-dash" strokeWidth="0.8" />
      </g>
      <g className="cx-board-text cx-board-late cx-label">
        {Array.from({ length: floors + 1 }, (_, i) => (
          <text key={i} x="236" y={220 - i * 36 - 2}>
            {i === 0 ? '±0,00' : `+${(i * 3.06).toFixed(2).replace('.', ',')}`}
          </text>
        ))}
        <text x="125" y="238" textAnchor="middle">FAÇADE PRINCIPALE</text>
      </g>
    </svg>
  )
}
