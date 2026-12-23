// Generates the bilingual multi-page site into the repo root.
// Run: node tools/build.mjs
import { mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from './vendor/marked.esm.js';
import yaml from './vendor/js-yaml.mjs';

// `node tools/build.mjs --drafts` also builds unpublished posts (local preview only, never commit that output)
const INCLUDE_DRAFTS = process.argv.includes('--drafts');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://gevithakunaratnam.ca';
const KEY = 'bf96f6c2-df22-4371-a191-958c660c935b';
// Link of the seller's guide (shown as a button on the ad page once it is set)
const GUIDE_URL = '';
import { createHash } from 'node:crypto';
const ASSET_V = (f) => createHash('md5').update(readFileSync(new URL('../' + f, import.meta.url))).digest('hex').slice(0, 8);
const LANGS = ['en', 'fr'];

const PAGES = {
  home:       { slug: { en: '', fr: '' } },
  about:      { slug: { en: 'about', fr: 'a-propos' } },
  buy:        { slug: { en: 'buy', fr: 'acheter' } },
  sell:       { slug: { en: 'sell', fr: 'vendre' } },
  commercial: { slug: { en: 'commercial', fr: 'commercial' } },
  valuation:  { slug: { en: 'valuation', fr: 'evaluation' } },
  contact:    { slug: { en: 'contact', fr: 'contact' } },
  testimonials: { slug: { en: 'testimonials', fr: 'temoignages' } },
  report:     { slug: { en: 'market-report', fr: 'rapport-marche' } },
  offer:      { slug: { en: 'free-evaluation', fr: 'evaluation-gratuite' } },
  privacy:    { slug: { en: 'privacy', fr: 'confidentialite' } },
  blog:       { slug: { en: 'blog', fr: 'blogue' } },
};

// Social links: paste the real page URLs here, then run `node tools/build.mjs`.
const SOCIAL = {
  facebook: 'https://www.facebook.com/gevitha.kunaratnam/',
  instagram: 'https://www.instagram.com/gevithakunaratnam/',
  linkedin: 'https://ca.linkedin.com/in/gevitha-kunaratnam-48060b24a',
  google: '',   // e.g. 'https://g.page/yourbusiness' (Google Business Profile). Empty = button hidden.
};
const SOCIAL_ORDER = ['facebook', 'instagram', 'linkedin', 'google'];
const SOCIAL_LABEL = {
  facebook: { en: 'Facebook', fr: 'Facebook' },
  instagram: { en: 'Instagram', fr: 'Instagram' },
  linkedin: { en: 'LinkedIn', fr: 'LinkedIn' },
  google: { en: 'Google', fr: 'Google' },
};
const ICON = {
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"/></svg>',
};
ICON.instagram = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>';
ICON.linkedin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>';
// WhatsApp click-to-chat: opens WhatsApp with a ready message. No script, nothing stored on this site.
// Change the number here (digits only, with country code) and rebuild.
const WHATSAPP = {
  number: '15145702152',
  text: {
    en: 'Hello Gevitha, I found your website and I would like to talk about real estate.',
    fr: 'Bonjour Gevitha, j’ai trouvé votre site et j’aimerais discuter d’immobilier.',
  },
};
ICON.phone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
const waLink = (l) => `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(WHATSAPP.text[l])}`;
const waLabel = (l) => (l === 'en' ? 'Chat on WhatsApp' : 'Discuter sur WhatsApp');
ICON.whatsapp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
const socialLinks = (l) => SOCIAL_ORDER.filter((k) => SOCIAL[k]).map((k) => {
  const label = SOCIAL_LABEL[k][l];
  return `<a class="social-link" href="${SOCIAL[k]}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}">${ICON[k]}<span>${label}</span></a>`;
}).join('');

// Photos live in assets/photos as <name>-520/-900 in .webp and .jpg
const ALT = {
  blacksuit: { en: 'Gevitha Kunaratnam, real estate broker in Laval, in a black blazer', fr: 'Gevitha Kunaratnam, courtière immobilière à Laval, en blazer noir' },
  'blue-chair': { en: 'Gevitha Kunaratnam smiling, seated, in a navy blazer', fr: 'Gevitha Kunaratnam souriante, assise, en blazer marine' },
  'green-sofa': { en: 'Gevitha Kunaratnam in a green suit, seated with her laptop and phone', fr: 'Gevitha Kunaratnam en tailleur vert, assise avec son ordinateur et son téléphone' },
  'on-phone': { en: 'Gevitha Kunaratnam smiling while on a phone call', fr: 'Gevitha Kunaratnam souriante au téléphone' },
};
const pic = (n, l, { cls = '', eager = false, decorative = false, sizes = '(max-width: 860px) 80vw, 400px' } = {}) => {
  const alt = decorative ? '' : ALT[n][l];
  const base = `/assets/photos/${n}`;
  return `<picture><source type="image/webp" srcset="${base}-520.webp 520w, ${base}-900.webp 900w" sizes="${sizes}"><img${cls ? ` class="${cls}"` : ''} src="${base}-900.jpg" srcset="${base}-520.jpg 520w, ${base}-900.jpg 900w" sizes="${sizes}" alt="${alt}" width="900" height="1350" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></picture>`;
};

const url = (l, id) => `/${l}/${PAGES[id].slug[l]}${PAGES[id].slug[l] ? '/' : ''}`;

const LABEL = {
  buy: { en: 'Buy', fr: 'Acheter' },
  sell: { en: 'Sell', fr: 'Vendre' },
  commercial: { en: 'Commercial', fr: 'Commercial' },
  about: { en: 'About', fr: 'À propos' },
  blog: { en: 'Blog', fr: 'Blogue' },
  valuation: { en: 'Home evaluation', fr: 'Évaluation de propriété' },
  testimonials: { en: 'Testimonials', fr: 'Témoignages' },
  report: { en: 'Market report', fr: 'Rapport du marché' },
  privacy: { en: 'Privacy and cookies', fr: 'Confidentialité et témoins' },
  contact: { en: 'Contact', fr: 'Contact' },
};
// Main menu: a short list. Evaluation and testimonials are reached from the page content and the footer.
const NAV = ['buy', 'sell', 'commercial', 'about', 'blog'].map((p) => [p, LABEL[p]]);

const T = {
  contactBtn: { en: 'Contact me', fr: 'Me contacter' },
  appt: { en: 'Get an appointment', fr: 'Prendre rendez-vous' },
  langs: { en: 'Languages spoken', fr: 'Langues parlées' },
  langList: { en: 'Tamil · French · English', fr: 'Tamoul · Français · Anglais' },
  indep: { en: 'Each RE/MAX office is independently owned and operated.', fr: 'Chaque bureau RE/MAX est détenu et exploité de façon indépendante.' },
  home: { en: 'Home', fr: 'Accueil' },
  explore: { en: 'Explore', fr: 'Explorer' },
  learn: { en: 'Learn more', fr: 'En savoir plus' },
  cell: { en: 'Cell', fr: 'Cell.' },
  office: { en: 'Office', fr: 'Bur.' },
  fax: { en: 'Fax', fr: 'Téléc.' },
  menu: { en: 'Menu', fr: 'Menu' },
};
const t = (k, l) => T[k][l];

/* ---------- shared chunks ---------- */

function head(l, id, title, desc, opts = {}) {
  const self = opts.canonical || url(l, id);
  const alts = opts.alternates || { en: url('en', id), fr: url('fr', id) };
  const ogImage = opts.image || '/assets/photos/blacksuit-900.jpg';
  const ogType = opts.ogType || 'website';
  const ld = opts.ld || {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Gevitha Kunaratnam',
    url: SITE + '/',
    image: SITE + '/assets/photos/blacksuit-900.jpg',
    telephone: '+1-514-570-2152',
    description: desc,
    knowsLanguage: ['en', 'fr', 'ta'],
    areaServed: { '@type': 'City', name: 'Laval, Quebec' },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '830, boul. Curé-Labelle',
      addressLocality: 'Laval',
      addressRegion: 'QC',
      postalCode: 'H7V 2V3',
      addressCountry: 'CA',
    },
    parentOrganization: { '@type': 'Organization', name: 'RE/MAX 2000 INC.' },
    sameAs: SOCIAL_ORDER.map((k) => SOCIAL[k]).filter(Boolean),
  };
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${opts.noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${SITE}${self}">
${Object.entries(alts).map(([k, p]) => `<link rel="alternate" hreflang="${k}" href="${SITE}${p}">`).join('\n')}
${alts.en && alts.fr ? `<link rel="alternate" hreflang="x-default" href="${SITE}/">` : ''}
<meta name="theme-color" content="#1d3557">
<link rel="alternate" type="application/rss+xml" title="${l === 'en' ? 'Blog' : 'Blogue'} · Gevitha Kunaratnam" href="/${l}/${BLOG_SLUG[l]}/feed.xml">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Gevitha Kunaratnam">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${self}">
<meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:locale" content="${l === 'fr' ? 'fr_CA' : 'en_CA'}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231d3557'/%3E%3Ctext x='32' y='43' font-family='Georgia,serif' font-size='34' font-weight='700' text-anchor='middle' fill='%23ffffff'%3EGK%3C/text%3E%3C/svg%3E">
<link rel="preload" href="/assets/fonts/newsreader-500-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/sourcesans3-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=${ASSET_V('style.css')}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
`;
}

function header(l, id, twinHref) {
  const other = l === 'en' ? 'fr' : 'en';
  const links = NAV.map(([p, label]) =>
    `<a href="${url(l, p)}"${p === id ? ' aria-current="page"' : ''}>${label[l]}</a>`).join('\n      ');
  return `<a class="skip-link" href="#main">${l === 'en' ? 'Skip to content' : 'Aller au contenu'}</a>
<header class="nav" id="top">
  <div class="wrap nav-inner">
    <a href="${url(l, 'home')}" class="brand">Gevitha <span>Kunaratnam</span></a>
    <nav class="links" id="links" aria-label="Main">
      ${links}
      <a class="nav-phone" href="tel:+15145702152" aria-label="${l === 'en' ? 'Call' : 'Appeler'} 514 570-2152">${ICON.phone}<span>514 570-2152</span></a>
      <a href="${url(l, 'contact')}" class="btn btn-sm"${id === 'contact' ? ' aria-current="page"' : ''}>${t('contactBtn', l)}</a>
      <a class="lang" href="${twinHref || url(other, id)}" hreflang="${other}" lang="${other}" data-lang="${other}" aria-label="${other === 'fr' ? 'Version française' : 'English version'}">${other.toUpperCase()}</a>
    </nav>
    <button class="burger" id="burger" aria-label="${t('menu', l)}" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</header>
`;
}

function chatLauncher(l) {
  const E = l === 'en';
  const x = (en, fr) => (E ? en : fr);
  return `<button class="chat-launch" type="button" aria-haspopup="dialog" aria-controls="chat-consent" aria-expanded="false" hidden><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span>${x('Chat with me', 'Discutons')}</span></button>
<div class="chat-consent" id="chat-consent" role="dialog" aria-labelledby="cc-t" hidden>
  <div class="cc-panel" data-cc="main">
    <svg class="cc-art" viewBox="0 0 150 96" aria-hidden="true"><circle cx="118" cy="6" r="62" fill="#c3d1a6"/><circle cx="62" cy="52" r="26" fill="#e3b574"/><circle cx="50" cy="40" r="3.2" fill="#7a4a28"/><circle cx="72" cy="35" r="2.8" fill="#7a4a28"/><circle cx="78" cy="62" r="3.4" fill="#7a4a28"/><circle cx="46" cy="64" r="2.6" fill="#7a4a28"/><circle cx="55" cy="50" r="2.6" fill="#16241d"/><circle cx="69" cy="50" r="2.6" fill="#16241d"/><path d="M56 59q6 6 12 0" fill="none" stroke="#16241d" stroke-width="2.2" stroke-linecap="round"/><circle cx="108" cy="58" r="22" fill="#d49a58"/><circle cx="99" cy="50" r="2.8" fill="#7a4a28"/><circle cx="116" cy="46" r="2.6" fill="#7a4a28"/><circle cx="118" cy="68" r="3" fill="#7a4a28"/><circle cx="103" cy="58" r="2.3" fill="#16241d"/><circle cx="115" cy="58" r="2.3" fill="#16241d"/><path d="M104 65q5 5 10 0" fill="none" stroke="#16241d" stroke-width="2" stroke-linecap="round"/></svg>
    <p class="cc-kicker">${x('Hello, it’s us…', 'Allo, c’est nous…')}</p>
    <h2 class="cc-title" id="cc-t">${x('About cookies', 'Parlons témoins')}</h2>
    <p>${x('This site sets no tracking cookies on its own. With your OK, we use the live chat (Tawk.to) and measure whether our Google ads work (Google Ads).', 'Ce site ne dépose aucun témoin de suivi de lui-même. Avec votre accord, nous utilisons le clavardage en direct (Tawk.to) et mesurons si nos publicités Google fonctionnent (Google Ads).')}</p>
    <div class="cc-why">
      <strong>${x('Why we ask', 'Pourquoi on vous demande')}</strong>
      <ul>
        <li>${x('Live chat with Gevitha (Tawk.to)', 'Clavardage en direct avec Gevitha (Tawk.to)')}</li>
        <li>${x('Measuring our Google ads (Google Ads)', 'Mesure de nos publicités Google (Google Ads)')}</li>
      </ul>
    </div>
    <p class="cc-more"><a href="${url(l, 'privacy')}">${x('Privacy notice', 'Avis de confidentialité')}</a></p>
    <div class="cc-actions">
      <button type="button" data-chat-no>${x('No thanks', 'Non merci')}</button>
      <button type="button" data-cc-open>${x('I choose', 'Je choisis')}</button>
      <button type="button" class="cc-primary" data-chat-ok>${x('Sounds good!', 'Ça me va !')}</button>
    </div>
  </div>
  <div class="cc-panel" data-cc="prefs" hidden>
    <h2 class="cc-title">${x('Your choices', 'Vos choix')}</h2>
    <p>${x('Pick what you are comfortable with. You can change your mind at any time with the chat button.', 'Choisissez ce qui vous convient. Vous pouvez changer d’avis en tout temps avec le bouton de clavardage.')}</p>
    <div class="cc-row">
      <div><b>${x('Essential', 'Essentiel')}</b><small>${x('Remembers your language and this choice for 30 days. No tracking.', 'Retient votre langue et ce choix pendant 30 jours. Aucun suivi.')}</small></div>
      <label class="cc-switch"><input type="checkbox" checked disabled aria-label="${x('Essential', 'Essentiel')}"><span></span></label>
    </div>
    <div class="cc-row">
      <div><b>${x('Live chat (Tawk.to)', 'Clavardage en direct (Tawk.to)')}</b><small>${x('Lets you write to Gevitha. Tawk.to receives your messages, IP address and the pages you view.', 'Vous permet d’écrire à Gevitha. Tawk.to reçoit vos messages, votre adresse IP et les pages consultées.')}</small></div>
      <label class="cc-switch"><input type="checkbox" data-cc-chat aria-label="${x('Live chat', 'Clavardage en direct')}"><span></span></label>
    </div>
    <div class="cc-row">
      <div><b>${x('Ad measurement (Google Ads)', 'Mesure publicitaire (Google Ads)')}</b><small>${x('Tells us whether a Google ad led to a form submission. Google receives your IP address and the pages you view.', 'Nous indique si une publicité Google a mené à l’envoi d’un formulaire. Google reçoit votre adresse IP et les pages consultées.')}</small></div>
      <label class="cc-switch"><input type="checkbox" data-cc-ads aria-label="${x('Ad measurement', 'Mesure publicitaire')}"><span></span></label>
    </div>
    <div class="cc-actions">
      <button type="button" data-cc-back>${x('Back', 'Retour')}</button>
      <button type="button" class="cc-primary" data-cc-save>${x('Save', 'Enregistrer')}</button>
    </div>
  </div>
</div>`;
}

function offerChrome(l, body) {
  const E = l === 'en';
  const other = E ? 'fr' : 'en';
  const top = `<header class="offer-top"><span class="brand">Gevitha <span>Kunaratnam</span></span><a class="lang" href="${url(other, 'offer')}" hreflang="${other}" lang="${other}" data-lang="${other}" aria-label="${other === 'fr' ? 'Version française' : 'English version'}">${other.toUpperCase()}</a></header>\n`;
  const foot = `<footer class="offer-foot">
  <p>Gevitha Kunaratnam · ${E ? 'Residential and commercial real estate broker' : 'Courtière immobilière résidentielle et commerciale'} · RE/MAX 2000 INC.</p>
  <p><a href="${url(l, 'privacy')}">${LABEL.privacy[l]}</a> · <button type="button" class="link-btn" data-cc-reopen>${E ? 'Cookie preferences' : 'Préférences de témoins'}</button></p>
</footer>
${chatLauncher(l)}
<script src="/script.js?v=${ASSET_V('script.js')}"></script>
</body>
</html>
`;
  return top + '<main id="main">\n' + body + '\n</main>\n' + foot;
}

function footer(l) {
  const foot = ['about', 'buy', 'sell', 'commercial', 'valuation', 'report', 'testimonials', 'blog', 'contact']
    .map((p) => {
      return `<li><a href="${url(l, p)}">${LABEL[p][l]}</a></li>`;
    }).join('');
  return `<footer class="footer">
  <div class="wrap foot-cols">
    <div>
      <p class="foot-brand">Gevitha <span>Kunaratnam</span></p>
      <p class="small">${l === 'en' ? 'Residential &amp; commercial real estate broker' : 'Courtière immobilière résidentielle et commerciale'}<br>RE/MAX 2000 INC.</p>
    </div>
    <div>
      <p class="foot-h">${t('explore', l)}</p>
      <ul class="foot-links">${foot}</ul>
    </div>
    <div>
      <p class="foot-h">Contact</p>
      <p class="small">830, boul. Curé-Labelle<br>Laval (Chomedey), Québec H7V 2V3<br>
      <a href="tel:+15145702152">514 570-2152</a> · <a href="tel:+14506822000">450 682-2000</a></p>
      <div class="social social-foot">${socialLinks(l)}</div>
    </div>
  </div>
  <div class="wrap foot-bottom">
    <p>© <span id="year">${new Date().getFullYear()}</span> Gevitha Kunaratnam · RE/MAX 2000 INC.</p>
    <p class="small">${t('indep', l)}</p>
    <p class="small"><a href="${url(l, 'privacy')}">${LABEL.privacy[l]}</a> · <button type="button" class="link-btn" data-cc-reopen>${l === 'en' ? 'Cookie preferences' : 'Préférences de témoins'}</button></p>
  </div>
</footer>
${chatLauncher(l)}
<nav class="mobile-bar" aria-label="${l === 'en' ? 'Quick contact' : 'Contact rapide'}">
  <a class="mb-call" href="tel:+15145702152">${ICON.phone}<span>${l === 'en' ? 'Call' : 'Appeler'}</span></a>
  <a class="mb-wa" href="${waLink(l)}" target="_blank" rel="noopener noreferrer">${ICON.whatsapp}<span>WhatsApp</span></a>
</nav>
<script src="/script.js?v=${ASSET_V('script.js')}"></script>
</body>
</html>
`;
}

function pageHero(l, h1, lead, crumb, photo) {
  return `<section class="page-hero${photo ? ' has-photo' : ''}">
  <div class="wrap">
    <div>
      <p class="crumbs"><a href="${url(l, 'home')}">${t('home', l)}</a> / ${crumb}</p>
      <h1>${h1}</h1>
      <p class="lead">${lead}</p>
    </div>${photo ? `
    <div class="page-hero-photo">${pic(photo, l, { decorative: true, sizes: '240px' })}</div>` : ''}
  </div>
</section>
`;
}

function ctaBand(l, title, text, btnLabel, target) {
  return `<section class="section valuation">
  <div class="wrap val-inner">
    <div><h2>${title}</h2><p>${text}</p></div>
    <a href="${url(l, target)}" class="btn btn-gold">${btnLabel}</a>
  </div>
</section>
`;
}

function contactInfo(l) {
  return `<address>
  <strong>RE/MAX 2000 INC.</strong><br>
  830, boul. Curé-Labelle<br>
  Laval (Chomedey), Québec H7V 2V3
</address>
<ul class="phones">
  <li><span>${t('cell', l)}</span> <a href="tel:+15145702152">514 570-2152</a></li>
  <li><span>WhatsApp</span> <a href="${waLink(l)}" target="_blank" rel="noopener noreferrer">${l === 'en' ? 'Send a message' : 'Envoyer un message'}</a></li>
  <li><span>${t('office', l)}</span> <a href="tel:+14506822000">450 682-2000</a></li>
  <li><span>${t('fax', l)}</span> 450 682-2242</li>
</ul>
<p><a class="textlink" href="https://www.google.com/maps/search/?api=1&amp;query=830+boul+Cur%C3%A9-Labelle+Laval+QC+H7V+2V3" target="_blank" rel="noopener">${l === 'en' ? 'View on Google Maps' : 'Voir sur Google Maps'}</a></p>`;
}

function form(l, kind) {
  const F = {
    name: { en: 'Name', fr: 'Nom' },
    email: { en: 'Email', fr: 'Courriel' },
    phone: { en: 'Phone', fr: 'Téléphone' },
    msg: { en: 'Message (optional)', fr: 'Message (facultatif)' },
    addr: { en: 'Property address', fr: 'Adresse de la propriété' },
    type: { en: 'Property type', fr: 'Type de propriété' },
    reason: { en: 'Reason for evaluation', fr: "Raison de l'évaluation" },
    consent: { en: 'I agree to be contacted about my request.', fr: "J'accepte d'être contactée au sujet de ma demande." },
    send: { en: kind === 'valuation' ? 'Request My Home Evaluation &amp; Selling Strategy' : 'Send', fr: kind === 'valuation' ? 'Demander mon évaluation et ma stratégie de vente' : 'Envoyer' },
  };
  const types = l === 'en'
    ? ['House', 'Condo', 'Plex (duplex, triplex…)', 'Commercial', 'Land', 'Other']
    : ['Maison', 'Condo', 'Plex (duplex, triplex…)', 'Commercial', 'Terrain', 'Autre'];
  const reasons = l === 'en'
    ? ['Planning to sell soon', 'Thinking about selling', 'Just curious', 'Refinancing or estate']
    : ['Je prévois vendre bientôt', 'Je songe à vendre', 'Simple curiosité', 'Refinancement ou succession'];
  const opts = (a) => a.map((o) => `<option>${o}</option>`).join('');
  const E = l === 'en';
  const L = (label, control) => `<label><span>${label}</span>${control}</label>`;
  const nameF = L(F.name[l], '<input type="text" name="name" required autocomplete="name">');
  const emailF = L(F.email[l], '<input type="email" name="email" required autocomplete="email">');
  const phoneF = L(F.phone[l], '<input type="tel" name="phone" autocomplete="tel">');
  const msgF = L(F.msg[l], '<textarea name="message" rows="4"></textarea>');
  const consentF = `<label class="check"><input type="checkbox" name="consent" required><span>${F.consent[l]}</span></label>`;
  const submit = `<button type="submit" class="btn">${F.send[l]}</button>`;
  if (kind === 'report') {
    const req = (x) => x + ' *';
    return `<form class="form js-form" action="https://api.web3forms.com/submit" method="POST"
  data-sending="${E ? 'Sending…' : 'Envoi…'}"
  data-ok="${E ? 'Thank you! Your request was sent. I will email you your neighbourhood market report.' : 'Merci ! Votre demande a été envoyée. Je vous enverrai par courriel le rapport du marché de votre quartier.'}"
  data-err="${E ? 'Something went wrong. Please call 514 570-2152.' : 'Une erreur est survenue. Veuillez appeler le 514 570-2152.'}">
  <input type="hidden" name="access_key" value="${KEY}">
  <input type="hidden" name="subject" value="Market report request from gevithakunaratnam.ca (${l.toUpperCase()})">
  <input type="hidden" name="from_name" value="gevithakunaratnam.ca">
  <input type="checkbox" name="botcheck" class="hp" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
  ${L(req(E ? 'Full name' : 'Nom complet'), '<input type="text" name="name" required autocomplete="name">')}
  ${L(req(E ? 'Email address' : 'Adresse courriel'), '<input type="email" name="email" required autocomplete="email">')}
  ${L(req(E ? 'City and neighbourhood, or postal code' : 'Ville et quartier ou code postal'), '<input type="text" name="area" required autocomplete="postal-code">')}
  ${L(E ? 'Phone number (optional)' : 'Numéro de téléphone (facultatif)', '<input type="tel" name="phone" autocomplete="tel">')}
  <label class="check"><input type="checkbox" name="consent" required><span>${E ? 'I would like to receive local real estate market reports by email from Gevitha Kunaratnam, real estate broker. I can unsubscribe at any time.' : 'Je souhaite recevoir par courriel les rapports du marché immobilier de mon secteur de la part de Gevitha Kunaratnam, courtière immobilière. Je peux me désabonner à tout moment.'}</span></label>
  <button type="submit" class="btn">${E ? 'Get my free report' : 'Recevoir mon rapport gratuit'}</button>
  <p class="note">${E ? 'Fields marked with an asterisk (*) are required.' : 'Les champs marqués d’un astérisque (*) sont obligatoires.'}</p>
  <p class="status" role="status"></p>
</form>`;
  }
  const isEval = kind === 'valuation';
  const okMsg = isEval
    ? (E ? 'Thank you! Your request was sent. I will contact you personally to talk about your home.' : 'Merci ! Votre demande a été envoyée. Je communiquerai personnellement avec vous au sujet de votre propriété.')
    : (E ? 'Thank you! Your message was sent.' : 'Merci ! Votre message a été envoyé.');
  // The evaluation form is three groups. Without JavaScript they all show as one long form;
  // script.js turns them into steps (Next / Back, progress, check before moving on).
  const stepAttrs = isEval
    ? ` data-steps data-next="${E ? 'Next' : 'Suivant'}" data-back="${E ? 'Back' : 'Retour'}" data-step-label="${E ? 'Step {n} of {t}: {name}' : 'Étape {n} de {t} : {name}'}"`
    : '';
  const groups = isEval ? `
  <fieldset data-step data-step-name="${E ? 'Your property' : 'Votre propriété'}">
    <legend>${E ? 'Your property' : 'Votre propriété'}</legend>
    ${L(F.addr[l], '<input type="text" name="address" required autocomplete="street-address">')}
    ${L(F.type[l], `<select name="property_type">${opts(types)}</select>`)}
    ${L(F.reason[l], `<select name="reason">${opts(reasons)}</select>`)}
  </fieldset>
  <fieldset data-step data-step-name="${E ? 'Your details' : 'Vos coordonnées'}">
    <legend>${E ? 'Your details' : 'Vos coordonnées'}</legend>
    ${nameF}
    ${emailF}
    ${phoneF}
  </fieldset>
  <fieldset data-step data-step-name="${E ? 'Anything to add?' : 'Autre chose à ajouter ?'}">
    <legend>${E ? 'Anything to add?' : 'Autre chose à ajouter ?'}</legend>
    ${msgF}
    ${consentF}
    ${submit}
  </fieldset>` : `
  ${nameF}
  ${emailF}
  ${phoneF}
  ${msgF}
  ${consentF}
  ${submit}`;
  return `<form class="form js-form" action="https://api.web3forms.com/submit" method="POST"${stepAttrs}
  data-sending="${E ? 'Sending…' : 'Envoi…'}"
  data-ok="${okMsg}"
  data-err="${E ? 'Something went wrong. Please call 514 570-2152.' : 'Une erreur est survenue. Veuillez appeler le 514 570-2152.'}">
  <input type="hidden" name="access_key" value="${KEY}">
  <input type="hidden" name="subject" value="${isEval ? 'Evaluation request' : 'New message'} from gevithakunaratnam.ca (${l.toUpperCase()})">
  <input type="hidden" name="from_name" value="gevithakunaratnam.ca">
  <input type="checkbox" name="botcheck" class="hp" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">${groups}
  <p class="status" role="status"></p>
</form>`;
}

function steps(items) {
  return `<ol class="steps">${items.map(([h, p]) => `<li><strong>${h}</strong>${p}</li>`).join('')}</ol>`;
}
function faq(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
}

/* ---------- RE/MAX programs (home page) ---------- */

const PROGRAMS = [
  {
    logo: 'tranquilli-t',
    ext: 'webp', // the original SVG embeds 27 raster images (360 KB); the WebP render is 16 KB
    name: 'Tranquilli-T',
    href: { en: 'https://www.remax-quebec.com/en/tranquilli-t', fr: 'https://www.remax-quebec.com/fr/tranquilli-t' },
    title: { en: 'Peace of mind assured', fr: 'La tranquillité d’esprit assurée' },
    text: {
      en: 'A protection offered at no extra charge by participating RE/MAX brokers on eligible residential transactions, including legal assistance.',
      fr: 'Une protection offerte sans frais supplémentaires par les courtiers RE/MAX participants pour les transactions résidentielles admissibles, incluant l’assistance juridique.',
    },
  },
  {
    logo: 'integri-t',
    name: 'Intégri-T',
    href: { en: 'https://www.remax-quebec.com/en/integri-t', fr: 'https://www.remax-quebec.com/fr/integri-t' },
    title: { en: 'A key solution against latent defects', fr: 'Une solution clé contre les vices cachés' },
    text: {
      en: 'A guarantee offered with GBQ that protects buyers against hidden defects for three years after the deed of purchase. It must be taken before signing at the notary.',
      fr: 'Une garantie offerte avec GBQ qui protège l’acheteur contre les vices cachés pendant trois ans après l’acte d’achat. Elle doit être souscrite avant la signature chez le notaire.',
    },
  },
  {
    logo: 'discounts',
    name: { en: 'My RE/MAX Discounts', fr: 'Mes rabais RE/MAX' },
    href: { en: 'https://www.remax-quebec.com/en/my-remax-discounts', fr: 'https://www.remax-quebec.com/fr/mes-rabais-remax' },
    title: { en: 'Exclusive discounts for RE/MAX clients', fr: 'Des rabais exclusifs pour les clients RE/MAX' },
    text: {
      en: 'With Mes rabais RE/MAX, save money with exclusive discounts from partner merchants.',
      fr: 'Avec Mes rabais RE/MAX, économisez grâce à des rabais exclusifs offerts par des marchands partenaires.',
    },
  },
];

function programs(l) {
  const E = l === 'en';
  const cards = PROGRAMS.map((p) => {
    const name = typeof p.name === 'string' ? p.name : p.name[l];
    return `<article class="program">
        <div class="program-logo"><img src="/assets/logos/${p.logo}-${l}.${p.ext || 'svg'}" alt="${name}" loading="lazy" decoding="async"></div>
        <div class="program-body">
          <h3>${p.title[l]}</h3>
          <p>${p.text[l]}</p>
          <a class="btn" href="${p.href[l]}" target="_blank" rel="noopener noreferrer">${t('learn', l)}<span class="sr-only"> ${name}</span></a>
        </div>
      </article>`;
  }).join('\n      ');
  return `<section class="section alt programs" id="programs">
  <div class="wrap programs-inner">
    <div class="programs-intro">
      <h2>${E ? 'My RE/MAX programs and protections' : 'Mes programmes et protections RE/MAX'}</h2>
      <p>${E ? 'Buying or selling a property is a pivotal moment in your life. As your broker at RE/MAX 2000, I can offer programs designed to bring extra protection and peace of mind to your transaction.' : 'Acheter ou vendre une propriété est un moment décisif de votre vie. Comme courtière chez RE/MAX 2000, je peux vous offrir des programmes conçus pour ajouter protection et tranquillité d’esprit à votre transaction.'}</p>
      <p class="small-note">${E ? 'Eligibility and conditions apply. See the official RE/MAX Québec page of each program for details.' : 'Des conditions d’admissibilité s’appliquent. Consultez la page officielle RE/MAX Québec de chaque programme pour les détails.'}</p>
      <a href="${url(l, 'contact')}" class="btn">${t('contactBtn', l)}</a>
    </div>
    <div class="program-list">
      ${cards}
    </div>
  </div>
</section>`;
}

/* ---------- bio (both versions are Gevitha's own texts, one per language) ---------- */

const BIO = {
  fr: [
    "Depuis toujours, j’ai été animée par le désir d’aider les gens, de bâtir des relations humaines authentiques et de contribuer positivement à leur qualité de vie. C’est cette passion qui m’a d’abord menée vers le domaine de la santé, où j’ai exercé pendant 10 ans comme hygiéniste dentaire.",
    "Cette expérience m’a permis de développer des qualités qui me définissent encore aujourd’hui : l’écoute, l’empathie, la rigueur, le souci du détail et, surtout, l’importance de bâtir des relations de confiance durables. Au fil des années, j’ai eu le privilège de fidéliser une clientèle qui revenait spécialement pour la qualité de mes services et mon approche personnalisée.",
    "Aujourd’hui, en tant que courtière immobilière résidentielle et commerciale chez RE/MAX 2000, je poursuis cette même mission, mais d’une manière différente : accompagner les gens dans leurs projets de vie et les aider à prendre des décisions importantes pour leur avenir et leur patrimoine.",
    "Je combine mon approche humaine avec une vision stratégique de l’immobilier, en accordant une grande importance à l’analyse du marché, à la négociation, au marketing et à la protection des intérêts de mes clients. Je crois qu’une transaction réussie repose autant sur une bonne stratégie que sur une relation de confiance et une communication transparente.",
    "Ma philosophie est simple : chaque projet immobilier mérite la même attention, la même rigueur et le même engagement que s’il s’agissait du mien ou de celui d’un membre de ma famille. Mes conseils et mes recommandations sont toujours guidés par la sincérité, l’honnêteté et le désir de vous aider à faire les meilleurs choix possibles.",
    "Passionnée par l’innovation, j’intègre également les nouvelles technologies et les outils d’intelligence artificielle à mon travail afin d’explorer des stratégies créatives, de mettre les propriétés en valeur et d’offrir un service moderne et personnalisé.",
    "Pour moi, l’immobilier va bien au-delà de l’achat ou de la vente d’une propriété. C’est avant tout une relation humaine, une responsabilité professionnelle et un engagement sincère envers la réussite de vos projets.",
  ],
  en: [
    "Helping people has always been a big part of who I am. I genuinely enjoy connecting with people, building relationships, and knowing that I can make a positive difference in their lives.",
    "Before starting my career in real estate, I spent 10 years working as a dental hygienist. During those years, I learned that providing great service goes beyond simply doing your job well. It’s about listening, understanding people’s needs, paying attention to the little details, and most importantly, earning their trust. I was fortunate to build lasting relationships with clients who continued coming back because they felt comfortable, valued, and well taken care of.",
    "Today, as a Residential and Commercial Real Estate Broker with RE/MAX 2000, I bring that same passion and dedication to real estate.",
    "Whether you’re buying your first home, selling a property, or making an investment, I understand that these are important decisions, both financially and personally. My goal is to make sure you feel informed, confident, and supported every step of the way.",
    "I believe in being honest, straightforward, and always putting my clients’ best interests first. I take the time to understand what matters most to you, and I combine that personal approach with market knowledge, strong negotiation skills, and thoughtful marketing strategies to help you achieve the best possible outcome.",
    "One thing I always believe in is treating my clients the way I would want my own family to be treated. If I wouldn’t recommend something to someone close to me, I wouldn’t recommend it to you either. Your trust means a lot to me, and I never take that responsibility lightly.",
    "I’m also someone who loves learning, exploring new ideas, and finding better ways to do things. That’s why I embrace technology, including artificial intelligence, to bring fresh ideas, creative marketing, and innovative solutions to my real estate business.",
    "At the end of the day, real estate is not just about properties or transactions. It’s about people, their goals, their families, and their future.",
    "And being part of that journey is what makes my work truly meaningful to me.",
  ],
};
// which paragraph is shown as the highlighted quote, and which two appear on the home page
const BIO_QUOTE = { fr: 4, en: 5 };
const BIO_HOME = { fr: [0, 6], en: [0, 7] };

/* ---------- testimonials (content comes from data/testimonials.json at runtime) ---------- */

function testimonialStrip(l) {
  const E = l === 'en';
  return `<section class="proof" id="clients-say" data-testimonials="featured" data-max="3" data-clamp="230" hidden>
  <div class="wrap">
    <h2>${E ? 'What clients say' : 'Ce que disent mes clients'}</h2>
    <div class="testimonial-grid" data-testimonial-list></div>
    <p><a class="textlink" href="${url(l, 'testimonials')}">${E ? 'Read all testimonials' : 'Lire tous les témoignages'}</a></p>
  </div>
</section>`;
}

/* ---------- blog (Markdown files in content/blog/<lang>/, edited with Pages CMS) ---------- */

const BLOG_SLUG = { en: 'blog', fr: 'blogue' };
const blogPath = (l, slug) => `/${l}/${BLOG_SLUG[l]}/${slug}/`;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// shorten text for <meta description> at a word boundary
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const fmtDate = (iso, l) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString(l === 'fr' ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const assetPath = (p) => (!p ? '' : /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p);

marked.use({
  gfm: true,
  renderer: {
    link({ href, title, tokens }) {
      const external = /^https?:\/\//i.test(href) && !href.startsWith(SITE);
      return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${this.parser.parseInline(tokens)}</a>`;
    },
    image({ href, title, text }) {
      return `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ''} loading="lazy" decoding="async">`;
    },
    heading({ tokens, depth }) {
      const d = Math.min(Math.max(depth, 2), 4); // the page title is the only h1
      return `<h${d}>${this.parser.parseInline(tokens)}</h${d}>\n`;
    },
  },
});

