/* ==========================================================================
   Owner mode.

   There is no login. Any secret shipped in this file would be public, so the
   GitHub token is the credential and it never touches the repository: it is
   held in sessionStorage for the life of the tab and nowhere else — not
   localStorage, not a cookie, not a committed file.

   Loaded only when the URL carries ?edit=1 (see main.js). Without a token
   nothing can be written, so a stranger who finds the parameter sees controls
   that do nothing. The "Download content.json" button is independent of the
   token and always works, which is the fallback path when the API refuses.

   Saving is one atomic commit through the Git Data API — blobs, tree, commit,
   ref — carrying the media, content.json and every re-rendered page together.
   Sequential per-file writes would leave the site half-updated if one failed
   partway through.
   ========================================================================== */

import { buildAll } from '/render/render.mjs'
import { STRINGS } from '/render/strings.mjs'
import { accessState } from '/render/render.mjs'

const OWNER = 'YAMANOE'
const REPO = 'YAMANOE.github.io'
const BRANCH = 'main'
const TOKEN_KEY = 'yko.gh'
const MEDIA_DIR = 'assets/work/'
const MAX_BYTES = 25 * 1024 * 1024

const lang = document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en'
const t = STRINGS[lang]

/* Immutable throughout: every edit produces a new draft rather than mutating
   the one the page was rendered from. */
let draft = null
let uploads = []
let panel = null
let message = null

/* --- Token ---------------------------------------------------------------- */

function readToken () {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY)
  } catch (err) {
    return null
  }
}

function writeToken (value) {
  try {
    if (value) window.sessionStorage.setItem(TOKEN_KEY, value)
    else window.sessionStorage.removeItem(TOKEN_KEY)
  } catch (err) {
    say('This browser is blocking session storage, so a token cannot be held. Use the download fallback.', 'err')
  }
}

/* --- Messages ------------------------------------------------------------- */

function say (text, kind) {
  if (!message) return
  message.textContent = text
  message.className = 'ed__msg' + (kind ? ' ed__msg--' + kind : '')
}

/* --- Immutable draft edits ------------------------------------------------ */

function mapSystem (id, fn) {
  draft = { ...draft, systems: draft.systems.map((s) => (s.id === id ? fn(s) : s)) }
}

function setNote (id, value) {
  mapSystem(id, (s) => ({ ...s, [lang]: { ...s[lang], note: value } }))
}

function setFigure (id, index, key, value) {
  mapSystem(id, (s) => ({
    ...s,
    figures: s.figures.map((f, i) => (i === index ? { ...f, [key]: value } : f))
  }))
}

function addMedia (id, item) {
  mapSystem(id, (s) => ({ ...s, media: [...(s.media || []), item] }))
}

function removeMedia (id, index) {
  mapSystem(id, (s) => ({ ...s, media: s.media.filter((_, i) => i !== index) }))
}

/* Reorder by rebuilding the array rather than swapping in place. */
function moveMedia (id, index, delta) {
  mapSystem(id, (s) => {
    const to = index + delta
    if (to < 0 || to >= s.media.length) return s
    const next = s.media.slice()
    next.splice(to, 0, next.splice(index, 1)[0])
    return { ...s, media: next }
  })
}

/* --- File intake ---------------------------------------------------------- */

const safeName = (name) =>
  String(name).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'file'

/* readAsDataURL hands back base64 already, so there is no chunked
   String.fromCharCode to overflow the stack on a large file. */
function readBase64 (file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.onload = () => {
      const result = String(reader.result)
      const comma = result.indexOf(',')
      if (comma < 0) {
        reject(new Error(`Unexpected encoding reading ${file.name}.`))
        return
      }
      resolve(result.slice(comma + 1))
    }
    reader.readAsDataURL(file)
  })
}

async function takeFile (system, kind, file) {
  const access = accessState(system, t)

  if (kind === 'video' && !access.allowVideo) {
    throw new Error('Video is blocked for this system by allowVideo in content.json.')
  }
  if (kind === 'image' && !access.allowImage) {
    throw new Error('Screenshots are blocked for this system: its source is not public.')
  }
  if (!file.type.startsWith(kind === 'video' ? 'video/' : 'image/')) {
    throw new Error(`${file.name} is ${file.type || 'of unknown type'}, not ${kind === 'video' ? 'a video' : 'an image'}.`)
  }
  if (file.size > MAX_BYTES) {
    throw new Error(`${file.name} is ${(file.size / 1048576).toFixed(1)}MB; the limit is ${MAX_BYTES / 1048576}MB.`)
  }

  const path = MEDIA_DIR + system.id + '-' + safeName(file.name)
  const content = await readBase64(file)

  uploads = [...uploads.filter((u) => u.path !== path), { path, content }]
  addMedia(system.id, {
    type: kind,
    src: '/' + path,
    en: file.name.replace(/\.[^.]+$/, ''),
    ar: file.name.replace(/\.[^.]+$/, '')
  })
}

