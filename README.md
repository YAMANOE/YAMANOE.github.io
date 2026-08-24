# yamanoe.github.io

The portfolio of Yaman Khaled Obaidat, AI / ML engineer. Ten pages: a home page
and four system case studies, each published in two real indexable languages —
English at `/`, Arabic at `/ar/` — rather than as a runtime string swap.

Static HTML, one stylesheet and two small scripts. No framework, no npm, no
dependencies, and nothing to build at deploy time: the repository root *is* the
site and GitHub Pages serves it as-is from `main`, with `.nojekyll` keeping
Jekyll out of the way.

## How content flows

`content.json` is the source of truth for every system: title, role, note,
context, the four decision blocks, the figures, the media list, and the two
flags that govern access. A shared render module turns it into finished HTML,
and it is used by both callers:

```
content.json
     |
     +-- render/render.mjs  (also render/strings.mjs, render/diagrams.mjs)
     |         |
     |         +-- tools/sync.mjs   Node, run by hand
     |         +-- edit.js          the browser, in owner mode
     v
ten pages with their content inline, plus 404.html and sitemap.xml
```

Because the content ships inline, a page needs no JavaScript to be read and
fetches no JSON to render itself. Because both callers share one renderer, a
save from owner mode and a run of `sync.mjs` produce byte-identical files.

```sh
node tools/sync.mjs           # regenerate the ten pages from content.json
node tools/sync.mjs --check   # exit 1 if anything on disk has drifted
node --test tools/test.mjs    # 23 assertions, zero dependencies
```

`render/` and `tools/` are authoring-time only. No page ever fetches them.

## Access rules live in the data

Two fields on each system decide everything visible about its source, so the
marker, the label, the repository button and the media controls cannot disagree:

| Field | False | True |
|---|---|---|
| `sourcePublic` | amber marker, "Source not public", repository button disabled, screenshots blocked in owner mode | green marker, "Source public", live repository button, screenshots allowed |
| `allowVideo` | video upload disabled in owner mode, with the reason shown | video upload allowed |

`accessState()` in [render/render.mjs](render/render.mjs) is the only place that
reads them. A `repoUrl` left filled in on a private system is discarded rather
than rendered — there is a test for it.

## Owner mode

Append `?edit=1` to any page. There is no login: any secret shipped in the
JavaScript would be public, so a GitHub personal access token with
`contents:write` is the credential. It is held in `sessionStorage` for the life
of the tab and nowhere else — never localStorage, never a cookie, never
committed. Without a token nothing can be written, so a stranger who finds the
parameter sees controls that do nothing.

Owner mode edits the note, the figure values and captions, and the media list
(add image, add video, remove, reorder). **Save to GitHub** writes one atomic
commit through the Git Data API — blobs, tree, commit, ref — carrying the media,
the updated `content.json` and every re-rendered page together, so a failure
partway through cannot leave the site half-updated. **Download content.json** is
independent of the token and always works; commit the file and run
`node tools/sync.mjs`.

## Two directions, one stylesheet

Layout is written in logical properties only — the words `left` and `right`
appear in no layout rule. Everything that genuinely differs between the scripts
is a custom property overridden exactly once, in the `[dir="rtl"]` block:
smaller body at a longer leading, shorter measure, looser heading leading, no
tracking, and IBM Plex Sans Arabic in place of IBM Plex Serif, which has no
Arabic glyphs and is bound to `[dir="ltr"]` headings so no Arabic glyph can fall
through to it. Tracking is switched off unconditionally under `[dir="rtl"]`:
Arabic letterforms join, and tracking breaks the joins.

The system diagrams are hand-drawn SVG — never a screenshot, never an export
from a real system. In Arabic the flow mirrors so arrows follow the reading
direction, while each label counter-mirrors around its own box so the glyphs
stay the right way round.

## Local preview

Absolute asset paths (`/styles.css`, `/main.js`) mean the pages must be served
from a document root, not opened as `file://`. Any static server does:

```sh
python3 -m http.server 8000
```

Then <http://localhost:8000/> and <http://localhost:8000/ar/>.

## Layout

```
content.json              systems, both languages — the source of truth
render/                   strings.mjs, diagrams.mjs, render.mjs
tools/                    sync.mjs, test.mjs

index.html                ar/index.html
work/*.html               ar/work/*.html      four systems each

styles.css                shared, both directions
main.js                   language memory, progress rule, section index, reveal
edit.js                   owner mode, fetched only on ?edit=1

assets/                   favicon.svg, og-image.png, work/ (media)
404.html                  served by GitHub Pages on unknown paths
robots.txt sitemap.xml .nojekyll
```
