/**
 * Fallback emblem, used only when no official logo file is configured
 * (business.logo.src): the 2HS motif simplified — three blue towers in front
 * of a yellow sun, on a horizon line — drawn on a 64×64 grid. The geometry is
 * exported so the PDF card (canvas) can draw the very same mark.
 */

export const MARK_VIEWBOX = '0 0 64 64'

/** Filled parts: [path, colour]. */
export const MARK_PARTS: [string, string][] = [
  // Sun, behind the towers
  ['M44 8a14 14 0 1 0 0.001 0Z', '#FDDA20'],
  // Towers (left, tall middle, right)
  ['M10 24L20 21V50H10Z', '#2482C2'],
  ['M23 12L33 9V50H23Z', '#2482C2'],
  ['M36 22L46 19V50H36Z', '#2482C2'],
  // Horizon line
  ['M4 54Q32 49 60 54Q32 51.6 4 54Z', '#4A5A72'],
]

export default function BrandMark({ className = '', size }: { className?: string; size?: number }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} width={size} height={size} aria-hidden>
      {MARK_PARTS.map(([d, fill]) => (
        <path key={d} d={d} fill={fill} />
      ))}
    </svg>
  )
}