function parsePost(l, file) {
  const raw = readFileSync(join(ROOT, 'content', 'blog', l, file), 'utf8').replace(/^﻿/, '');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) { console.warn(`blog: skipped ${l}/${file} (no front matter)`); return null; }
  const fm = yaml.load(m[1]) || {};
  const date = fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date || '').slice(0, 10);
  if (!fm.title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.warn(`blog: skipped ${l}/${file} (needs a title and a date)`); return null; }
  const published = fm.published === true;
  if (!published && !INCLUDE_DRAFTS) return null;
  const body = m[2].trim();
  return {
    lang: l,
    slug: file.replace(/\.md$/, ''),
    title: String(fm.title),
    date,
    // the summary is plain text: drop Markdown marks (*, `, [text](url)) an author may have typed
    summary: String(fm.summary || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').replace(/\s+/g, ' ').trim(),
    image: assetPath(fm.image ? String(fm.image) : ''),
    imageAlt: String(fm.image_alt || ''),
    pair: fm.pair ? String(fm.pair).trim().toLowerCase() : '', // same word in the EN and FR post links them as translations
    published,
    html: marked.parse(body),
    minutes: Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200)),
  };
}

const POSTS = { en: [], fr: [] };
for (const l of LANGS) {
  const dir = join(ROOT, 'content', 'blog', l);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const p = parsePost(l, f);
    if (p) POSTS[l].push(p);
  }
  POSTS[l].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

