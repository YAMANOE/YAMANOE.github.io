/* ==========================================================================
   Page builders. Pure functions from content.json + STRINGS to HTML strings.

   This module is imported by two callers and must run unchanged in both:
   tools/sync.mjs under Node, and edit.js in the browser. No filesystem, no DOM,
   no dependencies.

   Escaping boundary: prose fields (note, decision blocks, lede, practice,
   footer) are owner-authored and may carry inline HTML — <span dir="ltr">
   around Latin runs in Arabic, principally — so they are emitted raw. Anything
   landing in an attribute, a <title>, or JSON-LD is escaped with esc() or
   stripped to text with plain().
   ========================================================================== */

import { STRINGS, SITE, TOOLS, LANGS } from './strings.mjs'
import { diagram } from './diagrams.mjs'

export const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/* Prose may contain markup; a <title> or a meta description may not. */
export const plain = (s) =>
  String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

const metaText = (s) => esc(plain(s))

/* --- Paths ---------------------------------------------------------------- */

export const homePath = (lang) => (lang === 'ar' ? '/ar/' : '/')
export const casePath = (lang, id) => (lang === 'ar' ? `/ar/work/${id}.html` : `/work/${id}.html`)
export const absUrl = (path) => SITE.origin + path
export const otherLang = (lang) => (lang === 'ar' ? 'en' : 'ar')

/* Every page's own URL and its counterpart in the other language, so the
   switcher and the hreflang block are derived from one place and cannot drift. */
export function pagePaths (lang, id) {
  const self = id ? casePath(lang, id) : homePath(lang)
  const other = id ? casePath(otherLang(lang), id) : homePath(otherLang(lang))
  return { self, other }
}

/* --- Head ----------------------------------------------------------------- */

const FONTS = 'https://fonts.googleapis.com/css2' +
  '?family=IBM+Plex+Mono:wght@400;500' +
  '&family=IBM+Plex+Sans+Arabic:wght@400;500;600' +
  '&family=IBM+Plex+Sans:wght@400;500' +
  '&family=IBM+Plex+Serif:wght@400;500' +
  '&display=swap'

function personLd (t) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: plain(t.name),
    alternateName: t.meta.alternateName || 'يمان خالد عبيدات',
    jobTitle: t.meta.jobTitle,
    description: plain(t.meta.personDescription),
    url: absUrl(homePath(t.lang)),
    image: absUrl(SITE.ogImage),
    email: `mailto:${SITE.email}`,
    address: { '@type': 'PostalAddress', addressLocality: t.meta.locality, addressCountry: 'JO' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: t.meta.university },
    affiliation: { '@type': 'Organization', name: 'HTU — 9xAI Program' },
    knowsLanguage: ['ar', 'en'],
    knowsAbout: [
      'PostgreSQL', 'PostGIS', 'pgvector', 'FastAPI', 'NestJS',
      'Async job orchestration', 'Multi-tenant isolation',
      'Model serving and evaluation', 'MLOps governance', 'Computer vision'
    ],
    sameAs: [SITE.github, SITE.linkedin]
  }, null, 2)
}