/* --- GitHub ---------------------------------------------------------------
   Every call is checked and the real error text is surfaced. Nothing here
   guesses at what went wrong. */

async function gh (path, options) {
  const token = readToken()
  if (!token) throw new Error('No token in this session. Nothing can be written.')

  const init = { method: (options && options.method) || 'GET', headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  } }

  if (options && options.body) {
    init.body = options.body
    init.headers['Content-Type'] = 'application/json'
  }

  let res
  try {
    res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`, init)
  } catch (err) {
    throw new Error(`Network error reaching GitHub: ${err.message}`)
  }

  const text = await res.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch (err) {
    body = null
  }

  if (!res.ok) {
    const detail = (body && body.message) || text || res.statusText
    throw new Error(`GitHub ${res.status}: ${detail}`)
  }
  return body
}

const blob = (content, encoding) =>
  gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content, encoding }) })

async function save () {
  const lastmod = new Date().toISOString().slice(0, 10)
  const files = buildAll(draft, lastmod)
  files['content.json'] = JSON.stringify(draft, null, 2) + '\n'

  const total = uploads.length + Object.keys(files).length
  say(`Uploading ${total} file(s)…`)

  const ref = await gh(`/git/ref/heads/${BRANCH}`)
  const parent = ref.object.sha
  const parentCommit = await gh(`/git/commits/${parent}`)

  const tree = []
  let done = 0

  for (const upload of uploads) {
    const created = await blob(upload.content, 'base64')
    tree.push({ path: upload.path, mode: '100644', type: 'blob', sha: created.sha })
    say(`Uploading ${++done}/${total}: ${upload.path}`)
  }

  for (const [path, body] of Object.entries(files)) {
    const created = await blob(body, 'utf-8')
    tree.push({ path, mode: '100644', type: 'blob', sha: created.sha })
    say(`Uploading ${++done}/${total}: ${path}`)
  }

  const newTree = await gh('/git/trees', {
    method: 'POST',
    body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree })
  })

  const commit = await gh('/git/commits', {
    method: 'POST',
    body: JSON.stringify({
      message: 'content: update from owner mode',
      tree: newTree.sha,
      parents: [parent]
    })
  })

  await gh(`/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha })
  })

  uploads = []
  return commit
}

/* --- Download fallback ---------------------------------------------------
   Independent of the token, so it still works when the API path fails. */

function download () {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json' })
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'content.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  say('content.json downloaded. Commit it, then run: node tools/sync.mjs', 'ok')
}

/* --- Inline figure editing ----------------------------------------------
   Figure values and captions are short plain strings, so they are edited in
   place on the page. The note is edited in the panel instead: it may carry
   <span dir="ltr"> markup around Latin runs in Arabic, and plain-text editing
   would silently destroy it. */

const pageSystemId = () => {
  const match = window.location.pathname.match(/\/work\/([a-z0-9-]+)\.html$/)
  return match ? match[1] : null
}

function editable (node, onInput) {
  node.setAttribute('contenteditable', 'plaintext-only')
  if (node.contentEditable !== 'plaintext-only') node.setAttribute('contenteditable', 'true')
  node.setAttribute('spellcheck', 'false')
  node.addEventListener('input', () => onInput(node.textContent.trim()))
}

function bindFigures () {
  const scopes = []
  const cards = document.querySelectorAll('[data-system] .figs')

  if (cards.length) {
    cards.forEach((figs) => scopes.push({ id: figs.closest('[data-system]').dataset.system, figs }))
  } else {
    const id = pageSystemId()
    const figs = document.querySelector('#evidence .figs')
    if (id && figs) scopes.push({ id, figs })
  }

  for (const scope of scopes) {
    scope.figs.querySelectorAll('li').forEach((li, index) => {
      const value = li.querySelector('.figs__v')
      const caption = li.querySelector('.figs__c')
      if (value) editable(value, (text) => setFigure(scope.id, index, 'value', text))
      if (caption) editable(caption, (text) => setFigure(scope.id, index, lang, text))
    })
  }
}

/* --- Panel --------------------------------------------------------------- */

function button (label, onClick, className) {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = label
  if (className) el.className = className
  el.addEventListener('click', onClick)
  return el
}

function fileControl (system, kind, label, reason) {
  const wrap = document.createElement('label')
  wrap.className = 'ed__file'
  wrap.textContent = label

  if (reason) {
    const why = document.createElement('span')
    why.className = 'ed__why'
    why.textContent = ' — ' + reason
    wrap.appendChild(why)
    wrap.style.opacity = '.55'
    wrap.style.cursor = 'not-allowed'
    return wrap
  }

  const input = document.createElement('input')
  input.type = 'file'
  input.accept = kind === 'video' ? 'video/*' : 'image/*'
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0]
    input.value = ''
    if (!file) return
    try {
      await takeFile(system, kind, file)
      say(`${file.name} staged. Save to commit it.`, 'ok')
      render()
    } catch (err) {
      say(err.message, 'err')
    }
  })
  wrap.appendChild(input)
  return wrap
}

