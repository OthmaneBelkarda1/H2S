import { m } from 'framer-motion'
import { Share2 } from 'lucide-react'
import business from '../config/business'
import AnimatedLogo from './ui/AnimatedLogo'
import BrandMark from './ui/BrandMark'
import { ConstructionPanorama, ConstructionSides } from './ConstructionBackdrop'
import ContactActions from './ContactActions'
import { EASE } from './ui/Reveal'

/** Top of the page: brand, the person behind it, short presentation and the contact actions. */
export default function Hero({ onShare }: { onShare: () => void }) {
  const { company, logo, profile } = business

  return (
    <header className="relative isolate overflow-hidden bg-[linear-gradient(180deg,var(--color-blush)_0%,var(--color-cream)_100%)]">
      {/* Decor: faint blueprint grid fading out, a blue glow, a yellow "sun" glow, drawing boards on large screens */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-pattern absolute inset-0 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_50%_20%,black,transparent_70%)]" />
        <div className="absolute -top-24 -left-24 size-72 rounded-full bg-berry/10 blur-3xl" />
        <div className="absolute top-20 -right-24 size-64 rounded-full bg-rose/25 blur-3xl" />
        <ConstructionSides />
      </div>

      <div className="container-x pt-[max(1rem,env(safe-area-inset-top))]">
        <nav className="relative z-10 flex items-center justify-between" aria-label="En-tête">
          <p className="eyebrow text-berry">{company.eyebrow}</p>
          <button
            type="button"
            onClick={onShare}
            aria-label="Partager la carte"
            className="pressable grid size-10 place-items-center rounded-full bg-surface text-berry shadow-[0_6px_18px_-8px_rgba(19,33,47,0.35)] ring-1 ring-line hover:ring-berry/40"
          >
            <Share2 size={17} strokeWidth={1.9} />
          </button>
        </nav>
      </div>

      {/* The construction site, right at the top: on screen as soon as the card opens */}
      <ConstructionPanorama className="-mt-3 h-[178px] w-full sm:h-[210px] lg:-mt-6 lg:h-[270px]" />

      <div className="container-x pb-9 lg:pb-14">
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto mt-4 flex max-w-[420px] flex-col items-center text-center lg:mt-6"
        >
          {logo.src ? (
            <h1 className="w-[min(13.5rem,62vw)]">
              {/* The SVG logo builds itself on open; logo.src stays the file used for PDF and sharing. */}
              <AnimatedLogo label={logo.alt} className="h-auto w-full" />
            </h1>
          ) : (
            <h1 className="flex flex-col items-center">
              <BrandMark className="h-auto w-[148px]" />
              <span className="mt-3 block font-logo text-[clamp(2.4rem,11vw,3.25rem)] leading-none font-extrabold text-berry">
                {logo.wordmark.primary}
              </span>
              <span className="mt-1.5 block pl-[0.3em] font-logo text-[12px] font-semibold tracking-[0.3em] text-berry">
                {logo.wordmark.secondary}
              </span>
            </h1>
          )}

          {/* The person, as on the printed card: LAST NAME in bold, first name in light. */}
          <div className="mt-5">
            <p className="font-logo text-[clamp(1.35rem,6.4vw,1.7rem)] leading-tight tracking-[0.01em] text-plum uppercase">
              <span className="font-extrabold">{profile.lastName}</span> <span className="font-semibold text-plum/80">{profile.firstName}</span>
            </p>
            <p className="mt-1 font-display text-[13.5px] font-bold tracking-[0.18em] text-berry uppercase">{profile.role}</p>
            {profile.qualification && <p className="mt-0.5 text-[14px] text-muted">{profile.qualification}</p>}
          </div>

          <span aria-hidden className="ornament mt-4">
            <span className="size-1.5 rounded-[2px] bg-gold" />
          </span>

          <p className="mt-3 max-w-[21rem] text-[14.5px] leading-relaxed text-muted text-balance">{company.slogan}</p>

          <div className="mt-6 w-full">
            <ContactActions />
          </div>
        </m.div>
      </div>
    </header>
  )
}
