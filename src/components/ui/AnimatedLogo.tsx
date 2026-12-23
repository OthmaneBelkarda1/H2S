import { useId } from 'react'
import { LOGO_2HS, LOGO_BUILDINGS, LOGO_COLORS, LOGO_SUN, LOGO_SWOOSH, LOGO_TAGLINE, LOGO_VIEWBOX } from './logoParts'

/**
 * The 2HS logo, inline, building itself once when the card opens:
 * the horizon draws out from the centre, the towers rise from the ground,
 * the sun rises behind them, the roofs settle, the windows appear, then the
 * name and the tagline. ~2 s, then still. Styles: src/components/construction.css.
 * With reduced motion it is shown finished at once.
 */
export default function AnimatedLogo({ label, className = '' }: { label: string; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const [vx, vy, vw, vh] = LOGO_VIEWBOX.split(' ').map(Number)
  // Everything above the horizon is clipped by it, so towers and sun rise "from the ground".
  const groundY = 141.5
  const towers = LOGO_BUILDINGS.filter((b) => b.top < 60)
  const roofs = LOGO_BUILDINGS.filter((b) => b.top >= 60 && b.bottom - b.top > 20)
  const windows = LOGO_BUILDINGS.filter((b) => b.bottom - b.top <= 20)

  return (
    <svg viewBox={LOGO_VIEWBOX} className={`lg-logo ${className}`} role="img" aria-label={label}>
      <defs>
        <mask id={`sun-${uid}`} maskUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh}>
          <path d={LOGO_SUN.shape} fill="#fff" stroke="#fff" strokeWidth={LOGO_SUN.grow * 2} />
        </mask>
        <clipPath id={`above-${uid}`}>
          <rect x={vx} y={vy - 40} width={vw} height={groundY - vy + 40} />
        </clipPath>
      </defs>

      <g clipPath={`url(#above-${uid})`}>
        {/* The mask moves with the sun, so the whole shape rises */}
        <g className="lg-sun" mask={`url(#sun-${uid})`}>
          <circle cx={LOGO_SUN.cx} cy={LOGO_SUN.cy} r={LOGO_SUN.r} fill={LOGO_COLORS.sun} />
        </g>
        {towers.map((b) => (
          <path key={b.d} className="lg-tower" d={b.d} fill={LOGO_COLORS.blue} fillRule="evenodd" />
        ))}
      </g>
      {roofs.map((b, i) => (
        <path key={b.d} className="lg-roof" style={{ animationDelay: `${0.95 + i * 0.12}s` }} d={b.d} fill={LOGO_COLORS.blue} fillRule="evenodd" />
      ))}
      {windows.map((b, i) => (
        <path key={b.d} className="lg-window" style={{ animationDelay: `${1.3 + i * 0.1}s` }} d={b.d} fill={LOGO_COLORS.blue} />
      ))}
      <path className="lg-swoosh" d={LOGO_SWOOSH} fill={LOGO_COLORS.swoosh} />
      <path className="lg-name" d={LOGO_2HS} fill={LOGO_COLORS.name} />
      <path className="lg-tagline" d={LOGO_TAGLINE} fill={LOGO_COLORS.tagline} />
    </svg>
  )
}