function systemBlock (system) {
  const access = accessState(system, t)
  const box = document.createElement('div')
  box.className = 'ed__sys'

  const title = document.createElement('h2')
  title.textContent = `${system.index} — ${system.id} — ${access.label}`
  box.appendChild(title)

  const noteRow = document.createElement('div')
  noteRow.className = 'ed__row'
  const noteLabel = document.createElement('span')
  noteLabel.className = 'ed__why'
  noteLabel.textContent = `note (${lang})`
  const note = document.createElement('textarea')
  note.rows = 2
  note.value = system[lang].note
  note.style.flex = '1 1 22rem'
  note.addEventListener('input', () => {
    setNote(system.id, note.value)
    const live = document.querySelector(`[data-system="${system.id}"] [data-field="note"]`)
    if (live) live.textContent = note.value
  })
  noteRow.append(noteLabel, note)
  box.appendChild(noteRow)

  const mediaRow = document.createElement('div')
  mediaRow.className = 'ed__row'
  mediaRow.append(
    fileControl(system, 'image', 'Add image',
      access.allowImage ? null : 'source is not public'),
    fileControl(system, 'video', 'Add video',
      access.allowVideo ? null : 'allowVideo is false')
  )
  box.appendChild(mediaRow)

  ;(system.media || []).forEach((item, index) => {
    const row = document.createElement('div')
    row.className = 'ed__row'
    const name = document.createElement('span')
    name.className = 'ed__why'
    name.textContent = `${index + 1}. ${item.type} ${item.src}`
    row.append(
      name,
      button('▲', () => { moveMedia(system.id, index, -1); render() }),
      button('▼', () => { moveMedia(system.id, index, 1); render() }),
      button('Remove', () => { removeMedia(system.id, index); render() })
    )
    box.appendChild(row)
  })

  return box
}

function render () {
  const scroll = panel ? panel.scrollTop : 0
  const held = message ? { text: message.textContent, cls: message.className } : null

  panel.textContent = ''
  const inner = document.createElement('div')
  inner.className = 'ed__in'

  const head = document.createElement('h2')
  head.textContent = readToken()
    ? 'Owner mode — token held for this tab only'
    : 'Owner mode — no token, nothing can be written'
  inner.appendChild(head)

  const controls = document.createElement('div')
  controls.className = 'ed__row'

  controls.appendChild(button(readToken() ? 'Replace token' : 'Connect token', () => {
    const entered = window.prompt(
      'GitHub personal access token with contents:write on this repository.\n' +
      'Held in this tab only. Never written to the repository or to localStorage.'
    )
    if (entered === null) return
    const trimmed = entered.trim()
    if (!trimmed) {
      say('No token entered.', 'err')
      return
    }
    writeToken(trimmed)
    say('Token held for this tab.', 'ok')
    render()
  }))

  if (readToken()) {
    controls.appendChild(button('Forget token', () => {
      writeToken(null)
      say('Token discarded.', 'ok')
      render()
    }))
  }

  const saveButton = button('Save to GitHub', async () => {
    saveButton.disabled = true
    try {
      const commit = await save()
      const sha = commit.sha.slice(0, 7)
      say(`Committed ${sha}. GitHub Pages will rebuild in a moment.`, 'ok')
    } catch (err) {
      say(err.message, 'err')
    } finally {
      saveButton.disabled = !readToken()
      render()
    }
  }, 'ed__save')
  saveButton.disabled = !readToken()
  if (!readToken()) saveButton.title = 'A token is required to write anything.'
  controls.appendChild(saveButton)

  controls.appendChild(button('Download content.json', download))
  inner.appendChild(controls)

  const scoped = pageSystemId()
  const systems = scoped ? draft.systems.filter((s) => s.id === scoped) : draft.systems
  for (const system of systems) inner.appendChild(systemBlock(system))

  message = document.createElement('p')
  message.className = held ? held.cls : 'ed__msg'
  message.textContent = held ? held.text : ''
  inner.appendChild(message)

  panel.appendChild(inner)
  panel.scrollTop = scroll
}

/* --- Boot ---------------------------------------------------------------- */

async function boot () {
  let response
  try {
    response = await fetch('/content.json', { cache: 'no-store' })
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
    draft = await response.json()
  } catch (err) {
    console.error('owner mode: content.json could not be loaded', err)
    return
  }

  if (!draft || !Array.isArray(draft.systems)) {
    console.error('owner mode: content.json has no systems array')
    return
  }

  panel = document.createElement('aside')
  panel.className = 'ed'
  panel.setAttribute('aria-label', 'Owner mode')
  document.body.appendChild(panel)
  document.body.classList.add('ed-on')

  render()
  bindFigures()
}

boot()
