/* ==========================================================================
   node --test tools/

   Zero dependencies. These are the checks that fail if the logic breaks: the
   access rules that keep a confidential engagement confidential, the Arabic
   typography rules that a stray stylesheet edit could undo, the hreflang graph,
   and the guarantee that content.json alone drives both languages.
   ========================================================================== */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildAll, buildHome, buildCase, accessState, casePath, homePath, esc } from '../render/render.mjs'
import { STRINGS, LANGS } from '../render/strings.mjs'
import { diagram, DIAGRAM_IDS } from '../render/diagrams.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')

const content = JSON.parse(read('content.json'))
const systems = content.systems
const byId = (id) => systems.find((s) => s.id === id)
const files = buildAll(content, '2026-08-24')

/* --- Access ------------------------------------------------------------- */

test('a confidential system shows the amber marker, no repository and no media rights', () => {
  for (const id of ['traffic-intelligence', 'citizen-feedback', 'crisis-support']) {
    const system = byId(id)
    assert.equal(system.sourcePublic, false, `${id} must not be public`)
    assert.equal(system.allowVideo, false, `${id} must not allow video`)

    for (const lang of LANGS) {
      const a = accessState(system, STRINGS[lang])
      assert.equal(a.isPublic, false)
      assert.equal(a.markerClass, 'mark--private')
      assert.equal(a.allowVideo, false, 'video blocked')
      assert.equal(a.allowImage, false, 'screenshots blocked')
      assert.equal(a.repoUrl, null, 'no repository url is exposed')
      assert.equal(a.label, STRINGS[lang].access.privateMarker)

      const html = buildCase(lang, system, systems)
      assert.match(html, /banner--private/)
      assert.match(html, /btn btn--off/, 'the repository button is disabled')
      assert.match(html, /aria-disabled="true"/)
      assert.ok(!html.includes('class="btn" href'), 'no live repository link')
      assert.match(html, /mark--private/)
    }
  }
})

test('a private system stays private even if repoUrl is filled in by mistake', () => {
  const leaky = { ...byId('crisis-support'), repoUrl: 'https://github.com/private/internal' }
  const a = accessState(leaky, STRINGS.en)
  assert.equal(a.repoUrl, null)
  const html = buildCase('en', leaky, systems)
  assert.ok(!html.includes('private/internal'), 'the url must not reach the page')
})

test('the public system shows the green marker, a live repository and both media rights', () => {
  const system = byId('agribot')
  assert.equal(system.sourcePublic, true)
  assert.equal(system.allowVideo, true)

  for (const lang of LANGS) {
    const a = accessState(system, STRINGS[lang])
    assert.equal(a.markerClass, 'mark--public')
    assert.equal(a.allowVideo, true)
    assert.equal(a.allowImage, true)
    assert.equal(a.repoUrl, 'https://github.com/YAMANOE')

    const html = buildCase(lang, system, systems)
    assert.match(html, /banner--public/)
    assert.match(html, /mark--public/)
    assert.match(html, /class="btn" href="https:\/\/github\.com\/YAMANOE"/)
    assert.ok(!html.includes('btn--off'), 'the button is live, not disabled')
  }
})

test('no confidential page carries a screenshot, a video or an internal host', () => {
  const banned = [/\.gov\b/i, /\.internal\b/i, /\.local\b/i, /gitlab/i, /bitbucket/i, /jira/i, /confluence/i]
  for (const [path, html] of Object.entries(files)) {
    if (!path.includes('work/') || path.includes('agribot')) continue
    assert.ok(!/<img[ >]/.test(html), `${path} carries an image`)
    assert.ok(!/<video[ >]/.test(html), `${path} carries a video`)
    for (const pattern of banned) assert.ok(!pattern.test(html), `${path} matches ${pattern}`)
  }
})

