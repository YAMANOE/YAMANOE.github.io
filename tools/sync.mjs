#!/usr/bin/env node
/* ==========================================================================
   content.json -> the ten pages, 404 and sitemap.

   Authoring-time only. GitHub Pages serves the repository root as-is; nothing
   here runs at deploy. Owner mode reaches the same output through the same
   render module, so a save from the browser and a run of this script produce
   byte-identical files.

     node tools/sync.mjs            write
     node tools/sync.mjs --check    exit 1 if anything on disk has drifted
   ========================================================================== */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildAll } from '../render/render.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')

/* lastmod is passed in, never read from the clock, so a re-run with unchanged
   content is a no-op rather than a one-line diff. */
function lastmodFrom (content) {
  const flag = process.argv.find((a) => a.startsWith('--lastmod='))
  if (flag) return flag.slice('--lastmod='.length)
  if (content.lastmod) return content.lastmod
  return new Date().toISOString().slice(0, 10)
}

function read (path) {
  try {
    return readFileSync(join(ROOT, path), 'utf8')
  } catch (err) {
    if (err.code === 'ENOENT') return null
    throw err
  }
}

let content
try {
  content = JSON.parse(readFileSync(join(ROOT, 'content.json'), 'utf8'))
} catch (err) {
  console.error(`content.json could not be read: ${err.message}`)
  process.exit(1)
}

if (!content || !Array.isArray(content.systems) || !content.systems.length) {
  console.error('content.json has no systems array')
  process.exit(1)
}

const files = buildAll(content, lastmodFrom(content))

let changed = 0
for (const [path, body] of Object.entries(files)) {
  const current = read(path)
  if (current === body) continue
  changed += 1
  if (check) {
    console.error(`drifted: ${path}`)
    continue
  }
  mkdirSync(dirname(join(ROOT, path)), { recursive: true })
  writeFileSync(join(ROOT, path), body, 'utf8')
  console.log(`${current === null ? 'wrote  ' : 'updated'} ${path}`)
}

if (check) {
  if (changed) {
    console.error(`\n${changed} file(s) differ from content.json. Run: node tools/sync.mjs`)
    process.exit(1)
  }
  console.log(`${Object.keys(files).length} files match content.json`)
} else {
  console.log(changed ? `\n${changed} of ${Object.keys(files).length} file(s) written` : 'already up to date')
}