function head (t, { title, description, self, other }) {
  const o = otherLang(t.lang)
  const hreflang = [
    `<link rel="alternate" hreflang="${t.lang}" href="${esc(absUrl(self))}">`,
    `<link rel="alternate" hreflang="${o}" href="${esc(absUrl(other))}">`,
    `<link rel="alternate" hreflang="x-default" href="${esc(absUrl(t.lang === 'en' ? self : other))}">`
  ].join('\n')

  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">

<title>${metaText(title)}</title>
<meta name="description" content="${metaText(description)}">
<link rel="canonical" href="${esc(absUrl(self))}">

${hreflang}

<meta property="og:type" content="profile">
<meta property="og:locale" content="${t.lang}">
<meta property="og:locale:alternate" content="${o}">
<meta property="og:site_name" content="${metaText(t.name)}">
<meta property="og:title" content="${metaText(title)}">
<meta property="og:description" content="${metaText(description)}">
<meta property="og:url" content="${esc(absUrl(self))}">
<meta property="og:image" content="${esc(absUrl(SITE.ogImage))}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${metaText(t.meta.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${metaText(title)}">
<meta name="twitter:description" content="${metaText(description)}">
<meta name="twitter:image" content="${esc(absUrl(SITE.ogImage))}">

<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">

<link rel="stylesheet" href="/styles.css">
<script src="/main.js" defer></script>

<script type="application/ld+json">
${personLd(t)}
</script>`
}

/* --- Chrome --------------------------------------------------------------- */

/* The switcher's visible label is the other language's own name; its aria-label
   is a full sentence in the language of the page the reader is on. */
function langSwitch (t, otherHref) {
  const o = t.other
  const aria = t.lang === 'en' ? 'Read in Arabic' : 'اقرأ بالإنجليزية'
  return `<nav class="bar__lang" aria-label="${esc(t.aria.lang)}">` +
    `<a href="${esc(otherHref)}" lang="${o.lang}" hreflang="${o.lang}" dir="${o.dir}" ` +
    `aria-label="${esc(aria)}" data-lang-target="${o.lang}">${esc(o.label)}</a></nav>`
}

function bar (t, otherHref, mode) {
  const nav = mode === 'home'
    ? `<nav class="bar__nav" aria-label="${esc(t.aria.sections)}">` +
      Object.keys(t.nav).map((k) =>
        `<a href="#${k}" data-spy="${k}">${esc(t.nav[k])}</a>`).join('') +
      '</nav>'
    : `<nav class="bar__nav bar__nav--back" aria-label="${esc(t.aria.sections)}">` +
      `<a href="${esc(homePath(t.lang))}#systems">${esc(t.back)}</a></nav>`

  return `<div class="bar" data-bar>
  <div class="wrap bar__in">
    <a class="bar__id" href="${esc(homePath(t.lang))}">${esc(t.name)}</a>
    ${nav}
    ${langSwitch(t, otherHref)}
  </div>
</div>`
}

function contactLine (t) {
  return `<a class="link" href="mailto:${esc(SITE.email)}"${t.lang === 'ar' ? ' dir="ltr"' : ''}>${esc(SITE.email)}</a>` +
    '&nbsp;· ' +
    `<a class="link" dir="ltr" href="${esc(SITE.linkedin)}" rel="me noopener">linkedin.com/in/yaman-obiedat</a>` +
    '&nbsp;· ' +
    `<a class="link" dir="ltr" href="${esc(SITE.github)}" rel="me noopener">github.com/YAMANOE</a>`
}

function foot (t) {
  return `<footer class="foot">
  <div class="wrap"><p>${t.footer}</p></div>
</footer>`
}

function shell (t, headHtml, bodyHtml) {
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
${headHtml}
</head>

<body>

<div class="progress" data-progress aria-hidden="true"></div>

${bodyHtml}

</body>
</html>
`
}

/* --- Access state --------------------------------------------------------- */

/* One function decides everything visible about access, so the marker, the
   label, the banner and the repository button cannot disagree. */
export function accessState (system, t) {
  const isPublic = system.sourcePublic === true
  return {
    isPublic,
    allowVideo: system.allowVideo === true,
    allowImage: isPublic,
    markerClass: isPublic ? 'mark--public' : 'mark--private',
    label: isPublic ? t.access.publicMarker : t.access.privateMarker,
    banner: isPublic ? t.access.publicBanner : t.access.privateBanner,
    repoUrl: isPublic ? system.repoUrl : null
  }
}

function marker (a) {
  return `<span class="mark ${a.markerClass}" aria-hidden="true"></span>${esc(a.label)}`
}

/* --- Figures -------------------------------------------------------------- */