// the same article in the other language, if both posts share the same "pair" word
const twinOf = (p) => {
  if (!p.pair) return undefined;
  return POSTS[p.lang === 'en' ? 'fr' : 'en'].find((x) => x.pair === p.pair);
};

function postCard(p, l, level = 3) {
  const E = l === 'en';
  const href = blogPath(l, p.slug);
  return `<article class="post-card">
      ${p.image ? `<a class="post-card-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"></a>` : ''}
      <div class="post-card-body">
        <p class="post-meta">${fmtDate(p.date, l)}${p.published ? '' : ` · <span class="draft-tag">${E ? 'Draft preview' : 'Aperçu du brouillon'}</span>`}</p>
        <h${level}><a href="${href}">${esc(p.title)}</a></h${level}>
        ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
        <a class="card-link" href="${href}">${E ? 'Read more' : 'Lire la suite'}<span class="sr-only">${E ? ': ' : ' : '}${esc(p.title)}</span></a>
      </div>
    </article>`;
}

function blogStrip(l) {
  const list = POSTS[l].slice(0, 3);
  if (!list.length) return '';
  const E = l === 'en';
  return `<section class="section alt" id="blog-latest">
  <div class="wrap">
    <h2 class="center">${E ? 'Latest articles' : 'Derniers articles'}</h2>
    <div class="post-grid">
      ${list.map((p) => postCard(p, l)).join('\n      ')}
    </div>
    <p class="center"><a class="textlink" href="${url(l, 'blog')}">${E ? 'All articles' : 'Tous les articles'}</a></p>
  </div>
</section>`;
}

