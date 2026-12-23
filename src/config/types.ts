/**
 * Popcard — white-label configuration schema.
 *
 * Every piece of client-specific data lives in `business.ts` and follows this
 * shape. Components never hard-code client data: duplicate `business.ts`,
 * change the values, rebuild, and you have a new card.
 *
 * This file must stay free of browser APIs and asset imports: it is also
 * read at build time (see vite.config.ts) to generate `/contact.vcf`.
 */

/** Built-in icons for the service cards (see src/components/ServicesSection.tsx). */
export type ServiceIconId =
  | 'blueprint'
  | 'building'
  | 'coordination'
  | 'expertise'
  | 'control'
  | 'ruler'
  | 'calendar'
  | 'info'

export interface BrandTheme {
  /** Page background (very light). */
  background: string
  /** Soft tinted background for sections, tiles and icon circles. */
  soft: string
  /** Main colour: buttons, icons, accent text (must keep AA contrast on the background). */
  primary: string
  /** Darker shade of `primary`, for hover and gradients. */
  primaryDark: string
  /** Light decorative accent (never used for text). */
  rose: string
  /** Text colour for titles and body copy. */
  ink: string
  /** Optional: card and button surfaces (default white, for light themes). */
  surface?: string
  /** Optional: text and icons on `primary` buttons (default white). */
  onPrimary?: string
  /** Optional: secondary text colour. */
  muted?: string
  /** Optional: hairlines and card borders. */
  line?: string
  /** Optional: ornament colour (dividers, diamonds). */
  gold?: string
  /** Optional: `dark` for a dark background (browser UI, form controls). */
  scheme?: 'light' | 'dark'
}

export interface LogoConfig {
  /**
   * Path (in /public) to the official logo file, e.g. "/brand/logo.svg".
   * Leave undefined to use the built-in typographic logo.
   */
  src?: string
  /** Version of the logo for dark backgrounds, if different. */
  srcOnDark?: string
  /** Intrinsic size of `src` in px (reserves the space, no layout shift). */
  width?: number
  height?: number
  /** Text alternative. */
  alt: string
  /**
   * Typographic logo, used when no `src` is provided.
   * `overline` is an optional small italic line above the name (e.g. « L’Atelier »).
   */
  wordmark: { primary: string; secondary: string; overline?: string }
}

export interface ProfileConfig {
  /** Honorific shown before the name, e.g. "Maître". */
  honorific?: string
  firstName: string
  lastName: string
  role: string
  /** Optional qualification shown under the role, e.g. "Ingénieur d'état en Génie Civil". */
  qualification?: string
  /** Square portrait in /public (WebP recommended), shown as the avatar. */
  photo?: string
  /**
   * Same portrait as a JPEG path in /public, embedded in the vCard at build
   * time so the photo appears in the phone's contacts.
   */
  photoJpeg?: string
}

export interface ContactConfig {
  /**
   * Optional E.164 phone number used for calls, e.g. "+212661970550".
   * When empty, every "Appeler" button disappears and the card relies on `orderUrl`.
   */
  phone?: string
  /** Human-friendly display version. */
  phoneDisplay?: string
  /**
   * Optional WhatsApp number, digits only with country code, no "+" (wa.me format).
   * ⚠️ Must be confirmed with the client before going to production.
   */
  whatsapp?: string
  /**
   * Main "write to us / order" link when the shop takes orders by direct message
   * (e.g. https://ig.me/m/<handle> for an Instagram DM). Used by the floating
   * button, and by WhatsApp-style actions when no WhatsApp number is set.
   */
  orderUrl?: string
  /** Label of the order action, e.g. "Commander". */
  orderLabel?: string
  /** Optional second number (E.164 + display), printed on the card and in the vCard. */
  phone2?: string
  phone2Display?: string
  /** Optional: hidden everywhere when empty. */
  email?: string
  /** Optional: hidden everywhere when empty. */
  website?: string
  websiteDisplay?: string
  /**
   * Optional Google Maps link of the practice (a share.google or maps.app.goo.gl
   * link works). Used for "Itinéraire" buttons; shows the location section even
   * without a postal address.
   */
  mapsUrl?: string
  /**
   * Optional exact position (WGS 84, decimal degrees), given by the client.
   * When set, "Itinéraire" guides to this point and the vCard carries GEO.
   */
  geo?: { lat: number; lng: number }
  /** Optional: the address section, directions and vCard ADR are hidden when absent. */
  address?: {
    street: string
    /** Optional second line: building, floor, apartment (vCard extended address). */
    details?: string
    city: string
    country: string
    /** Optional postal code — leave empty rather than guessing. */
    postalCode?: string
  }
}

export interface ServiceItem {
  id: string
  title: string
  /** Short supporting line. Keep it factual, no invented claims. */
  description: string
  icon: ServiceIconId
  /** External link (e.g. an Instagram highlight). Otherwise the card opens WhatsApp. */
  link?: { url: string; label: string }
  /** Prefilled WhatsApp message, used when there is no `link`. */
  whatsappMessage?: string
}

export interface SocialLink {
  label: string
  url: string
  /** Pick from the built-in icon set (`whatsapp` = WhatsApp channel or chat link). */
  icon: 'instagram' | 'facebook' | 'whatsapp' | 'linkedin' | 'youtube' | 'tiktok' | 'link'
  /** Short handle shown on the printed card, e.g. "@2hs.etude". */
  handle?: string
}

export interface BusinessConfig {
  company: {
    name: string
    /** Optional full legal name (vCard ORG, PDF), e.g. "2HS ÉTUDE ET EXPERTISE S.A.R.L.". */
    legalName?: string
    /** One-line activity description. */
    activity: string
    slogan: string
    /** Short category line shown above the hero title. */
    eyebrow: string
  }
  logo: LogoConfig
  profile: ProfileConfig
  contact: ContactConfig
  theme: BrandTheme
  /** Services section. */
  categories: {
    eyebrow: string
    title: string
    subtitle: string
    items: ServiceItem[]
    /**
     * Optional closing card. Opens `url` when set (e.g. a WhatsApp channel),
     * else a WhatsApp chat with `whatsappMessage`.
     */
    cta?: { eyebrow: string; title: string; text: string; button: string; url?: string; whatsappMessage?: string }
  }
  /** Optional photo of the office (4:3 works best), shown in the location section. */
  office?: { src: string; alt: string; width: number; height: number }
  /** WhatsApp appointment action (used only when a WhatsApp number is set). */
  quote: {
    cta: string
    whatsappMessage: string
  }
  share: {
    /**
     * Canonical public URL used for the QR code and sharing. When empty, the
     * URL the page was opened from is used (recommended on Vercel).
     */
    canonicalUrl: string
    title: string
    text: string
  }
  social: SocialLink[]
  seo: {
    title: string
    description: string
  }
  popcard: {
    /** Show the discreet "Powered by Popcard" mention in the footer. */
    showBranding: boolean
    /** Optional link. Empty string renders plain text. */
    url: string
  }
}