function figs (system, lang) {
  if (!system.figures || !system.figures.length) return ''
  /* A figure value is Western numerals and separators in both languages. Left to
     bidi, "44-46" reorders to "46-44" on an Arabic page, so the value is
     isolated: dir on an element carries unicode-bidi: isolate from the UA sheet,
     and nesting it keeps the block's own alignment following the page. */
  const items = system.figures.map((f) =>
    `<li><span class="figs__v"><span dir="ltr">${esc(f.value)}</span></span>` +
    `<span class="figs__c">${esc(f[lang])}</span></li>`).join('')
  return `<ul class="figs">${items}</ul>`
}

/* --- Home ----------------------------------------------------------------- */

function sysCard (system, lang, t) {
  const c = system[lang]
  const a = accessState(system, t)
  return `<article class="sys reveal" data-system="${esc(system.id)}">
        <span class="sys__rule" aria-hidden="true"></span>
        <div class="sys__dg">${diagram(system.diagram, lang, 'card')}</div>
        <div class="sys__body">
          <p class="sys__index">${esc(t.indexLabel)} ${esc(system.index)}</p>
          <h3 class="sys__title"><a class="sys__link" href="${esc(casePath(lang, system.id))}">${esc(c.title)}</a></h3>
          <p class="sys__role">${esc(c.role)}</p>
          <p class="sys__note" data-field="note">${c.note}</p>
          <p class="sys__context">${esc(c.context)}</p>
          <p class="sys__access">${marker(a)}</p>
          ${figs(system, lang)}
          <p class="sys__more" aria-hidden="true">${esc(t.caseStudy)}</p>
        </div>
      </article>`
}

export function buildHome (lang, systems) {
  const t = STRINGS[lang]
  const { self, other } = pagePaths(lang, null)

  const headHtml = head(t, {
    title: t.meta.homeTitle,
    description: t.meta.homeDescription,
    self,
    other
  })

  const practice = t.practice.map((d) =>
    `<div class="domain reveal"><h3>${esc(d.h)}</h3><p>${d.p}</p></div>`).join('\n        ')

  const cards = systems.map((s) => sysCard(s, lang, t)).join('\n      ')

  const decisions = t.decisions.map((d) =>
    `<div class="decision reveal"><h3>${esc(d.h)}</h3><p>${d.p}</p></div>`).join('\n        ')

  const tools = TOOLS.map((g) => {
    const items = g.items
      .map((i) => (lang === 'ar' ? `<span dir="ltr">${esc(i)}</span>` : esc(i)))
      .join('&nbsp;· ')
    return `<div class="tool reveal"><p class="tool__label">${esc(g[lang])}</p><p class="tool__items">${items}</p></div>`
  }).join('\n        ')

  const body = `<a class="skip" href="#practice">${esc(t.skip)}</a>

${bar(t, other, 'home')}

<header class="hero">
  <div class="wrap">
    <h1>${esc(t.name)}</h1>
    <p class="hero__role">${esc(t.role)}</p>
    <p class="hero__aff">${t.affiliation}</p>
    <p class="standfirst reveal">${esc(t.standfirst)}</p>
    <p class="standfirst-sub reveal">${esc(t.standfirstSub)}</p>
    <p class="hero__contact reveal">${contactLine(t)}</p>
  </div>
</header>

<main>

  <section class="sec" id="practice" aria-labelledby="h-practice">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-practice">${esc(t.sections.practice)}</h2>
      <div class="sec__body">
        <div class="lede reveal">${t.lede.map((p) => `<p>${p}</p>`).join('')}</div>
        ${practice}
      </div>
    </div>
  </section>

  <section class="sec" id="systems" aria-labelledby="h-systems">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-systems">${esc(t.sections.systems)}</h2>
      <div class="sec__body sec__body--wide">
        <div class="sysgrid">
      ${cards}
        </div>
      </div>
    </div>
  </section>

  <section class="sec deep" id="decisions" aria-labelledby="h-decisions">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-decisions">${esc(t.sections.decisions)}</h2>
      <div class="sec__body">
        <p class="deep__lede reveal">${esc(t.decisionsLede)}</p>
        ${decisions}
      </div>
    </div>
  </section>

  <section class="sec" id="tools" aria-labelledby="h-tools">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-tools">${esc(t.sections.tools)}</h2>
      <div class="sec__body">
        ${tools}
      </div>
    </div>
  </section>

  <section class="sec close" id="contact" aria-labelledby="h-contact">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-contact">${esc(t.sections.contact)}</h2>
      <div class="sec__body reveal">
        <p class="close__certs">${t.close.certifications}</p>
        <p class="close__contact">${contactLine(t)}</p>
      </div>
    </div>
  </section>

</main>

${foot(t)}`

  return shell(t, headHtml, body)
}