function buildPost(p) {
  const l = p.lang, E = l === 'en', o = E ? 'fr' : 'en';
  const self = blogPath(l, p.slug);
  const tw = twinOf(p);
  const alternates = { [l]: self };
  if (tw) alternates[o] = blogPath(o, tw.slug);
  const image = p.image || '/assets/photos/blacksuit-900.jpg';
  const abs = (u) => (/^https?:/.test(u) ? u : SITE + u);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.summary || p.title,
    datePublished: p.date,
    dateModified: p.date,
    inLanguage: l,
    mainEntityOfPage: SITE + self,
    image: abs(image),
    author: { '@type': 'Person', name: 'Gevitha Kunaratnam', url: SITE + '/' },
  };
  const blogLabel = E ? 'Blog' : 'Blogue';
  const body = `<section class="page-hero">
  <div class="wrap">
    <div>
      <p class="crumbs"><a href="${url(l, 'home')}">${t('home', l)}</a> / <a href="${url(l, 'blog')}">${blogLabel}</a></p>
      <h1>${esc(p.title)}</h1>
      <p class="lead">${fmtDate(p.date, l)} · ${p.minutes} ${E ? 'min read' : 'min de lecture'}</p>
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap article">
    ${p.published ? '' : `<p class="draft-banner">${E ? 'Draft preview. This article is not published.' : 'Aperçu du brouillon. Cet article n’est pas publié.'}</p>`}
    ${p.image ? `<figure class="cover"><img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" decoding="async"></figure>` : ''}
    <div class="prose">
      ${p.html}
    </div>
    <p class="post-back"><a class="textlink" href="${url(l, 'blog')}">${E ? 'All articles' : 'Tous les articles'}</a></p>
  </div>
