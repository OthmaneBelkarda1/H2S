import type { BusinessConfig } from './types'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  2HS ÉTUDE ET EXPERTISE S.A.R.L. — Bureau d’Études Techniques (BET), Témara
 *  All client data for this card lives here. See README.md › Personnalisation.
 *
 *  Sources : fiche « Le Bureau d’Études Techniques (BET) » communiquée par le
 *  client (dénomination, agrément, adresse, téléphone, e-mail), logo 2HS
 *  (source-photos/logo-2hs.png) et l’ancienne carte de visite de M. Faraji
 *  (source-photos/ancienne-carte-*.png) : nom, fonction, diplôme, activités.
 *  La dénomination ART’STRUK et l’ancien logo sont remplacés par 2HS.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const business: BusinessConfig = {
  company: {
    name: '2HS Étude et Expertise',
    legalName: '2HS ÉTUDE ET EXPERTISE S.A.R.L.',
    activity: 'BET agréé par l’État',
    slogan: 'Études techniques et coordination en génie civil et tous corps d’état. Agréé par l’État.',
    eyebrow: 'Bureau d’études techniques',
  },

  logo: {
    // Logo officiel 2HS redessiné en vectoriel (SVG) d’après source-photos/logo-2hs.png :
    // net à toutes les tailles. logo.png (2000 px, rendu du SVG) sert à la carte PDF
    // et à l’image de partage.
    src: '/brand/logo.svg',
    width: 974,
    height: 882,
    alt: '2HS Étude et Expertise',
    wordmark: { primary: '2HS', secondary: 'ÉTUDE ET EXPERTISE' },
  },

  profile: {
    firstName: 'Marwane',
    lastName: 'Faraji',
    role: 'Gérant',
    qualification: 'Ingénieur d’état en Génie Civil',
    // Pas de photo : le logo 2HS sert d’avatar.
  },

  contact: {
    phone: '+212640672927',
    phoneDisplay: '+212 6 40 67 29 27',
    // WhatsApp : même numéro (à confirmer avec le client).
    whatsapp: '212640672927',
    email: '2hsetude.projet@gmail.com',
    address: {
      street: 'Boulevard Docteur Abdelkrim El Khatib, Al Wifaq',
      details: 'Au-dessus du café Aboulfalah, 2ème étage, Appartement\u00a0N°4',
      city: 'Témara',
      country: 'Maroc',
    },
    // Pas de lien Google Maps fourni : l’itinéraire cherche l’adresse.
    // Ajouter ici le lien de l’épingle (maps.app.goo.gl/…) dès qu’il est communiqué.
  },

  // Couleurs du logo 2HS : bleu #2482C2 (bâtiments), jaune #FDDA20 (soleil).
  theme: {
    background: '#F5F8FC',
    soft: '#E4EEF8',
    primary: '#1D6FA8',
    primaryDark: '#155A8A',
    rose: '#FDDA20',
    ink: '#13212F',
    surface: '#FFFFFF',
    onPrimary: '#FFFFFF',
    muted: '#5A6B7C',
    line: '#D9E4EF',
    gold: '#F2C200',
    scheme: 'light',
  },

  // Activités reprises de l’ancienne carte (ART’STRUK → 2HS, et KONIEQ).
  categories: {
    eyebrow: 'Nos domaines',
    title: 'Études, coordination et contrôle.',
    subtitle: 'Génie civil, bâtiment et tous corps d’état.',
    items: [
      {
        id: 'projet',
        title: 'Parlons de votre projet',
        description: 'Bâtiment, villa, immeuble ou ouvrage : décrivez-nous votre projet sur WhatsApp.',
        icon: 'blueprint',
        whatsappMessage: 'Bonjour 2HS Étude et Expertise, je souhaite vous parler d’un projet.',
      },
      {
        id: 'etudes',
        title: 'Études techniques',
        description: 'Études en génie civil et tous corps d’état.',
        icon: 'building',
        whatsappMessage: 'Bonjour, je souhaite une étude technique pour mon projet.',
      },
      {
        id: 'coordination',
        title: 'Coordination',
        description: 'Coordination technique des corps d’état sur votre projet.',
        icon: 'coordination',
        whatsappMessage: 'Bonjour, je souhaite une mission de coordination pour mon projet.',
      },
      {
        id: 'expertise',
        title: 'Expertise',
        description: 'Expertise technique en bâtiment et génie civil.',
        icon: 'expertise',
        whatsappMessage: 'Bonjour, je souhaite une expertise technique.',
      },
      {
        id: 'controle',
        title: 'Contrôle technique KONIEQ',
        description: 'Bureau de contrôle technique bâtiment et génie civil.',
        icon: 'control',
        whatsappMessage: 'Bonjour, je souhaite un contrôle technique (KONIEQ).',
      },
    ],
    cta: {
      eyebrow: 'Agréé par l’État',
      title: 'Bureau d’études agréé par l’État',
      text: '2HS Étude et Expertise S.A.R.L., à Témara.',
      button: 'Écrire sur WhatsApp',
      whatsappMessage: 'Bonjour 2HS Étude et Expertise, je souhaite des informations.',
    },
  },

  quote: {
    cta: 'Contacter',
    whatsappMessage: 'Bonjour 2HS Étude et Expertise, je souhaite des informations.',
  },

  share: {
    // Final production URL (custom domain or *.vercel.app).
    // Leave empty to always use the URL the page is opened from.
    canonicalUrl: '',
    title: '2HS Étude et Expertise — Marwane Faraji',
    text: 'Carte de visite digitale de Marwane Faraji, gérant de 2HS Étude et Expertise, bureau d’études techniques agréé par l’État à Témara.',
  },

  social: [],

  seo: {
    title: '2HS Étude et Expertise — Bureau d’études techniques, Témara',
    description:
      '2HS Étude et Expertise S.A.R.L., bureau d’études techniques agréé par l’État à Témara : études et coordination en génie civil et tous corps d’état. Marwane Faraji, gérant, ingénieur d’état en génie civil.',
  },

  popcard: {
    showBranding: false,
    url: '',
  },
}

export default business
