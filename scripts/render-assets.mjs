/**
 * Popcard — regenerates the brand images from the config:
 *
 *   public/brand/og-image.jpg           (1200×630 — link preview on WhatsApp, Facebook, Instagram…)
 *   public/brand/apple-touch-icon.png   (180×180 — home-screen icon)
 *
 * Usage:   npm run render:assets
 *
 * Uses your installed Google Chrome (or set CHROME_PATH). Requires Node ≥ 22.6.
 */
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import business from '../src/config/business.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const brand = path.join(root, 'public', 'brand')
const CHROME =
  process.env.CHROME_PATH ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((p) => fs.existsSync(p))

if (!CHROME) throw new Error('Chrome not found — set CHROME_PATH')
fs.mkdirSync(brand, { recursive: true })

const browser = await chromium.launch({ executablePath: CHROME })
const page = await browser.newPage()

// 0. Vector logo → transparent PNG twin (2000 px wide), for the PDF card and the share image.
if (business.logo.src?.endsWith('.svg')) {
  const svg = fs.readFileSync(path.join(root, 'public', business.logo.src.replace(/^\//, '')), 'utf8')
  const W = 2000
  const H = Math.round((W * (business.logo.height ?? W)) / (business.logo.width ?? W))
  await page.setViewportSize({ width: W, height: H })
  await page.setContent(`<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="display:block;width:${W}px;height:${H}px"></body></html>`)
  await page.screenshot({ path: path.join(brand, business.logo.src.replace(/^\/brand\//, '').replace(/\.svg$/, '.png')), omitBackground: true })
  console.log('  ✓ logo.png (from logo.svg)')
}

const t = business.theme
const mark = fs.readFileSync(path.join(root, 'public', 'favicon.svg'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const font = (file) => fs.readFileSync(path.join(root, `node_modules/@fontsource/montserrat/files/${file}`)).toString('base64')
const fontFaces = [
  ['600', 'normal', 'montserrat-latin-600-normal.woff2'],
  ['800', 'normal', 'montserrat-latin-800-normal.woff2'],
]
  .map(([w, st, f]) => `@font-face{font-family:Montserrat;font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`)
  .join('')
const portraitFile = business.profile.photoJpeg && path.join(root, 'public', business.profile.photoJpeg)
const portrait =
  portraitFile && fs.existsSync(portraitFile) ? `data:image/jpeg;base64,${fs.readFileSync(portraitFile).toString('base64')}` : ''
const overline = business.logo.wordmark.overline ?? business.profile.honorific
// Bottom pill: phone number, else the first social handle.
const pill = business.contact.phoneDisplay ?? business.social[0]?.handle ?? business.social[0]?.label ?? ''
// The official logo (PNG twin of logo.src) when there is one, else the emblem without its square.
const logoFile = business.logo.src && path.join(root, 'public', business.logo.src.replace(/^\//, '').replace(/\.(webp|svg)$/, '.png'))
const bigMark =
  logoFile && fs.existsSync(logoFile)
    ? `<img src="data:image/png;base64,${fs.readFileSync(logoFile).toString('base64')}" style="width:300px;height:auto"/>`
    : mark.replace(/<rect[^>]*\/>/, '').replace('<svg ', '<svg width="300" height="300" ')

// 1. Open Graph image (link previews): name on the left, emblem or portrait on the right.
await page.setViewportSize({ width: 1200, height: 630 })
await page.setContent(`<html><head><style>${fontFaces}</style></head><body style="margin:0;font-family:'Segoe UI Variable Display','Segoe UI',Inter,Helvetica,sans-serif">
<div style="width:1200px;height:630px;position:relative;overflow:hidden;color:${t.ink};background:linear-gradient(135deg,${t.soft} 0%,${t.background} 70%)">
  <div style="position:absolute;left:-120px;top:-120px;width:420px;height:420px;border-radius:50%;background:${t.rose}22;filter:blur(60px)"></div>
  <div style="position:absolute;right:110px;top:115px;width:400px;height:400px;border-radius:50%;background:${t.surface ?? '#fff'};border:3px solid ${t.primaryDark};box-shadow:0 30px 80px -30px ${t.primary}66;display:grid;place-items:center;overflow:hidden">
    ${portrait ? `<img src="${portrait}" style="width:100%;height:100%;object-fit:cover"/>` : bigMark}
  </div>
  <div style="position:absolute;left:86px;top:${overline ? 105 : 120}px;font-size:17px;letter-spacing:.3em;color:${t.primary};font-weight:700;text-transform:uppercase">${esc(business.company.eyebrow)}</div>
  ${overline ? `<div style="position:absolute;left:84px;top:150px;font-family:Montserrat;font-size:40px;font-weight:600;color:${t.primary}">${esc(overline)}</div>` : ''}
  <div style="position:absolute;left:80px;top:${overline ? 200 : 175}px;font-family:Montserrat;font-size:118px;font-weight:800;line-height:1;color:${t.primary}">${esc(business.logo.wordmark.primary)}</div>
  <div style="position:absolute;left:88px;top:315px;font-size:24px;font-weight:700;letter-spacing:.5em;color:${t.primary}">${esc(business.logo.wordmark.secondary)}</div>
  <div style="position:absolute;left:86px;top:378px;font-family:Montserrat;font-size:32px;text-transform:uppercase;color:${t.ink}"><b style="font-weight:800">${esc(business.profile.lastName)}</b> <span style="font-weight:600">${esc(business.profile.firstName)}</span></div>
  <div style="position:absolute;left:86px;top:424px;width:600px;font-size:22px;line-height:1.4;color:${t.ink}b3">${esc([business.profile.role, business.profile.qualification].filter(Boolean).join(' · '))}</div>
  <div style="position:absolute;left:86px;bottom:70px;padding:12px 24px;border-radius:999px;background:${t.primary};color:${t.onPrimary ?? '#fff'};font-size:22px;font-weight:600">${esc(pill)}</div>
</div></body></html>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: path.join(brand, 'og-image.jpg'), type: 'jpeg', quality: 88 })
console.log('  ✓ og-image.jpg')

// 2. Apple touch icon (square, iOS applies its own rounding).
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<html><body style="margin:0">${mark.replace('<svg ', '<svg width="180" height="180" ').replace(/rx="\d+"/, 'rx="0"')}</body></html>`)
await page.screenshot({ path: path.join(brand, 'apple-touch-icon.png') })
console.log('  ✓ apple-touch-icon.png')

await browser.close()
