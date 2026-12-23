import type { BusinessConfig } from '../config/types'

export const telLink = (phone: string) => `tel:${phone}`
export const mailLink = (email: string, subject?: string) =>
  `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`

/**
 * Full postal address, or an empty string when no address is configured.
 * `withDetails` adds the building / floor / apartment line (for copying, not for map searches).
 */
export const fullAddress = (config: BusinessConfig, withDetails = true) => {
  const address = config.contact.address
  if (!address) return ''
  const { street, details, city, country, postalCode } = address
  return [withDetails ? details : '', street, [postalCode, city].filter(Boolean).join(' '), country].filter(Boolean).join(', ')
}

/** True when the practice can be located: a postal address or a Google Maps link. */
export const hasLocation = (config: BusinessConfig) => Boolean(config.contact.address || config.contact.mapsUrl || config.contact.geo)

/**
 * Directions to the office on Google Maps: the configured Maps link when there is
 * one, else the exact position (`geo`), else the street address (no invented
 * coordinates; the company name and floor / apartment line are left out, Maps
 * matches the street better).
 */
export const directionsLink = (config: BusinessConfig) => {
  const { mapsUrl, geo } = config.contact
  if (mapsUrl) return mapsUrl
  const destination = geo ? `${geo.lat},${geo.lng}` : fullAddress(config, false)
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}

/**
 * Link of a "write to us" action: a WhatsApp chat (with an optional prefilled
 * message) when a number is configured, else the order link (e.g. Instagram DM),
 * else the first social profile.
 */
export const messageLink = (config: BusinessConfig, message?: string) =>
  config.contact.whatsapp
    ? whatsappLink(config.contact.whatsapp, message)
    : (config.contact.orderUrl ?? config.social[0]?.url ?? '')

/** Name of the app a link opens, shown on service cards ("Instagram", "WhatsApp"…). */
export const linkPlatform = (url: string) => {
  if (/instagram\.com|ig\.me/.test(url)) return 'Instagram'
  if (/whatsapp\.com|wa\.me/.test(url)) return 'WhatsApp'
  if (/facebook\.com|fb\.me|m\.me/.test(url)) return 'Facebook'
  if (/google\.[^/]+\/maps|maps\.app\.goo\.gl/.test(url)) return 'Google Maps'
  return 'Voir'
}