</section>
${ctaBand(l, E ? 'Have a question about your project?' : 'Une question sur votre projet ?', E ? 'Tell me what you need and I will follow up quickly.' : 'Dites-moi ce dont vous avez besoin et je vous répondrai rapidement.', t('contactBtn', l), 'contact')}`;
  const withSite = `${p.title} | Gevitha Kunaratnam`;
  const title = esc(withSite.length <= 70 ? withSite : p.title); // keep search-result titles from being cut off
  const html = head(l, 'blog', title, esc(clip(p.summary || p.title, 160)), { canonical: self, alternates, image, ogType: 'article', ld })
    + header(l, 'blog', tw ? blogPath(o, tw.slug) : url(o, 'blog')) + '<main id="main">\n' + body + '\n</main>\n' + footer(l);
  return { path: `${l}/${BLOG_SLUG[l]}/${p.slug}/index.html`, html };
}

/* ---------- page bodies ---------- */

const META = {
  home: {
    title: { en: 'Gevitha Kunaratnam | Real Estate Broker in Laval | RE/MAX 2000', fr: 'Gevitha Kunaratnam | Courtière immobilière à Laval | RE/MAX 2000' },
    desc: { en: 'Gevitha Kunaratnam, residential and commercial real estate broker at RE/MAX 2000 in Laval (Chomedey). Service in English, French and Tamil.', fr: 'Gevitha Kunaratnam, courtière immobilière résidentielle et commerciale chez RE/MAX 2000 à Laval (Chomedey). Service en français, anglais et tamoul.' },
  },
  about: {
    title: { en: 'About Gevitha Kunaratnam | Real Estate Broker, Laval', fr: 'À propos de Gevitha Kunaratnam | Courtière immobilière, Laval' },
    desc: { en: 'Meet Gevitha Kunaratnam: a former dental hygienist turned residential and commercial real estate broker at RE/MAX 2000. Service in English, French and Tamil.', fr: 'Faites connaissance avec Gevitha Kunaratnam, ancienne hygiéniste dentaire devenue courtière immobilière chez RE/MAX 2000. Service en français, anglais et tamoul.' },
  },
  buy: {
    title: { en: 'Buy a Home in Laval | Gevitha Kunaratnam, RE/MAX 2000', fr: 'Acheter une propriété à Laval | Gevitha Kunaratnam, RE/MAX 2000' },
    desc: { en: 'Buying a home in Laval? Get targeted search, visits, offer strategy and negotiation with broker Gevitha Kunaratnam.', fr: 'Acheter une propriété à Laval ? Recherche ciblée, visites, stratégie d’offre et négociation avec la courtière Gevitha Kunaratnam.' },
  },
  sell: {
    title: { en: 'Sell Your Property in Laval | Gevitha Kunaratnam, RE/MAX 2000', fr: 'Vendre votre propriété à Laval | Gevitha Kunaratnam, RE/MAX 2000' },
    desc: { en: 'Sell your Laval property with accurate pricing, professional marketing and clear guidance from broker Gevitha Kunaratnam.', fr: 'Vendez votre propriété à Laval avec un juste prix, une mise en marché professionnelle et un accompagnement clair avec la courtière Gevitha Kunaratnam.' },
  },
  commercial: {
    title: { en: 'Commercial Real Estate in Laval | Gevitha Kunaratnam', fr: 'Immobilier commercial à Laval | Gevitha Kunaratnam' },
    desc: { en: 'Buy, sell or lease commercial space and income properties in Laval with broker Gevitha Kunaratnam, RE/MAX 2000.', fr: 'Achetez, vendez ou louez un local commercial ou un immeuble à revenus à Laval avec la courtière Gevitha Kunaratnam, RE/MAX 2000.' },
  },
  valuation: {
    title: { en: 'Home Evaluation &amp; Selling Strategy in Laval | Gevitha Kunaratnam', fr: 'Évaluation de propriété et stratégie de vente | Gevitha Kunaratnam' },
    desc: { en: 'Get a personalized home evaluation and selling strategy: comparable sales, market analysis and a plan tailored to your timeline, from broker Gevitha Kunaratnam.', fr: 'Obtenez une évaluation personnalisée et une stratégie de vente : ventes comparables, analyse du marché et plan adapté à votre échéancier, avec la courtière Gevitha Kunaratnam.' },
  },
  contact: {
    title: { en: 'Contact Gevitha Kunaratnam | Real Estate Broker, Laval', fr: 'Contacter Gevitha Kunaratnam | Courtière immobilière, Laval' },
    desc: { en: 'Contact Gevitha Kunaratnam at RE/MAX 2000, 830 boul. Curé-Labelle, Laval. Call 514 570-2152 or send a message.', fr: 'Contactez Gevitha Kunaratnam chez RE/MAX 2000, 830 boul. Curé-Labelle, Laval. Appelez au 514 570-2152 ou envoyez un message.' },
  },
  privacy: {
    title: { en: 'Privacy and Cookies | Gevitha Kunaratnam', fr: 'Confidentialité et témoins | Gevitha Kunaratnam' },
    desc: { en: 'How this website handles your personal information: forms, live chat, cookies and your rights.', fr: 'Comment ce site traite vos renseignements personnels : formulaires, clavardage, témoins et vos droits.' },
  },
  offer: {
    title: { en: 'Free Home Evaluation | Gevitha Kunaratnam', fr: 'Évaluation gratuite de votre propriété | Gevitha Kunaratnam' },
    desc: { en: 'Request a free home evaluation based on recent sales, from broker Gevitha Kunaratnam.', fr: 'Demandez une évaluation gratuite de votre propriété, basée sur les ventes récentes, avec la courtière Gevitha Kunaratnam.' },
  },
  report: {
    title: { en: 'Free Neighbourhood Market Report | Gevitha Kunaratnam', fr: 'Rapport gratuit sur le marché de votre quartier | Gevitha Kunaratnam' },
    desc: { en: 'Get a free email report on the real estate market in your neighbourhood: recent sales and local trends, from broker Gevitha Kunaratnam, RE/MAX 2000.', fr: 'Recevez gratuitement par courriel un rapport sur le marché immobilier de votre quartier : propriétés vendues et tendances locales, par Gevitha Kunaratnam, RE/MAX 2000.' },
  },
  testimonials: {
    title: { en: 'Client Testimonials | Gevitha Kunaratnam, Real Estate Broker', fr: 'Témoignages de clients | Gevitha Kunaratnam, courtière immobilière' },
    desc: { en: 'Read what buyers and sellers say about working with real estate broker Gevitha Kunaratnam, RE/MAX 2000.', fr: 'Lisez ce que disent acheteurs et vendeurs au sujet de leur expérience avec la courtière immobilière Gevitha Kunaratnam, RE/MAX 2000.' },
  },
  blog: {
    title: { en: 'Blog | Gevitha Kunaratnam, Real Estate Broker', fr: 'Blogue | Gevitha Kunaratnam, courtière immobilière' },
    desc: { en: 'Articles and advice on buying, selling and investing in real estate, by broker Gevitha Kunaratnam.', fr: 'Articles et conseils pour acheter, vendre et investir en immobilier, par la courtière Gevitha Kunaratnam.' },
  },
};

function finalCta(l) {
  const E = l === 'en';
  const waIcon = ICON.whatsapp.replace('<svg ', '<svg class="ico" ');
  return `<section class="final-cta">
  <div class="wrap">
    <div>
      <h2>${E ? 'Let’s talk about your project' : 'Parlons de votre projet'}</h2>
      <p>${E ? 'Call me, message me on WhatsApp, or send a note. I will get back to you.' : 'Appelez-moi, écrivez-moi sur WhatsApp ou envoyez-moi un mot. Je vous reviendrai.'}</p>
    </div>
    <div class="cta">
      <a class="btn" href="tel:+15145702152">${E ? 'Call' : 'Appeler le'} 514 570-2152</a>
      <a class="btn btn-light" href="${waLink(l)}" target="_blank" rel="noopener noreferrer">${waIcon}WhatsApp</a>
      <a class="textlink-light" href="${url(l, 'contact')}">${E ? 'Send a message' : 'Envoyer un message'}</a>
    </div>
  </div>
</section>`;
}

const BODY = {
  home(l) {
    const E = l === 'en';
    const lines = E
      ? ['Honest advice.', 'A strategic mindset.', 'The same care I’d give my own family.']
      : ['Des conseils honnêtes.', 'Une vision stratégique.', 'Le même soin que j’offrirais à ma propre famille.'];
    const waIcon = ICON.whatsapp.replace('<svg ', '<svg class="ico" ');
    const callLabel = `${E ? 'Call' : 'Appeler le'} 514 570-2152`;
    const svc = (id, h, p, link) => `<li>
        <h3>${h}</h3>
        <div><p>${p}</p><a class="textlink" href="${url(l, id)}">${link}</a></div>
      </li>`;
    return `<section class="hero hero-v2">
  <div class="hero-photo">${pic('green-sofa', l, { eager: true, sizes: '(max-width: 860px) 100vw, 60vw' })}</div>
  <div class="wrap hero-inner">
    <div class="hero-text">
      <h1 class="statement">${lines.map((x) => `<span class="line">${x}</span>`).join(' ')}</h1>
      <p class="signature"><strong>Gevitha Kunaratnam</strong><span>${E ? 'Residential and commercial real estate broker, RE/MAX 2000' : 'Courtière immobilière résidentielle et commerciale, RE/MAX 2000'}</span></p>
      <p class="lang-line">${E ? 'I speak English, French and Tamil.' : 'Je parle français, anglais et tamoul.'}</p>
      <div class="cta">
        <a class="btn" href="tel:+15145702152">${callLabel}</a>
        <a class="btn btn-light" href="${waLink(l)}" target="_blank" rel="noopener noreferrer">${waIcon}${E ? 'Message me on WhatsApp' : 'M’écrire sur WhatsApp'}</a>
        <a class="textlink-light" href="${url(l, 'valuation')}">${E ? 'Get a free home evaluation' : 'Évaluation gratuite de ma propriété'}</a>
      </div>
    </div>
  </div>
</section>
${testimonialStrip(l)}
<section class="section services" id="services">
  <div class="wrap">
    <h2>${E ? 'How I can help' : 'Comment je peux vous aider'}</h2>
    <ul class="svc-list">
      ${svc('buy', E ? 'Buying a home' : 'Acheter une propriété', E ? 'Targeted search, visits, offer strategy and negotiation until you have the right home at the right price.' : 'Recherche ciblée, visites, stratégie d’offre et négociation jusqu’à la propriété idéale au bon prix.', E ? 'How buying works' : 'Comment se passe un achat')}
      ${svc('sell', E ? 'Selling your property' : 'Vendre votre propriété', E ? 'Accurate pricing, professional marketing and guidance through every step to sell with confidence.' : 'Établissement du juste prix, mise en marché professionnelle et accompagnement à chaque étape pour vendre en toute confiance.', E ? 'How selling works' : 'Comment se passe une vente')}
      ${svc('commercial', E ? 'Commercial real estate' : 'Immobilier commercial', E ? 'Buying, selling or leasing retail, office and industrial space, and income properties and investment opportunities.' : 'Achat, vente ou location de locaux commerciaux, de bureaux et industriels, d’immeubles à revenus et d’occasions de placement.', E ? 'Talk about a commercial project' : 'Parler d’un projet commercial')}
    </ul>
  </div>
</section>

<section class="eval-band" id="evaluation">
  <div class="wrap eval-inner">
    <div class="eval-text">
      <h2>${E ? 'What is your home worth?' : 'Quelle est la valeur de votre propriété ?'}</h2>
      <p>${E ? 'Enter the address and I will prepare a personalized evaluation and selling strategy. Free and without obligation.' : 'Entrez l’adresse et je préparerai une évaluation personnalisée et une stratégie de vente. Gratuit et sans engagement.'}</p>
      <form class="quick-eval" action="${url(l, 'valuation')}" method="get">
        <label><span>${E ? 'Property address' : 'Adresse de la propriété'}</span><input type="text" name="address" required autocomplete="street-address"></label>
        <button class="btn" type="submit">${E ? 'Find out what my home is worth' : 'Connaître la valeur de ma propriété'}</button>
      </form>
    </div>
    <div class="eval-photo">${pic('blue-chair', l, { sizes: '(max-width: 860px) 100vw, 460px' })}</div>
  </div>
</section>

<section class="section about-band" id="about">
  <div class="wrap about">
    <div>
      <h2>${E ? 'From passion to profession' : 'De la passion à la profession'}</h2>
      <div class="about-img">${pic('blacksuit', l, { sizes: '(max-width: 860px) 80vw, 380px' })}</div>
    </div>
    <div class="about-text">
      <p>${BIO[l][BIO_HOME[l][0]]}</p>
      <p>${BIO[l][BIO_HOME[l][1]]}</p>
      <p><a class="textlink" href="${url(l, 'about')}">${E ? 'More about me' : 'En savoir plus sur moi'}</a></p>
    </div>
  </div>
</section>

<section class="section report-band" id="market-report">
  <div class="wrap report-inner">
    <div class="report-copy">
    <div>
      <h2>${E ? 'What is happening in the real estate market in your area?' : 'Que se passe-t-il sur le marché immobilier dans votre secteur ?'}</h2>
      <p>${E ? 'Get a free email report on your neighbourhood: properties sold and local trends.' : 'Recevez gratuitement par courriel un rapport sur le marché immobilier de votre quartier : propriétés vendues et tendances locales.'}</p>
    </div>
    <a class="btn" href="${url(l, 'report')}">${E ? 'Get my free report' : 'Recevoir mon rapport gratuit'}</a>
    </div>
    <svg class="report-art" viewBox="0 0 360 220" role="img" aria-label="" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="358" height="218" rx="18" fill="#fff" stroke="var(--line)"/>
      <g stroke="var(--line)" stroke-width="1"><path d="M28 70H332M28 110H332M28 150H332"/></g>
      <path d="M46 150V117.76L69 98L92 117.76V150Z" fill="var(--sage)"/><path d="M112 150V106.6L135 80L158 106.6V150Z" fill="var(--sky)"/><path d="M178 150V95.44L201 62L224 95.44V150Z" fill="var(--sage)"/><path d="M244 150V84.28L267 44L290 84.28V150Z" fill="var(--sky)"/>
      <path d="M28 190H332" stroke="var(--navy)" stroke-width="2"/>
      <path d="M40 168C96 160 130 132 176 118S264 74 322 36" fill="none" stroke="var(--navy)" stroke-width="3.5" stroke-linecap="round"/>
      <g fill="var(--olive)"><circle cx="40" cy="168" r="6"/><circle cx="176" cy="118" r="6"/><circle cx="322" cy="36" r="6"/></g>
    </svg>
  </div>
</section>