/* --- Case study ----------------------------------------------------------- */

function mediaGrid (system, lang, t) {
  if (!system.media || !system.media.length) {
    return `<p class="media__empty">${esc(t.caseLabels.mediaEmpty)}</p>`
  }
  const items = system.media.map((m) => {
    const alt = esc(m[lang] || m.en || '')
    if (m.type === 'video') {
      return `<figure class="media__item"><video controls preload="metadata" ` +
        `src="${esc(m.src)}" aria-label="${alt}"></video>` +
        `<figcaption>${alt}</figcaption></figure>`
    }
    return `<figure class="media__item"><img src="${esc(m.src)}" alt="${alt}" ` +
      `loading="lazy" decoding="async"><figcaption>${alt}</figcaption></figure>`
  }).join('\n        ')
  return `<div class="media" data-media>\n        ${items}\n      </div>`
}

function repoButton (a, t) {
  if (a.isPublic && a.repoUrl) {
    return `<a class="btn" href="${esc(a.repoUrl)}" rel="noopener">${esc(t.access.viewRepo)}</a>`
  }
  return `<span class="btn btn--off" role="link" aria-disabled="true">${esc(t.access.repoUnavailable)}</span>`
}

export function buildCase (lang, system, systems) {
  const t = STRINGS[lang]
  const c = system[lang]
  const a = accessState(system, t)
  const { self, other } = pagePaths(lang, system.id)

  const title = `${plain(c.title)} — ${plain(t.name)}`
  const description = plain(c.note)

  const headHtml = head(t, { title, description, self, other })

  const blocks = [
    ['problem', c.decision.problem],
    ['constraint', c.decision.constraint],
    ['tradeoff', c.decision.tradeoff],
    ['outcome', c.decision.outcome]
  ].map(([key, text]) =>
    `<div class="dblock reveal">
          <h3 class="dblock__label">${esc(t.caseLabels[key])}</h3>
          <p>${text}</p>
        </div>`).join('\n        ')

  const siblings = systems.filter((s) => s.id !== system.id).map((s) =>
    `<li><a class="link" href="${esc(casePath(lang, s.id))}">${esc(s[lang].title)}</a></li>`).join('')

  const body = `<a class="skip" href="#structure">${esc(t.skip)}</a>

${bar(t, other, 'case')}

<header class="hero hero--case">
  <div class="wrap">
    <p class="cs__index">${esc(t.indexLabel)} ${esc(system.index)}</p>
    <h1>${esc(c.title)}</h1>
    <p class="hero__role">${esc(c.role)}</p>
    <p class="cs__context">${esc(c.context)}</p>
  </div>
</header>

<main>

  <section class="sec" aria-labelledby="h-access">
    <div class="wrap">
      <div class="banner ${a.isPublic ? 'banner--public' : 'banner--private'}">
        <h2 class="banner__mark" id="h-access">${marker(a)}</h2>
        <p class="banner__text">${esc(a.banner)}</p>
        <p class="banner__act">${repoButton(a, t)}</p>
      </div>
    </div>
  </section>

  <section class="sec" id="structure" aria-labelledby="h-structure">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-structure">${esc(t.caseLabels.structure)}</h2>
      <div class="sec__body sec__body--wide">
        <div class="lanewrap reveal">${diagram(system.diagram, lang, 'lane')}</div>
      </div>
    </div>
  </section>

  <section class="sec deep" id="decision" aria-labelledby="h-decision">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-decision">${esc(t.caseLabels.decision)}</h2>
      <div class="sec__body">
        ${blocks}
      </div>
    </div>
  </section>

  <section class="sec" id="evidence" aria-labelledby="h-evidence">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-evidence">${esc(t.caseLabels.evidence)}</h2>
      <div class="sec__body reveal">
        ${figs(system, lang)}
      </div>
    </div>
  </section>

  <section class="sec" id="media" aria-labelledby="h-media">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-media">${esc(t.caseLabels.media)}</h2>
      <div class="sec__body sec__body--wide reveal">
        ${mediaGrid(system, lang, t)}
      </div>
    </div>
  </section>

  <section class="sec close" aria-labelledby="h-more">
    <div class="wrap sec__grid">
      <h2 class="sec__num" id="h-more">${esc(t.back)}</h2>
      <div class="sec__body">
        <ul class="more">${siblings}</ul>
      </div>
    </div>
  </section>

</main>

${foot(t)}`

  return shell(t, headHtml, body)
}

