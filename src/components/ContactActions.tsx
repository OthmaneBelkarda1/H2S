import { Globe, Mail, MapPin, Phone, ShoppingBag } from 'lucide-react'
import type { ReactNode } from 'react'
import business from '../config/business'
import { directionsLink, hasLocation, mailLink, telLink, whatsappLink } from '../lib/links'
import { BRAND_COLORS, GmailIcon, SocialIcon, WhatsAppIcon, isGmail } from './ui/icons'
import SaveContactButton from './SaveContactButton'

interface Action {
  label: string
  href: string
  icon: ReactNode
  external?: boolean
  ariaLabel: string
  /** Official app colour behind a white icon (WhatsApp, Instagram, Facebook). */
  brand?: string
  /** Full-colour app logo on a white disc (Gmail). */
  logo?: boolean
}

/**
 * Call and WhatsApp when configured (else the order link, e.g. Instagram DM);
 * then e-mail, website, directions and social links (max 5).
 */
export const quickActions = (): Action[] => {
  const { contact, social } = business
  const actions: Action[] = []
  if (contact.phone)
    actions.push({ label: 'Appeler', href: telLink(contact.phone), icon: <Phone size={17} strokeWidth={1.9} />, ariaLabel: `Appeler le ${contact.phoneDisplay ?? contact.phone}` })
  if (contact.whatsapp)
    actions.push({ label: 'WhatsApp', href: whatsappLink(contact.whatsapp), icon: <WhatsAppIcon size={19} />, external: true, ariaLabel: 'Écrire sur WhatsApp', brand: BRAND_COLORS.whatsapp })
  else if (contact.orderUrl)
    actions.push({ label: contact.orderLabel ?? 'Écrire', href: contact.orderUrl, icon: <ShoppingBag size={17} strokeWidth={1.9} />, external: true, ariaLabel: `${contact.orderLabel ?? 'Écrire'} par message` })
  if (contact.email)
    actions.push(
      isGmail(contact.email)
        ? { label: 'E-mail', href: mailLink(contact.email), icon: <GmailIcon size={19} />, logo: true, ariaLabel: `Envoyer un e-mail à ${contact.email}` }
        : { label: 'E-mail', href: mailLink(contact.email), icon: <Mail size={17} strokeWidth={1.9} />, ariaLabel: `Envoyer un e-mail à ${contact.email}` },
    )
  if (contact.website)
    actions.push({ label: 'Site web', href: contact.website, icon: <Globe size={17} strokeWidth={1.9} />, external: true, ariaLabel: `Site web ${contact.websiteDisplay ?? contact.website}` })
  if (hasLocation(business))
    actions.push({ label: 'Itinéraire', href: directionsLink(business), icon: <MapPin size={17} strokeWidth={1.9} />, external: true, ariaLabel: 'Itinéraire vers le bureau sur Google Maps' })
  for (const s of social)
    actions.push({ label: s.label, href: s.url, icon: <SocialIcon name={s.icon} size={18} />, external: true, ariaLabel: `Profil ${s.label}`, brand: BRAND_COLORS[s.icon] })
  return actions.slice(0, 5)
}

const COLS = ['grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5']

/** "Save contact" button + quick actions. Shown in the hero, above the fold. */
export default function ContactActions() {
  const actions = quickActions()
  // Five tiles share a narrow phone width: tighter gap, padding and label.
  const five = actions.length === 5
  return (
    <div id="contact-actions" className="rounded-[26px] bg-surface/90 p-2.5 shadow-[0_24px_50px_-24px_rgba(19,33,47,0.35)] ring-1 ring-line backdrop-blur">
      <SaveContactButton />

      <ul className={`mt-2.5 grid ${five ? 'gap-1.5' : 'gap-2'} ${COLS[actions.length - 1]}`}>
        {actions.map((action) => (
          <li key={action.label}>
            <a
              href={action.href}
              aria-label={action.ariaLabel}
              {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="pressable group flex h-[70px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-blush/70 hover:bg-blush"
            >
              <span
                style={action.brand ? { background: action.brand } : undefined}
                className={`grid size-9 place-items-center rounded-full transition-transform group-hover:-translate-y-0.5 ${
                  action.brand
                    ? 'text-white shadow-[0_4px_12px_-5px_rgba(0,0,0,0.35)]'
                    : action.logo
                      ? 'bg-white shadow-[0_4px_12px_-6px_rgba(0,0,0,0.25)] ring-1 ring-line'
                      : 'bg-surface text-berry ring-1 ring-line'
                }`}
              >
                {action.icon}
              </span>
              <span className={`font-semibold text-plum ${five ? 'text-[10.5px] tracking-[-0.01em] max-[359px]:text-[9.5px]' : 'text-[11px]'}`}>{action.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