${programs(l)}
${blogStrip(l)}
${finalCta(l)}`;
  },

  about(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'About Gevitha Kunaratnam' : 'À propos de Gevitha Kunaratnam', E ? 'From dental hygienist to real estate broker: a human approach with a strategic vision.' : 'De l’hygiène dentaire à l’immobilier : une approche humaine, une vision stratégique.', E ? 'About' : 'À propos')}
<section class="section">
  <div class="wrap about-page">
    ${pic('green-sofa', l, { cls: 'about-photo', sizes: '(max-width: 860px) 80vw, 380px' })}
    <div class="prose">
      <h2>${E ? 'About me' : 'À propos de moi'}</h2>
      ${BIO[l].map((p, i) => `<p${i === BIO_QUOTE[l] ? ' class="pullquote"' : ''}>${p}</p>`).join('\n      ')}
      <p class="langs-line">${t('langs', l)} <strong>${t('langList', l)}</strong></p>
      <p><a href="${url(l, 'contact')}" class="btn">${t('appt', l)}</a></p>
    </div>
  </div>
</section>`;
  },

  buy(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'Buy a home in Laval' : 'Acheter une propriété à Laval', E ? 'From your first budget conversation to the day you receive your keys.' : 'De la première discussion sur votre budget jusqu’à la remise des clés.', E ? 'Buy' : 'Acheter', 'blue-chair')}
<section class="section">
  <div class="wrap prose">
    <p>${E ? 'The right home is a mix of price, location and lifestyle. I help you define what matters, search the market in Laval and nearby areas, and negotiate so you buy with confidence.' : 'La bonne propriété est un équilibre entre prix, emplacement et mode de vie. Je vous aide à définir vos priorités, à explorer le marché de Laval et des environs, et à négocier pour acheter en toute confiance.'}</p>
    <h2>${E ? 'How buying works' : 'Le processus d’achat'}</h2>
    ${steps(E ? [
      ['Define your needs and budget', 'We talk about your goals, timeline and budget, and I recommend getting a mortgage pre-approval.'],
      ['Search and visits', 'I set up a targeted search, alert you to new listings and organise visits.'],
      ['Offer and negotiation', 'We prepare a promise to purchase and negotiate price and conditions.'],
      ['Inspection and financing', 'Building inspection, mortgage confirmation and other conditions are completed.'],
      ['Notary and keys', 'You sign at the notary’s office, pay the transfer duties (“welcome tax”) and receive your keys.'],
    ] : [
      ['Définir vos besoins et votre budget', 'Nous discutons de vos objectifs, de votre échéancier et de votre budget, et je recommande une préapprobation hypothécaire.'],
      ['Recherche et visites', 'Je mets en place une recherche ciblée, je vous avise des nouvelles inscriptions et j’organise les visites.'],
      ['Offre et négociation', 'Nous préparons une promesse d’achat et négocions le prix et les conditions.'],
      ['Inspection et financement', 'L’inspection du bâtiment, la confirmation du prêt et les autres conditions sont complétées.'],
      ['Notaire et remise des clés', 'Vous signez chez le notaire, payez les droits de mutation (« taxe de bienvenue ») et recevez vos clés.'],
    ])}
    <h2>${E ? 'Common questions' : 'Questions fréquentes'}</h2>
    ${faq(E ? [
      ['Do I need a mortgage pre-approval first?', 'It is strongly recommended. It confirms your budget and shows sellers you are serious.'],
      ['Is there a cost to work with a buyer’s broker?', 'Let’s discuss this during our first meeting so everything is clear from the start.'],
    ] : [
      ['Dois-je obtenir une préapprobation hypothécaire d’abord ?', 'C’est fortement recommandé. Elle confirme votre budget et montre aux vendeurs que vous êtes sérieux.'],
      ['Y a-t-il des frais pour travailler avec une courtière acheteur ?', 'Nous en discuterons lors de notre première rencontre afin que tout soit clair dès le départ.'],
    ])}
  </div>
</section>
${ctaBand(l, E ? 'Ready to start your search?' : 'Prêt à commencer votre recherche ?', E ? 'Tell me what you are looking for and I will take it from there.' : 'Dites-moi ce que vous cherchez et je m’occupe du reste.', t('contactBtn', l), 'contact')}`;
  },

  sell(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'Sell your property in Laval' : 'Vendre votre propriété à Laval', E ? 'Accurate pricing, strong marketing and clear guidance, so you sell with confidence.' : 'Un juste prix, une mise en marché solide et un accompagnement clair pour vendre en toute confiance.', E ? 'Sell' : 'Vendre', 'blacksuit')}
<section class="section">
  <div class="wrap prose">
    <p>${E ? 'A successful sale starts with the right price and a plan. I analyse your neighbourhood and recent sales, prepare your property for the market and manage offers so you get the best result.' : 'Une vente réussie commence par le bon prix et un plan. J’analyse votre quartier et les ventes récentes, je prépare votre propriété pour le marché et je gère les offres afin que vous obteniez le meilleur résultat.'}</p>
    <h2>${E ? 'How selling works' : 'Le processus de vente'}</h2>
    ${steps(E ? [
      ['Evaluation', 'A market-based estimate of your property’s value, free and with no obligation.'],
      ['Preparation and pricing', 'Advice on presentation and a pricing strategy that fits your goals and timeline.'],
      ['Marketing', 'Professional photos, a detailed listing and exposure to buyers and other brokers.'],
      ['Visits and offers', 'I coordinate showings, review every offer with you and negotiate on your behalf.'],
      ['Closing', 'We finalise conditions and you sign at the notary’s office.'],
    ] : [
      ['Évaluation', 'Une estimation de la valeur de votre propriété basée sur le marché, gratuite et sans engagement.'],
      ['Préparation et prix', 'Des conseils de présentation et une stratégie de prix adaptée à vos objectifs et à votre échéancier.'],
      ['Mise en marché', 'Photos professionnelles, fiche détaillée et visibilité auprès des acheteurs et des autres courtiers.'],
      ['Visites et offres', 'Je coordonne les visites, j’analyse chaque offre avec vous et je négocie en votre nom.'],
      ['Clôture', 'Nous finalisons les conditions et vous signez chez le notaire.'],
    ])}
    <h2>${E ? 'Common questions' : 'Questions fréquentes'}</h2>
    ${faq(E ? [
      ['How do I know what my property is worth?', 'Start with a free evaluation. I compare recent sales and current listings near you.'],
      ['When is the best time to sell?', 'It depends on your goals and your local market. We can review timing together.'],
    ] : [
      ['Comment connaître la valeur de ma propriété ?', 'Commencez par une évaluation gratuite. Je compare les ventes récentes et les inscriptions actuelles près de chez vous.'],
      ['Quel est le meilleur moment pour vendre ?', 'Cela dépend de vos objectifs et du marché local. Nous pouvons évaluer le moment ensemble.'],
    ])}
  </div>
</section>
${ctaBand(l, E ? 'Curious what your property is worth?' : 'Curieux de connaître la valeur de votre propriété ?', E ? 'Request a free evaluation. It takes two minutes.' : 'Demandez une évaluation gratuite. Cela prend deux minutes.', E ? 'Request an evaluation' : 'Demander une évaluation', 'valuation')}`;
  },

  commercial(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'Commercial real estate in Laval' : 'Immobilier commercial à Laval', E ? 'Support for business owners and investors who want to buy, sell or lease.' : 'Soutien aux propriétaires d’entreprise et aux investisseurs qui souhaitent acheter, vendre ou louer.', 'Commercial', 'green-sofa')}
<section class="section">
  <div class="wrap prose">
    <p>${E ? 'Whether you are moving your business, expanding or building an investment portfolio, you need a broker who understands both the numbers and the neighbourhood.' : 'Que vous déménagiez votre entreprise, que vous vous agrandissiez ou que vous bâtissiez un portefeuille de placements, vous avez besoin d’une courtière qui comprend à la fois les chiffres et le quartier.'}</p>
    <h2>${E ? 'What I help with' : 'Mes services'}</h2>
    <ul class="ticks">
      <li>${E ? 'Buying or selling retail, office and industrial space' : 'Achat ou vente de locaux commerciaux, de bureaux et industriels'}</li>
      <li>${E ? 'Leasing space for your business' : 'Location de locaux pour votre entreprise'}</li>
      <li>${E ? 'Income properties and investment opportunities' : 'Immeubles à revenus et occasions de placement'}</li>
      <li>${E ? 'Market analysis and negotiation of terms' : 'Analyse du marché et négociation des conditions'}</li>
    </ul>
    <h2>${E ? 'A clear approach' : 'Une approche claire'}</h2>
    ${steps(E ? [
      ['Understand your project', 'Goals, budget, location needs and timeline.'],
      ['Search or marketing', 'Targeted search for buyers and tenants, or professional marketing of your property.'],
      ['Analysis and negotiation', 'We review the numbers and negotiate the best terms.'],
      ['Closing', 'I coordinate with notaries, lenders and other professionals through to completion.'],
    ] : [
      ['Comprendre votre projet', 'Objectifs, budget, besoins d’emplacement et échéancier.'],
      ['Recherche ou mise en marché', 'Recherche ciblée pour acheteurs et locataires, ou mise en marché professionnelle de votre propriété.'],
      ['Analyse et négociation', 'Nous examinons les chiffres et négocions les meilleures conditions.'],
      ['Clôture', 'Je coordonne avec les notaires, les prêteurs et les autres professionnels jusqu’à la conclusion.'],
    ])}
  </div>
</section>
${ctaBand(l, E ? 'Talk about your commercial project' : 'Parlons de votre projet commercial', E ? 'Tell me what you need and I will follow up quickly.' : 'Dites-moi ce dont vous avez besoin et je vous répondrai rapidement.', t('contactBtn', l), 'contact')}`;
  },

  valuation(l) {
    const E = l === 'en';
    // English: Gevitha's own text. French: a translation for her to review.
    const how = E ? [
      ['Tell Me About Your Property', 'Complete the form with a few details about your home and your real estate goals.'],
      ['Receive a Personalized Market Analysis', 'I’ll review recent comparable sales, competing listings, current market conditions, and the unique features of your property to assess its potential market value.'],
      ['Explore Your Selling Strategy', 'Discover how strategic pricing, property presentation, targeted marketing, and the right timing can help position your home for a successful sale.'],
      ['Let’s Discuss Your Next Steps', 'I’ll personally contact you to discuss my findings, answer your questions, and explore a strategy tailored to your needs and timeline.'],
    ] : [
      ['Parlez-moi de votre propriété', 'Remplissez le formulaire avec quelques détails sur votre propriété et vos objectifs immobiliers.'],
      ['Recevez une analyse de marché personnalisée', 'J’examinerai les ventes comparables récentes, les propriétés concurrentes, les conditions actuelles du marché et les caractéristiques uniques de votre propriété afin d’évaluer sa valeur marchande potentielle.'],
      ['Découvrez votre stratégie de vente', 'Découvrez comment un prix stratégique, la mise en valeur de la propriété, un marketing ciblé et le bon moment peuvent positionner votre propriété pour une vente réussie.'],
      ['Discutons de la suite', 'Je communiquerai personnellement avec vous pour discuter de mes conclusions, répondre à vos questions et élaborer une stratégie adaptée à vos besoins et à votre échéancier.'],
    ];
    const badges = E
      ? ['Complimentary consultation', 'No obligation', 'Personalized professional guidance']
      : ['Consultation offerte', 'Sans engagement', 'Accompagnement professionnel personnalisé'];
    return `${pageHero(l, E ? 'Get Your Personalized Home Evaluation &amp; Selling Strategy' : 'Obtenez votre évaluation personnalisée et votre stratégie de vente', E ? 'A successful sale begins with the right strategy.' : 'Une vente réussie commence par la bonne stratégie.', E ? 'Evaluation' : 'Évaluation', 'on-phone')}