/* --- 404 ------------------------------------------------------------------
   Served by GitHub Pages on any unknown path, in either language tree, so it
   carries both entry points and stays out of the index. */

export function build404 () {
  const t = STRINGS.en
  const n = t.notFound
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(n.title)}</title>
<meta name="robots" content="noindex, follow">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<main>
  <header class="hero">
    <div class="wrap">
      <p class="cs__index">${esc(n.label)}</p>
      <h1>${esc(n.h1)}</h1>
      <p class="standfirst-sub">${esc(n.p)}</p>
      <p class="hero__contact">
        <a class="link" href="/">yamanoe.github.io</a>&nbsp;·
        <a class="link" href="/ar/" lang="ar" dir="rtl">العربية</a>
      </p>
    </div>
  </header>
</main>
</body>
</html>
`
}

/* --- Sitemap -------------------------------------------------------------- */

export function buildSitemap (systems, lastmod) {
  const pages = []
  for (const lang of LANGS) {
    pages.push({ lang, path: homePath(lang), id: null, priority: '1.0' })
    for (const s of systems) pages.push({ lang, path: casePath(lang, s.id), id: s.id, priority: '0.8' })
  }

  const urls = pages.map((p) => {
    const { self, other } = pagePaths(p.lang, p.id)
    const o = otherLang(p.lang)
    return `  <url>
    <loc>${esc(absUrl(self))}</loc>
    <lastmod>${esc(lastmod)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p.priority}</priority>
    <xhtml:link rel="alternate" hreflang="${p.lang}" href="${esc(absUrl(self))}"/>
    <xhtml:link rel="alternate" hreflang="${o}" href="${esc(absUrl(other))}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(absUrl(p.lang === 'en' ? self : other))}"/>
  </url>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}

/* --- The full file set ---------------------------------------------------
   One place that knows which path holds which rendered page. sync.mjs writes
   it to disk; edit.js commits it. Both therefore agree by construction. */

export function buildAll (content, lastmod) {
  const systems = content.systems
  const files = {}
  for (const lang of LANGS) {
    files[homePath(lang) === '/' ? 'index.html' : 'ar/index.html'] = buildHome(lang, systems)
    for (const s of systems) files[casePath(lang, s.id).slice(1)] = buildCase(lang, s, systems)
  }
  files['404.html'] = build404()
  files['sitemap.xml'] = buildSitemap(systems, lastmod)
  return files
}
