# 2HS Étude et Expertise — Carte de visite digitale NFC (Popcard)

Carte de visite NFC de **Marwane Faraji, gérant de 2HS ÉTUDE ET EXPERTISE S.A.R.L., bureau d’études techniques (BET) agréé par l’État à Témara**, construite sur la même base que les cartes L’Atelier Zénith, Caftan Lati et Maître Larbi Lotfi.
Site statique d'une seule page, simple et léger (React · TypeScript · Vite · Tailwind CSS 4 · Framer Motion), sans 3D, sans backend, prêt pour Vercel.

| | |
|---|---|
| Identité | Bleu & jaune, comme le logo 2HS (bleu #2482C2, soleil #FDDA20), fond clair et quadrillage « plan d’architecte ». Titres en Montserrat (police du logo), interface en Manrope / Inter |
| Contenu | Logo + nom (« FARAJI MARWANE », comme sur la carte imprimée), fonction et diplôme · actions (Enregistrer le contact, Appeler, WhatsApp, E-mail, Itinéraire) · domaines (études, coordination, expertise, contrôle KONIEQ) · adresse |

---

## 1. Développement

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # vérification des types + build de production dans dist/
npm run preview      # sert dist/ en local (test sur téléphone via l'IP du réseau local)
```

Node ≥ 22.6 requis.

### Structure

```
src/
  config/
    business.ts        ← TOUTES les données client (seul fichier à modifier)
    types.ts           ← schéma de configuration (documenté)
  components/
    Hero.tsx                   haut de page : logo 2HS, nom, fonction, diplôme, actions
    ContactActions.tsx         « Enregistrer le contact » + Appeler / WhatsApp / E-mail / Itinéraire
    ServicesSection.tsx        cartes « domaines » (ouvrent WhatsApp avec un message prérempli) + carte « Agréé par l’État »
    LocationSection.tsx        adresse, itinéraire Google Maps, copier l'adresse, numéro
    ShareModal.tsx · StickyContact.tsx
  lib/vcard.ts                 générateur vCard 3.0
  lib/cardPdf.ts               carte PDF 85,6 × 54 mm (recto), liens cliquables
scripts/render-assets.mjs      régénère l'image de partage et l'icône
```

---

## 2. Informations et choix du client

Sources : la fiche « Le Bureau d’Études Techniques (BET) » communiquée par le client, le logo 2HS (`source-photos/logo-2hs.png`) et l’ancienne carte de visite ART’STRUK / KONIEQ (`source-photos/ancienne-carte-recto.png`, `-verso.png`). Les fichiers de `source-photos/` ne sont pas publiés. Tout est dans `src/config/business.ts`.

- **Dénomination** : *ART’STRUK* est remplacé par **2HS ÉTUDE ET EXPERTISE S.A.R.L.** (nom légal dans la vCard et le PDF, « 2HS Étude et Expertise » à l’écran). L’ancien logo est remplacé par le logo 2HS.
- **Personne** : Marwane FARAJI, Gérant, Ingénieur d’état en Génie Civil (repris de l’ancienne carte).
- **Activités** : « Bureau d’études techniques et coordination en génie civil et tous corps d’état » (ancienne ligne ART’STRUK, désormais 2HS) et **KONIEQ**, « bureau de contrôle technique bâtiment et génie civil », conservé comme sur l’ancienne carte. *À confirmer : KONIEQ doit-il rester sur la carte 2HS ?* Pour le retirer, supprimer l’élément `controle` dans `categories.items`.
- **Téléphone** : +212 6 40 67 29 27 (fiche BET). Le 2e numéro de l’ancienne carte (+212 6 32 51 12 75) n’est pas repris. Pour l’ajouter : `contact.phone2` / `phone2Display`.
- **WhatsApp** : même numéro (à confirmer avec le client).
- **E-mail** : 2HSETUDE.PROJET@GMAIL.COM, écrit en minuscules (`2hsetude.projet@gmail.com`, même adresse : la casse ne compte pas dans un e-mail).
- **Adresse** : Boulevard Dr Abdelkrim El Khatib, Al Wifaq, Témara, au-dessus du café Aboulfalah, 2ème étage, Appartement N°4 (localisation confirmée par le client). La rue et le quartier sont le titre de la section ; le café, l’étage et l’appartement sont sur la ligne `details`.
- **Itinéraire** : position exacte communiquée par le client, latitude 33.9265625, longitude -6.928296875 (`contact.geo`). Le bouton guide jusqu’à ce point sur Google Maps, et la vCard contient le champ GEO. Un lien d’épingle Google Maps (`contact.mapsUrl`) serait prioritaire s’il est ajouté.
- **Logo** : le fichier reçu (`source-photos/logo-2hs.png`) ne fait que 250 × 236 px. Il a été **redessiné en vectoriel** (`public/brand/logo.svg`, 14 Ko, net à toutes les tailles) : immeubles et toits retracés en polygones à angles vifs, soleil en cercle parfait, arc de l’horizon en courbes, lettrage « 2HS » (Montserrat Bold) et « ETUDE ET EXPERTISE » (Montserrat Medium) en vrais contours de police, couleurs prélevées sur l’original. `logo.png` (2000 px, fond transparent) est rendu depuis le SVG par `npm run render:assets` et sert à la carte PDF et à l’image de partage. Le favicon reprend les immeubles et le soleil, en vectoriel. Si le client retrouve son fichier source (AI, PDF, SVG), le mettre à la place de `logo.svg` et relancer `npm run render:assets`.
- **Photo** : aucune. Le logo sert d’avatar. Pour ajouter un portrait : `profile.photo` (WebP) et `profile.photoJpeg` (vCard).
- **Site web, réseaux sociaux** : non renseignés. Ils apparaissent automatiquement dès qu’ils sont ajoutés (`contact.website`, `social`).

---

## 3. Personnalisation (white-label)

Tout ce qui est propre au client est dans **`src/config/business.ts`**. Les composants ne contiennent aucune donnée client en dur.

| Clé | Rôle |
|---|---|
| `company` | Nom affiché, `legalName` (vCard, PDF), activité, slogan, ligne au-dessus du titre (`eyebrow`) |
| `logo` | Fichier `src` (+ taille, texte alternatif). Sans fichier, emblème de secours (immeubles + soleil) et wordmark `2HS / ÉTUDE ET EXPERTISE` |
| `profile` | Prénom, nom, fonction (`role`), diplôme (`qualification`), `photo` / `photoJpeg` optionnels |
| `contact` | Téléphone (E.164 + affichage), 2e numéro, WhatsApp, e-mail, site, adresse (`street`, `details`, `city`, `country`), lien Google Maps (`mapsUrl`), position exacte (`geo`) |
| `theme` | Palette : `background`, `soft` (bleu pâle), `primary` (bleu, boutons et texte d’accent), `primaryDark`, `rose` (jaune du soleil, décor), `ink` (texte), `surface`, `onPrimary`, `muted`, `line`, `gold` (jaune des ornements) |
| `categories` | Cartes « domaines » : titre, description, icône (`blueprint`, `building`, `coordination`, `expertise`, `control`…), message WhatsApp ; carte finale `cta` |
| `quote` | Message WhatsApp prérempli |
| `share` | `canonicalUrl` (optionnel), titre/texte de partage |
| `social` | Réseaux sociaux (vide pour l’instant) |
| `seo` | Titre et description de la page |
| `popcard` | Mention « Powered by Popcard » |

**Contraste :** le bleu `primary` (#1D6FA8) est un peu plus foncé que celui du logo, pour que le texte reste lisible (contraste AA) sur fond clair. Le jaune ne sert qu’au décor. Le QR code reste noir sur blanc.

### Régénérer les images (couleurs, logo, nom)

```bash
npm run render:assets       # utilise Chrome installé
```

Produit `logo.png` (depuis `logo.svg`), `og-image.jpg` (aperçu de lien WhatsApp, Facebook, LinkedIn) et `apple-touch-icon.png` dans `public/brand/`.
Mettre aussi à jour `public/favicon.svg` si le logo change.

---

## 4. Déploiement sur Vercel

1. Pousser le projet sur un dépôt Git (GitHub/GitLab/Bitbucket).
2. vercel.com : **Add New → Project → Import**. Vite est détecté ; `vercel.json` définit déjà le build, le dossier de sortie, le cache et le type `text/vcard` de `/contact.vcf`.
3. Déployer. Optionnel : **Settings → Domains** pour un domaine personnalisé, puis renseigner `share.canonicalUrl`.

En ligne de commande : `npm i -g vercel && vercel --prod`.

La vCard est générée au build depuis `business.ts` (`dist/contact.vcf`) : nom, société (S.A.R.L.), fonction et diplôme, téléphone, e-mail, adresse complète.

---

## 5. Programmer la carte NFC

1. Cartes NTAG213/215/216 (compatibles iPhone et Android).
2. Application **NFC Tools** (iOS / Android).
3. **Écrire → Ajouter un enregistrement → URL/URI** → saisir l'**URL de production finale** (`https://…`).
4. Écrire, puis tester sur iPhone (lecture automatique dès l'iPhone XS, écran déverrouillé) et sur Android (NFC activé).
5. Optionnel : **verrouiller** la puce (irréversible), seulement après validation de l'URL finale.

Astuce : encoder une URL que vous maîtrisez dans la durée (domaine propre ou redirection) pour pouvoir changer la destination sans reprogrammer les cartes.

Le QR code du site (« Partager ») pointe vers la même URL, pour les téléphones sans NFC.

---

## 6. Choix techniques

- **Simple et rapide** : pas de 3D ni de WebGL. Le site s'affiche immédiatement, même sur un téléphone d'entrée de gamme.
- **Accessibilité** : `prefers-reduced-motion` respecté, toasts `aria-live`, modale de partage avec gestion du focus et Échap.
- **vCard** : version 3.0. Sur iOS, `/contact.vcf` ouvre la fiche native « Ajouter le contact » ; ailleurs, le fichier est téléchargé.
- **Animations** : à l’ouverture, le logo se construit (horizon, immeubles qui montent, soleil, toits, fenêtres, texte : `ui/AnimatedLogo.tsx`, pièces du logo dans `ui/logoParts.ts`, générées depuis `logo.svg`). En bas du haut de page, un chantier façon plan (`ConstructionBackdrop.tsx`, styles `construction.css`) : ville lointaine aux fenêtres qui s’allument, charpente qui monte étage par étage avec étincelles de soudure, grue qui pose une poutre, toupie à béton qui traverse, cotes du bâtiment ; sur grand écran, un plan et une façade se dessinent sur les côtés. CSS uniquement, en pause hors écran, immobile si « réduire les animations » est activé.
- **Carte PDF** : recto 85,6 × 54 mm à ~650 dpi, logo 2HS à gauche, nom, fonction, diplôme, téléphone, e-mail et ville à droite (liens cliquables), bandeau bleu et jaune en bas.