<section class="section">
  <div class="wrap contact">
    <div class="prose">
      <h2>${E ? 'Discover Your Home’s Value &amp; Selling Potential' : 'Découvrez la valeur de votre propriété et son potentiel de vente'}</h2>
      <p>${E ? 'Every property is unique, and determining its value is only the first step. My approach goes beyond a simple home evaluation to help you understand your property’s position in today’s market and how to maximize its selling potential.' : 'Chaque propriété est unique, et déterminer sa valeur n’est que la première étape. Mon approche va au-delà d’une simple évaluation : elle vous aide à comprendre la position de votre propriété dans le marché actuel et à maximiser son potentiel de vente.'}</p>
      <h2>${E ? 'How It Works' : 'Comment ça fonctionne'}</h2>
      ${steps(how)}
      <ul class="badges">${badges.map((b) => `<li>${b}</li>`).join('')}</ul>
    </div>
    ${form(l, 'valuation')}
  </div>
</section>`;
  },

  privacy(l) {
    const E = l === 'en';
    const body = E ? `
      <h2>Who is responsible</h2>
      <p>This website belongs to Gevitha Kunaratnam, residential and commercial real estate broker, RE/MAX 2000 INC., 830 boul. Curé-Labelle, Laval (Chomedey), Québec H7V 2V3. Gevitha Kunaratnam is the person responsible for the protection of personal information. You can reach her at 514 570-2152 or <a href="mailto:info@gevithakunaratnam.ca">info@gevithakunaratnam.ca</a>.</p>
      <h2>What I collect, and why</h2>
      <ul>
        <li><strong>Forms</strong> (contact, home evaluation, market report): your name, email, phone number, property address or neighbourhood, and your message. I use them to answer you, prepare your evaluation or send you the report you asked for.</li>
        <li><strong>Live chat</strong>: what you write in the chat and any details you give. The chat tool also records technical information, such as your IP address, approximate location, browser and the pages you view.</li>
        <li><strong>Language choice</strong>: the site remembers French or English on your device. This is not tracking.</li>
      </ul>
      <h2>Cookies</h2>
      <p>This site sets cookies only with your consent, given in the cookie notice: the live chat (Tawk.to) and advertising measurement (Google Ads), which tells me whether an ad led to a form submission. Your choice is remembered for 30 days. If you decline, none of them is loaded and nothing is stored. You can change your choice at any time with “Cookie preferences” at the bottom of each page. You can delete cookies at any time in your browser settings.</p>
      <h2>Emails about the market</h2>
      <p>I only send market reports and similar emails if you ticked the box on the report form. You can unsubscribe at any time by replying to an email or calling 514 570-2152.</p>
      <h2>Who else handles your information</h2>
      <p>I do not sell your information. To run the site I use service providers that may process it outside Québec or Canada, including in the United States: Web3Forms (delivers form messages to my email), Tawk.to (live chat), Google (Google Ads, advertising measurement) and GitHub (hosts the website and keeps ordinary server logs). Within the brokerage, RE/MAX 2000 INC. may need access to handle a file.</p>
      <h2>How long I keep it</h2>
      <p>I keep your information as long as needed for the reason you gave it, or as required by brokerage rules, then I delete or anonymize it.</p>
      <h2>How I protect your information</h2>
      <p>I limit access to your information to what is needed: Gevitha Kunaratnam and, when a file requires it, RE/MAX 2000 INC. The site is served over a secure connection (HTTPS). Form messages are delivered by the form provider to my email only. The live chat and advertising measurement load only with your consent. If an incident involving your information presents a risk of serious harm, I will notify you and the Commission d’accès à l’information du Québec, as the law requires.</p>
      <h2>Your rights</h2>
      <p>You can ask to see the information I hold about you, have it corrected or deleted, withdraw your consent, or receive your computerized information in a structured, commonly used format (portability), for yourself or to be sent to another organization.</p>
      <h2>Requests and complaints</h2>
      <p>Send your request or complaint to the person responsible, by phone at 514 570-2152, by email at <a href="mailto:info@gevithakunaratnam.ca">info@gevithakunaratnam.ca</a> or through the <a href="${url(l, 'contact')}">contact page</a>. I will answer in writing within 30 days. If you are not satisfied, you can complain to the Commission d’accès à l’information du Québec.</p>
      <p class="small">Last updated: December 23, 2026.</p>` : `
      <h2>Qui est responsable</h2>
      <p>Ce site appartient à Gevitha Kunaratnam, courtière immobilière résidentielle et commerciale, RE/MAX 2000 INC., 830, boul. Curé-Labelle, Laval (Chomedey), Québec H7V 2V3. Gevitha Kunaratnam est la personne responsable de la protection des renseignements personnels. Vous pouvez la joindre au 514 570-2152 ou à <a href="mailto:info@gevithakunaratnam.ca">info@gevithakunaratnam.ca</a>.</p>
      <h2>Ce que je recueille, et pourquoi</h2>
      <ul>
        <li><strong>Formulaires</strong> (contact, évaluation de propriété, rapport du marché) : votre nom, courriel, numéro de téléphone, adresse de la propriété ou quartier, et votre message. Je les utilise pour vous répondre, préparer votre évaluation ou vous envoyer le rapport demandé.</li>
        <li><strong>Clavardage</strong> : ce que vous écrivez dans le clavardage et les renseignements que vous donnez. L’outil enregistre aussi des données techniques, comme votre adresse IP, votre position approximative, votre navigateur et les pages consultées.</li>
        <li><strong>Choix de langue</strong> : le site retient le français ou l’anglais sur votre appareil. Ce n’est pas du suivi.</li>
      </ul>
      <h2>Témoins (cookies)</h2>
      <p>Ce site dépose des témoins seulement avec votre consentement, donné dans l’avis de témoins : le clavardage (Tawk.to) et la mesure publicitaire (Google Ads), qui m’indique si une publicité a mené à l’envoi d’un formulaire. Votre choix est retenu pendant 30 jours. Si vous refusez, aucun n’est chargé et rien n’est enregistré. Vous pouvez changer votre choix en tout temps avec « Préférences de témoins », au bas de chaque page. Vous pouvez supprimer les témoins en tout temps dans les paramètres de votre navigateur.</p>
      <h2>Courriels sur le marché</h2>
      <p>J’envoie des rapports du marché et des courriels semblables seulement si vous avez coché la case du formulaire de rapport. Vous pouvez vous désabonner en tout temps en répondant à un courriel ou en appelant le 514 570-2152.</p>
      <h2>Qui d’autre traite vos renseignements</h2>
      <p>Je ne vends pas vos renseignements. Pour faire fonctionner le site, j’utilise des fournisseurs qui peuvent les traiter à l’extérieur du Québec ou du Canada, notamment aux États-Unis : Web3Forms (transmet les messages des formulaires à mon courriel), Tawk.to (clavardage), Google (Google Ads, mesure publicitaire) et GitHub (héberge le site et conserve les journaux habituels du serveur). Au sein du courtier, RE/MAX 2000 INC. peut avoir accès à un dossier au besoin.</p>
      <h2>Durée de conservation</h2>
      <p>Je conserve vos renseignements aussi longtemps que nécessaire pour la raison pour laquelle vous les avez fournis, ou selon les règles du courtage, puis je les détruis ou les anonymise.</p>
      <h2>Comment je protège vos renseignements</h2>
      <p>Je limite l’accès à vos renseignements à ce qui est nécessaire : Gevitha Kunaratnam et, lorsqu’un dossier l’exige, RE/MAX 2000 INC. Le site est servi par une connexion sécurisée (HTTPS). Les messages des formulaires sont transmis par le fournisseur de formulaires à mon courriel seulement. Le clavardage et la mesure publicitaire ne se chargent qu’avec votre consentement. Si un incident touchant vos renseignements présente un risque de préjudice sérieux, je vous en aviserai, ainsi que la Commission d’accès à l’information du Québec, comme la loi l’exige.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander à consulter les renseignements que je détiens sur vous, les faire corriger ou supprimer, retirer votre consentement, ou recevoir vos renseignements informatisés dans un format technologique structuré et couramment utilisé (portabilité), pour vous ou pour qu’ils soient transmis à une autre organisation.</p>
      <h2>Demandes et plaintes</h2>
      <p>Envoyez votre demande ou votre plainte à la personne responsable, par téléphone au 514 570-2152, par courriel à <a href="mailto:info@gevithakunaratnam.ca">info@gevithakunaratnam.ca</a> ou par la <a href="${url(l, 'contact')}">page de contact</a>. Je répondrai par écrit dans un délai de 30 jours. Si vous n’êtes pas satisfait, vous pouvez porter plainte à la Commission d’accès à l’information du Québec.</p>
      <p class="small">Dernière mise à jour : 23 décembre 2026.</p>`;
    return `${pageHero(l, LABEL.privacy[l], E ? 'How this website handles your personal information.' : 'Comment ce site traite vos renseignements personnels.', LABEL.privacy[l])}
<section class="section">
  <div class="wrap"><div class="prose">${body}
  </div></div>
</section>`;
  },

  offer(l) {
    const E = l === 'en';
    const x = (en, fr) => (E ? en : fr);
    const guide = GUIDE_URL
      ? `<a class="btn offer-guide" href="${GUIDE_URL}" target="_blank" rel="noopener noreferrer">${x('Download the seller’s guide', 'Télécharger le guide du vendeur')}</a>`
      : '';
    return `<div class="offer" data-offer-page data-step-text="${x('Step {n} of 2', 'Étape {n} sur 2')}">
  <div class="offer-progress" aria-live="polite">
    <div class="offer-progress-row"><span data-offer-label>${x('Step 1 of 2', 'Étape 1 sur 2')}</span><span data-offer-pct>50%</span></div>
    <div class="offer-bar"><span data-offer-fill style="width:50%"></span></div>
  </div>

  <div data-offer-step="1">
    <p class="offer-badge"><span aria-hidden="true">★</span> ${x('Rated 5 stars by clients', 'Évaluée 5 étoiles par ses clients')}</p>
    <h1>${x('What is your home really worth?', 'Combien vaut vraiment votre propriété ?')}</h1>
    <p class="offer-lead">${x('Get a free evaluation based on recent sales in your neighbourhood, plus advice to sell at the right price.', 'Obtenez une évaluation gratuite, basée sur les ventes récentes de votre quartier, et des conseils pour vendre au juste prix.')}</p>
    <form class="offer-form js-form" action="https://api.web3forms.com/submit" method="POST" data-offer
      data-sending="${x('Sending…', 'Envoi…')}"
      data-ok="${x('Request received.', 'Demande reçue.')}"
      data-err="${x('Something went wrong. Please call 514 570-2152.', 'Une erreur est survenue. Veuillez appeler le 514 570-2152.')}">
      <input type="hidden" name="access_key" value="${KEY}">
      <input type="hidden" name="subject" value="Free evaluation request (ad page) from gevithakunaratnam.ca (${l.toUpperCase()})">
      <input type="hidden" name="from_name" value="gevithakunaratnam.ca">
      <input type="hidden" name="source" value="Free evaluation ad page">
      <input type="checkbox" name="botcheck" class="hp" style="display:none" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label><span>${x('Property address', 'Adresse de la propriété')}</span><input type="text" name="address" required autocomplete="street-address" placeholder="${x('123 Main Street', '123, rue Principale')}"></label>
      <label><span>${x('Full name', 'Nom complet')}</span><input type="text" name="name" required autocomplete="name" placeholder="${x('Your name', 'Votre nom')}"></label>
      <label><span>${x('Email', 'Courriel')}</span><input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="${x('you@example.com', 'vous@exemple.com')}"></label>
      <label><span>${x('Phone', 'Téléphone')}</span><input type="tel" name="phone" required autocomplete="tel" inputmode="tel" placeholder="(514) 555-5555"></label>
      <button type="submit" class="btn">${x('Get my free evaluation', 'Recevoir mon évaluation gratuite')}</button>
      <p class="offer-note">${x('Free and without obligation. By sending this form you agree to be contacted by Gevitha about your evaluation.', 'Gratuit et sans engagement. En envoyant ce formulaire, vous acceptez d’être contacté(e) par Gevitha au sujet de votre évaluation.')} <a href="${url(l, 'privacy')}">${x('Privacy notice', 'Avis de confidentialité')}</a></p>
      <p class="status" role="status"></p>
    </form>
  </div>

  <div data-offer-step="2" hidden>
    <h2 class="offer-done" tabindex="-1">${x('Your request has been received.', 'Votre demande a bien été reçue.')}</h2>
    <p class="offer-lead">${x('Gevitha will contact you shortly to complete your evaluation request.', 'Gevitha vous contactera sous peu afin de compléter votre demande d’évaluation.')}</p>
    <p class="offer-lead">${x('Watch for calls and text messages so you do not miss her follow-up.', 'Surveillez vos appels et vos messages texte afin de ne pas manquer son suivi.')}</p>
    ${guide}
  </div>

  <div class="offer-agent">
    <img src="/assets/photos/blacksuit-520.jpg" alt="Gevitha Kunaratnam" width="64" height="64" loading="lazy">
    <div>
      <strong>Gevitha Kunaratnam</strong>
      <span>${x('Residential and commercial real estate broker', 'Courtière immobilière résidentielle et commerciale')}</span>
      <a href="tel:+15145702152">514 570-2152</a>
    </div>
  </div>

  <section class="offer-reviews" data-offer-reviews hidden aria-label="${x('Client reviews', 'Avis de clients')}">
    <div class="offer-track" data-offer-track tabindex="0"></div>
  </section>