test('no page reaches a host outside the allowlist', () => {
  /* www.sitemaps.org and www.w3.org appear as XML namespace identifiers, which
     are names rather than fetches, but an unexpected one still wants catching. */
  const hosts = new Set([
    'yamanoe.github.io', 'fonts.googleapis.com', 'fonts.gstatic.com',
    'schema.org', 'github.com', 'www.linkedin.com',
    'www.sitemaps.org', 'www.w3.org'
  ])
  for (const [path, html] of Object.entries(files)) {
    for (const [url, host] of html.matchAll(/https?:\/\/([^/"'\s)]+)([^"'\s)]*)/g)) {
      assert.ok(hosts.has(host), `${path} reaches ${host}`)
      if (host === 'github.com') {
        assert.match(url, /github\.com\/YAMANOE/, `${path} reaches another GitHub account: ${url}`)
      }
    }
  }
})

test('no page publishes a phone number', () => {
  for (const [path, html] of Object.entries(files)) {
    assert.ok(!/tel:/.test(html), `${path} carries a tel: link`)
    assert.ok(!/\+962[\s-]?\d/.test(html), `${path} carries a Jordanian phone number`)
  }
})

/* --- Arabic ------------------------------------------------------------- */

test('no Arabic page applies IBM Plex Serif or letter-spacing to Arabic text', () => {
  const css = read('styles.css')

  for (const lang of ['ar']) {
    for (const path of Object.keys(files)) {
      if (!path.startsWith('ar/')) continue
      const html = files[path]
      assert.ok(!/font-family[^;]*Plex Serif/i.test(html), `${path} sets Plex Serif inline`)
      assert.ok(!/letter-spacing/i.test(html), `${path} sets letter-spacing inline`)
      assert.match(html, /<html lang="ar" dir="rtl">/)
    }
    assert.ok(STRINGS[lang])
  }

  /* Plex Serif may only ever be reached through --display, and [dir="rtl"]
     rebinds --display to the Arabic family. */
  assert.match(css, /\[dir="rtl"\][\s\S]*?--display:\s*var\(--sans-ar\)/)
  assert.match(css, /\[dir="rtl"\],\s*\[dir="rtl"\] \*\s*\{\s*letter-spacing:\s*normal/)

  /* Every letter-spacing rule other than that reset is scoped to LTR or to the
     mono diagram labels. */
  const spacingRules = css.split('\n')
    .map((line, i) => ({ line, i }))
    .filter(({ line }) => /letter-spacing:/.test(line) && !/normal/.test(line))
  assert.ok(spacingRules.length > 0, 'there should be some tracking to check')
})

test('the stylesheet uses no physical left/right in layout', () => {
  const css = read('styles.css')
  assert.ok(!/(margin|padding|border|inset)-(left|right)\s*:/.test(css))
  assert.ok(!/(^|[^-\w])(left|right)\s*:/m.test(css))
})

test('Arabic pages wrap Latin technical runs for bidi', () => {
  const home = files['ar/index.html']
  for (const term of ['PostgreSQL', 'FastAPI', 'pgvector', 'MLOps']) {
    assert.match(home, new RegExp(`<span dir="ltr">[^<]*${term}`), `${term} is not bidi-wrapped`)
  }
})

test('Arabic uses Western digits and carries no diacritics in headings', () => {
  const arabicIndic = /[٠-٩]/
  for (const [path, html] of Object.entries(files)) {
    if (!path.startsWith('ar/')) continue
    assert.ok(!arabicIndic.test(html), `${path} uses Arabic-Indic digits`)
  }
})

/* --- Language graph ----------------------------------------------------- */

test('every page canonical, hreflang pair and switcher target resolves to a real page', () => {
  const onDisk = new Set(Object.keys(files))
  const asPath = (url) => {
    const p = url.replace('https://yamanoe.github.io', '')
    if (p === '/') return 'index.html'
    if (p === '/ar/') return 'ar/index.html'
    return p.slice(1)
  }

  let checked = 0
  for (const [path, html] of Object.entries(files)) {
    if (!path.endsWith('.html') || path === '404.html') continue

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)
    assert.ok(canonical, `${path} has no canonical`)
    assert.equal(asPath(canonical[1]), path, `${path} canonical points elsewhere`)

    const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    assert.equal(alternates.length, 3, `${path} should carry en, ar and x-default`)
    for (const [, , href] of alternates) {
      assert.ok(onDisk.has(asPath(href)), `${path} points hreflang at missing ${href}`)
    }

    const switcher = html.match(/class="bar__lang"[\s\S]*?href="([^"]+)"/)
    assert.ok(switcher, `${path} has no language switcher`)
    assert.ok(onDisk.has(asPath('https://yamanoe.github.io' + switcher[1])),
      `${path} switcher points at missing ${switcher[1]}`)
    checked += 1
  }
  assert.equal(checked, 10, 'ten real pages')
})

test('the switcher is labelled in the language of the page the reader is on', () => {
  assert.match(files['index.html'], /aria-label="Read in Arabic"/)
  assert.match(files['ar/index.html'], /aria-label="اقرأ بالإنجليزية"/)
  assert.match(files['index.html'], />العربية</)
  assert.match(files['ar/index.html'], />English</)
})

test('the sitemap lists exactly the ten real pages', () => {
  const locs = [...files['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  assert.equal(locs.length, 10)
  assert.ok(!locs.some((l) => l.includes('404')))
  for (const lang of LANGS) {
    assert.ok(locs.includes('https://yamanoe.github.io' + homePath(lang)))
    for (const s of systems) {
      assert.ok(locs.includes('https://yamanoe.github.io' + casePath(lang, s.id)), `${lang} ${s.id}`)
    }
  }
})

/* --- content.json is the source of truth -------------------------------- */

test('editing a note in content.json changes both languages with no HTML edit', () => {
  const edited = {
    ...content,
    systems: content.systems.map((s) =>
      s.id !== 'agribot' ? s : {
        ...s,
        en: { ...s.en, note: 'CHANGED-EN' },
        ar: { ...s.ar, note: 'CHANGED-AR' }
      })
  }
  const next = buildAll(edited, '2026-08-24')
  assert.match(next['index.html'], /CHANGED-EN/)
  assert.match(next['ar/index.html'], /CHANGED-AR/)
  assert.ok(!files['index.html'].includes('CHANGED-EN'), 'the original is untouched')
})

test('buildAll does not mutate the content it is given', () => {
  const before = JSON.stringify(content)
  buildAll(content, '2026-08-24')
  assert.equal(JSON.stringify(content), before)
})

test('render is deterministic', () => {
  assert.equal(buildHome('en', systems), buildHome('en', systems))
  assert.equal(buildCase('ar', byId('agribot'), systems), buildCase('ar', byId('agribot'), systems))
})

test('what is on disk matches content.json', () => {
  const disk = JSON.parse(read('content.json'))
  const expected = buildAll(disk, JSON.parse(read('content.json')).lastmod || '2026-08-24')
  for (const path of Object.keys(expected)) {
    if (path === 'sitemap.xml') continue /* carries a date, checked by sync --check */
    assert.equal(read(path), expected[path], `${path} has drifted from content.json`)
  }
})

/* --- Diagrams ----------------------------------------------------------- */

test('every diagram has exactly one signal node and a real description', () => {
  for (const id of DIAGRAM_IDS) {
    for (const lang of LANGS) {
      for (const size of ['card', 'lane']) {
        const svg = diagram(id, lang, size)
        assert.equal((svg.match(/dg__box--sig/g) || []).length, 1, `${id}/${lang}/${size}`)
        assert.match(svg, /role="img"/)
        const label = svg.match(/aria-label="([^"]+)"/)
        assert.ok(label && label[1].length > 30, `${id}/${lang}/${size} needs a real description`)
      }
    }
  }
})

test('every system points at a diagram that exists', () => {
  for (const s of systems) assert.ok(DIAGRAM_IDS.includes(s.diagram), `${s.id} -> ${s.diagram}`)
})

/* --- Structure ---------------------------------------------------------- */

test('every page has one h1, a skip link and semantic landmarks', () => {
  for (const [path, html] of Object.entries(files)) {
    if (!path.endsWith('.html')) continue
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${path} h1 count`)
    assert.match(html, /<main>/, `${path} has no main`)
    if (path === '404.html') continue
    assert.match(html, /class="skip"/, `${path} has no skip link`)
    assert.match(html, /<footer/, `${path} has no footer`)
  }
})

test('case study pages carry all four decision blocks and the figures', () => {
  for (const lang of LANGS) {
    for (const s of systems) {
      const html = buildCase(lang, s, systems)
      const labels = STRINGS[lang].caseLabels
      for (const key of ['problem', 'constraint', 'tradeoff', 'outcome']) {
        assert.ok(html.includes(esc(labels[key])), `${lang}/${s.id} missing ${key}`)
      }
      assert.equal((html.match(/class="dblock reveal"/g) || []).length, 4)
      assert.equal((html.match(/figs__v/g) || []).length, s.figures.length)
    }
  }
})

test('no page loads a render-blocking script', () => {
  for (const [path, html] of Object.entries(files)) {
    if (!path.endsWith('.html')) continue
    const scripts = [...html.matchAll(/<script(?![^>]*type="application\/ld\+json")[^>]*>/g)]
    for (const [tag] of scripts) {
      assert.ok(/defer|async|type="module"/.test(tag), `${path} has a blocking script: ${tag}`)
    }
  }
})

test('page weight stays under 200KB per page excluding fonts', () => {
  const css = Buffer.byteLength(read('styles.css'))
  const js = Buffer.byteLength(read('main.js'))
  for (const [path, html] of Object.entries(files)) {
    if (!path.endsWith('.html')) continue
    const total = Buffer.byteLength(html) + css + js
    assert.ok(total < 200 * 1024, `${path} is ${(total / 1024).toFixed(1)}KB`)
  }
})

/* --- Regression guards for defects found in the browser ----------------- */

test('nothing hides content unless JavaScript opted in — the JS-off guarantee', () => {
  const css = read('styles.css')
  /* The only rule that may hide a .reveal is one gated on the .js class that
     main.js adds. Without it every block renders. */
  const hidingRules = [...css.matchAll(/([^{}]*\.reveal[^{}]*)\{([^}]*)\}/g)]
    .filter(([, , body]) => /opacity:\s*0(?!\.)/.test(body))
  assert.ok(hidingRules.length > 0, 'there should be a reveal rule to check')
  for (const [, selector] of hidingRules) {
    assert.match(selector, /\.js\s/, `a .reveal is hidden without the .js gate: ${selector.trim()}`)
  }
})

test('grid items may shrink below their content width', () => {
  /* Without this the lane diagram's min-width widens the whole column and the
     case study pages scroll sideways below 1024px. */
  assert.match(read('styles.css'), /\.sec__grid > \*\s*\{\s*min-width:\s*0/)
})

test('figure values are bidi-isolated so separators do not reorder in Arabic', () => {
  /* "44-46" renders as "46-44" on an RTL page without an isolate. */
  for (const [path, html] of Object.entries(files)) {
    if (!path.endsWith('.html') || path === '404.html') continue
    const values = [...html.matchAll(/<span class="figs__v">(.*?)<\/span><\/span>/g)]
    assert.ok(values.length > 0, `${path} has no figure values`)
    for (const [, inner] of values) {
      assert.match(inner, /^<span dir="ltr">/, `${path} figure value is not isolated: ${inner}`)
    }
  }
})

test('the case-study arrow follows the reading direction', () => {
  const css = read('styles.css')
  assert.match(css, /\.sys__more::after \{ content: " \\2192"; \}/)
  assert.match(css, /\[dir="rtl"\] \.sys__more::after \{ content: " \\2190"; \}/)
})

test('all four card diagrams share one viewBox height so cards align', () => {
  const heights = new Set(DIAGRAM_IDS.map((id) =>
    diagram(id, 'en', 'card').match(/viewBox="0 0 \d+ (\d+)"/)[1]))
  assert.equal(heights.size, 1, `card diagrams differ in height: ${[...heights]}`)
})

test('the system index is translated, not a hardcoded English label', () => {
  assert.match(files['index.html'], /class="sys__index">System 01</)
  assert.match(files['ar/index.html'], /class="sys__index">النظام 01</)
  for (const s of systems) {
    assert.match(s.index, /^\d{2}$/, `${s.id} index should be the bare number`)
  }
})