</div>`;
  },

  report(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'What is happening in the real estate market in your area?' : 'Que se passe-t-il sur le marché immobilier dans votre secteur ?', E ? 'Get a free email report on your neighbourhood: properties sold and local trends.' : 'Recevez gratuitement par courriel un rapport sur le marché immobilier de votre quartier : propriétés vendues et tendances locales.', LABEL.report[l])}
<section class="section">
  <div class="wrap contact">
    <div class="prose">
      <h2>${E ? 'Know your market before you decide' : 'Connaissez votre marché avant de décider'}</h2>
      <p>${E ? 'Whether you are thinking of selling, buying or just curious, the numbers on your street matter more than the national headlines. Tell me where you live and I will email you what has sold nearby and where prices are heading.' : 'Que vous songiez à vendre, à acheter ou que vous soyez simplement curieux, les chiffres de votre rue comptent plus que les grands titres. Dites-moi où vous habitez et je vous enverrai par courriel ce qui s’est vendu près de chez vous et la direction des prix.'}</p>
    </div>
    ${form(l, 'report')}
  </div>
</section>`;
  },

  contact(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'Contact me' : 'Me contacter', E ? 'Let’s talk about your project. I usually reply quickly.' : 'Parlons de votre projet. Je réponds habituellement rapidement.', 'Contact')}
<section class="section">
  <div class="wrap contact">
    <div class="contact-info">
      <h2>${E ? 'Get in touch' : 'Me joindre'}</h2>
      ${contactInfo(l)}
      <h3 class="social-h">${E ? 'Social networks' : 'Réseaux sociaux'}</h3>
      <p class="social-note">${E ? 'Follow me on social media.' : 'Suivez-moi sur les réseaux sociaux.'}</p>
      <div class="social">${socialLinks(l)}</div>
      <div class="contact-img">${pic('on-phone', l, { sizes: '(max-width: 860px) 80vw, 320px' })}</div>
    </div>
    ${form(l, 'contact')}
  </div>
</section>`;
  },

  testimonials(l) {
    const E = l === 'en';
    return `${pageHero(l, E ? 'Client testimonials' : 'Témoignages de clients', E ? 'What buyers and sellers say about working together.' : 'Ce que disent acheteurs et vendeurs au sujet de notre collaboration.', E ? 'Testimonials' : 'Témoignages')}
<section class="section">
  <div class="wrap">
    <div id="testimonials-page" data-testimonials="all">
      <div class="testimonial-grid" data-testimonial-list></div>
      <p class="testimonial-empty" data-testimonial-empty hidden>${E ? 'Client testimonials will appear here soon.' : 'Les témoignages de clients apparaîtront bientôt ici.'}</p>
      <noscript><p class="testimonial-empty">${E ? 'Please enable JavaScript to see the testimonials.' : 'Veuillez activer JavaScript pour voir les témoignages.'}</p></noscript>
    </div>
  </div>
</section>
${ctaBand(l, E ? 'Ready to start your own story?' : 'Prêt à écrire votre propre histoire ?', E ? 'Tell me about your project and I will take it from there.' : 'Parlez-moi de votre projet et je m’occupe du reste.', t('contactBtn', l), 'contact')}`;
  },

  blog(l) {
    const E = l === 'en';
    const list = POSTS[l];
    return `${pageHero(l, E ? 'Blog' : 'Blogue', E ? 'Advice and news on buying, selling and investing in real estate.' : 'Conseils et actualités pour acheter, vendre et investir en immobilier.', E ? 'Blog' : 'Blogue')}
<section class="section">
  <div class="wrap">
    ${list.length
      ? `<div class="post-grid">\n      ${list.map((p) => postCard(p, l, 2)).join('\n      ')}\n    </div>`
      : `<p class="testimonial-empty">${E ? 'Articles are coming soon.' : 'Les articles arrivent bientôt.'}</p>`}
    <div class="follow">
      <h2>${E ? 'Follow the blog' : 'Suivre le blogue'}</h2>
      <p>${E ? 'Get new articles as soon as they are published.' : 'Recevez les nouveaux articles dès leur publication.'}</p>
      <div class="social">
        <a class="social-link" href="${url(l, 'blog')}feed.xml" aria-label="RSS"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="5.5" cy="18.5" r="2" /></svg><span>RSS</span></a>
        ${socialLinks(l)}
      </div>
    </div>
  </div>
</section>
${ctaBand(l, E ? 'Have a question about your project?' : 'Une question sur votre projet ?', E ? 'Tell me what you need and I will follow up quickly.' : 'Dites-moi ce dont vous avez besoin et je vous répondrai rapidement.', t('contactBtn', l), 'contact')}`;
  },
};

/* ---------- write files ---------- */

const write = (rel, content) => {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
};

for (const l of LANGS) rmSync(join(ROOT, l), { recursive: true, force: true });

for (const l of LANGS) {
  for (const id of Object.keys(PAGES)) {
    const m = META[id];
    const html = id === 'offer'
      ? head(l, id, m.title[l], m.desc[l], { noindex: true }) + offerChrome(l, BODY[id](l))
      : head(l, id, m.title[l], m.desc[l]) + header(l, id) + '<main id="main">\n' + BODY[id](l) + '\n</main>\n' + footer(l);
    write(`${l}${url(l, id).slice(l.length + 1)}index.html`, html);
  }
}

for (const l of LANGS) {
  for (const p of POSTS[l]) {
    const b = buildPost(p);
    write(b.path, b.html);
  }
}

// RSS feeds (published posts only, never drafts)
const xmlEsc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
for (const l of LANGS) {
  const items = POSTS[l].filter((p) => p.published).slice(0, 20).map((p) => `    <item>
      <title>${xmlEsc(p.title)}</title>
      <link>${SITE}${blogPath(l, p.slug)}</link>
      <guid isPermaLink="true">${SITE}${blogPath(l, p.slug)}</guid>
      <pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate>
      <description>${xmlEsc(p.summary || p.title)}</description>
    </item>`).join('\n');
  write(`${l}/${BLOG_SLUG[l]}/feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${l === 'en' ? 'Blog' : 'Blogue'} · Gevitha Kunaratnam</title>
    <link>${SITE}${url(l, 'blog')}</link>
    <description>${xmlEsc(META.blog.desc[l])}</description>
    <language>${l === 'fr' ? 'fr-ca' : 'en-ca'}</language>
${items}
  </channel>
</rss>
`);
}

// root: language chooser (x-default)
write('index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gevitha Kunaratnam | Real Estate Broker in Laval · Courtière immobilière à Laval</title>
<meta name="description" content="Gevitha Kunaratnam, real estate broker at RE/MAX 2000 in Laval. Courtière immobilière à Laval. English · Français.">
<link rel="canonical" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="fr" href="${SITE}/fr/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="theme-color" content="#1d3557">
<link rel="stylesheet" href="/style.css?v=${ASSET_V('style.css')}">
<script>
(function(){try{
  var s=localStorage.getItem('lang');
  var l=s||((navigator.language||'').slice(0,2)==='fr'?'fr':'en');
  if(l!=='fr'&&l!=='en')l='en';
  location.replace('/'+l+'/');
}catch(e){}})();
</script>
</head>
<body class="chooser">
<main class="choose">
  <div>
    <h1>Gevitha <span>Kunaratnam</span></h1>
    <p>Real Estate Broker · Courtière immobilière<br>RE/MAX 2000 · Laval</p>
    <p class="cta center-cta"><a class="btn" href="/en/" hreflang="en">English</a> <a class="btn btn-ghost" href="/fr/" hreflang="fr">Français</a></p>
  </div>
</main>
</body>
</html>
`);

write('404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · Page introuvable</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="/style.css?v=${ASSET_V('style.css')}">
</head>
<body class="chooser">
<main class="choose">
  <div>
    <h1>404</h1>
    <p>Page not found · Page introuvable</p>
    <p class="cta center-cta"><a class="btn" href="/en/">Home</a> <a class="btn btn-ghost" href="/fr/">Accueil</a></p>
  </div>
</main>
</body>
</html>
`);

const urls = [];
for (const id of Object.keys(PAGES).filter((k) => k !== 'offer')) {
  urls.push(`  <url>
    <loc>${SITE}${url('en', id)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${url('en', id)}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${SITE}${url('fr', id)}"/>
  </url>`);
  urls.push(`  <url>
    <loc>${SITE}${url('fr', id)}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${url('en', id)}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${SITE}${url('fr', id)}"/>
  </url>`);
}
for (const l of LANGS) {
  for (const p of POSTS[l]) {
    if (!p.published) continue; // drafts never go in the sitemap
    const tw = twinOf(p);
    const o = l === 'en' ? 'fr' : 'en';
    const alt = [`    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${blogPath(l, p.slug)}"/>`];
    if (tw && tw.published) alt.push(`    <xhtml:link rel="alternate" hreflang="${o}" href="${SITE}${blogPath(o, tw.slug)}"/>`);
    urls.push(`  <url>
    <loc>${SITE}${blogPath(l, p.slug)}</loc>
    <lastmod>${p.date}</lastmod>
${alt.join('\n')}
  </url>`);
  }
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

const nPosts = LANGS.reduce((n, l) => n + POSTS[l].length, 0);
console.log('Built', LANGS.length * Object.keys(PAGES).length, 'pages +', nPosts, 'blog posts' + (INCLUDE_DRAFTS ? ' (drafts included)' : '') + ', root, 404, sitemap, robots');
