/* ==========================================================================
   Four system diagrams, hand-drawn in markup. Never a screenshot, never an
   export from a real system.

   Each flow exists at two sizes: `card` for the home page grid, `lane` for the
   case study, where horizontal bands carry labels. Exactly one node per diagram
   is in signal colour — the decision that system is known for.

   Every colour comes from a CSS class so the tokens apply, including inside the
   inverted section. All text is middle-anchored: the RTL mirror in styles.css
   flips the flow group and counter-flips each <text> around its own box, which
   is only exact when the anchor sits at that box's centre.
   ========================================================================== */

/* One card height for all four flows: differing aspect ratios would render at
   differing heights and misalign the text below them in the grid. */
const CARD_H = 160
const CARD = { w: 460, box: 100, h: 42, cols: [6, 122, 238, 354] }
const LANE = { w: 720, box: 124, h: 52, cols: [112, 264, 416, 568], gutter: 52 }

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* Baselines for 1 or 2 lines of label, vertically centred in the box. */
function labelLines (lines, cx, cy, size, signal) {
  const lead = size + 2
  const first = cy + size / 3 - ((lines.length - 1) * lead) / 2
  const cls = signal ? 'dg__t dg__t--sig' : 'dg__t'
  return lines
    .map((line, i) =>
      `<text class="${cls}" x="${cx}" y="${(first + i * lead).toFixed(1)}" text-anchor="middle">${esc(line)}</text>`)
    .join('')
}

function node (S, col, y, lines, signal, size) {
  const x = S.cols[col]
  const cx = x + S.box / 2
  const cy = y + S.h / 2
  const cls = signal ? 'dg__box dg__box--sig' : 'dg__box'
  return `<rect class="${cls}" x="${x}" y="${y}" width="${S.box}" height="${S.h}"/>` +
    labelLines(lines, cx, cy, size, signal)
}

/* An arrowhead is an explicit triangle rather than a <marker>: several diagrams
   share a page, and markers would need unique ids per instance. */
function head (x, y) {
  return `<path class="dg__head" d="M${x},${y} L${x - 5},${y - 3} L${x - 5},${y + 3} Z"/>`
}

/* Straight run between two columns, on one band. */
function link (S, fromCol, toCol, y) {
  const x1 = S.cols[fromCol] + S.box
  const x2 = S.cols[toCol]
  return `<path class="dg__line" d="M${x1},${y} H${x2 - 5}"/>` + head(x2, y)
}

/* Elbow: out of a box, along a shared vertical spine, into a box on another
   band. Always ends in a rightward segment, so the head is always right-facing. */
function elbow (S, fromCol, fromY, toCol, toY) {
  const x1 = S.cols[fromCol] + S.box
  const x2 = S.cols[toCol]
  const spine = x1 + (x2 - x1) / 2
  return `<path class="dg__line" d="M${x1},${fromY} H${spine} V${toY} H${x2 - 5}"/>` + head(x2, toY)
}

function laneLabel (S, text, y) {
  return `<text class="dg__t dg__lane" x="${S.gutter}" y="${y}" text-anchor="middle">${esc(text)}</text>`
}

/* --- The four flows ------------------------------------------------------- */

const FLOWS = {
  traffic: {
    en: {
      desc: 'Road data flows through an invariant gate into a routing graph. Below it, video flows through tiled inference into tracking. Both feed a serving API.',
      nodes: { roadData: ['Road data'], gate: ['Invariant', 'gate'], graph: ['Routing', 'graph'], video: ['Video'], infer: ['Tiled', 'inference'], track: ['Tracking'], serve: ['Serving', 'API'] },
      lanes: { a: 'Road network', b: 'Vision' }
    },
    ar: {
      desc: 'بيانات الطرق تمرّ ببوابة تحقّق إلى رسم التوجيه. وتحتها الفيديو يمرّ باستدلال مُبلَّط إلى التتبّع. وكلاهما يغذّي واجهة الخدمة.',
      nodes: { roadData: ['بيانات الطرق'], gate: ['بوابة', 'التحقّق'], graph: ['رسم', 'التوجيه'], video: ['فيديو'], infer: ['استدلال', 'مُبلَّط'], track: ['تتبّع'], serve: ['واجهة', 'الخدمة'] },
      lanes: { a: 'شبكة الطرق', b: 'الرؤية' }
    },
    card (S, t, z) {
      const a = 24; const b = 94; const ca = a + S.h / 2; const cb = b + S.h / 2; const cs = 69 + S.h / 2
      return {
        height: CARD_H,
        body:
          node(S, 0, a, t.nodes.roadData, false, z) + node(S, 1, a, t.nodes.gate, true, z) + node(S, 2, a, t.nodes.graph, false, z) +
          node(S, 0, b, t.nodes.video, false, z) + node(S, 1, b, t.nodes.infer, false, z) + node(S, 2, b, t.nodes.track, false, z) +
          node(S, 3, 69, t.nodes.serve, false, z) +
          link(S, 0, 1, ca) + link(S, 1, 2, ca) + link(S, 0, 1, cb) + link(S, 1, 2, cb) +
          elbow(S, 2, ca, 3, cs) + elbow(S, 2, cb, 3, cs)
      }
    },
    lane (S, t, z) {
      const a = 24; const b = 124; const ca = a + S.h / 2; const cb = b + S.h / 2; const cs = 74 + S.h / 2
      return {
        height: 200,
        body:
          laneLabel(S, t.lanes.a, ca) + laneLabel(S, t.lanes.b, cb) +
          node(S, 0, a, t.nodes.roadData, false, z) + node(S, 1, a, t.nodes.gate, true, z) + node(S, 2, a, t.nodes.graph, false, z) +
          node(S, 0, b, t.nodes.video, false, z) + node(S, 1, b, t.nodes.infer, false, z) + node(S, 2, b, t.nodes.track, false, z) +
          node(S, 3, 74, t.nodes.serve, false, z) +
          link(S, 0, 1, ca) + link(S, 1, 2, ca) + link(S, 0, 1, cb) + link(S, 1, 2, cb) +
          elbow(S, 2, ca, 3, cs) + elbow(S, 2, cb, 3, cs)
      }
    }
  },

  feedback: {
    en: {
      desc: 'An intake API feeds leased jobs, which branch into an agent pipeline and a deterministic statistics layer. Both converge on a bilingual report.',
      nodes: { intake: ['Intake API'], jobs: ['Leased', 'jobs'], agents: ['Agent', 'pipeline'], stats: ['Statistics', 'layer'], report: ['Bilingual', 'report'] },
      lanes: { a: 'Intake', b: 'Deliberation', c: 'Statistics' }
    },
    ar: {
      desc: 'واجهة الاستقبال تغذّي مهامّ مؤجَّرة تتفرّع إلى خط وكلاء وطبقة إحصائية حتمية. وكلاهما يلتقي في تقرير ثنائي اللغة.',
      nodes: { intake: ['واجهة الاستقبال'], jobs: ['مهام', 'مؤجَّرة'], agents: ['خط', 'الوكلاء'], stats: ['الطبقة', 'الإحصائية'], report: ['تقرير', 'ثنائي اللغة'] },
      lanes: { a: 'الاستقبال', b: 'التداول', c: 'الإحصاء' }
    },
    card (S, t, z) {
      const m = 59; const u = 14; const d = 104
      const cm = m + S.h / 2; const cu = u + S.h / 2; const cd = d + S.h / 2
      return {
        height: CARD_H,
        body:
          node(S, 0, m, t.nodes.intake, false, z) + node(S, 1, m, t.nodes.jobs, false, z) +
          node(S, 2, u, t.nodes.agents, false, z) + node(S, 2, d, t.nodes.stats, true, z) +
          node(S, 3, m, t.nodes.report, false, z) +
          link(S, 0, 1, cm) + elbow(S, 1, cm, 2, cu) + elbow(S, 1, cm, 2, cd) +
          elbow(S, 2, cu, 3, cm) + elbow(S, 2, cd, 3, cm)
      }
    },
    lane (S, t, z) {
      const a = 24; const b = 100; const c = 176
      const ca = a + S.h / 2; const cb = b + S.h / 2; const cc = c + S.h / 2; const cr = 138 + S.h / 2
      return {
        height: 250,
        body:
          laneLabel(S, t.lanes.a, ca) + laneLabel(S, t.lanes.b, cb) + laneLabel(S, t.lanes.c, cc) +
          node(S, 0, a, t.nodes.intake, false, z) + node(S, 1, a, t.nodes.jobs, false, z) +
          node(S, 2, b, t.nodes.agents, false, z) + node(S, 2, c, t.nodes.stats, true, z) +
          node(S, 3, 138, t.nodes.report, false, z) +
          link(S, 0, 1, ca) + elbow(S, 1, ca, 2, cb) + elbow(S, 1, ca, 2, cc) +
          elbow(S, 2, cb, 3, cr) + elbow(S, 2, cc, 3, cr)
      }
    }
  },

  crisis: {
    en: {
      desc: 'An incident passes an eligibility gate into a state machine, which branches to a calibrated score or to a deterministic fallback.',
      nodes: { incident: ['Incident'], gate: ['Eligibility', 'gate'], machine: ['State', 'machine'], score: ['Calibrated', 'score'], fallback: ['Fallback'] },
      lanes: { a: 'Intake', b: 'Scored path', c: 'Degraded path' }
    },
    ar: {
      desc: 'الحادثة تمرّ ببوابة أهلية إلى آلة حالات تتفرّع إلى درجة مُعايَرة أو إلى بديل حتمي.',
      nodes: { incident: ['حادثة'], gate: ['بوابة', 'الأهلية'], machine: ['آلة', 'الحالات'], score: ['درجة', 'مُعايَرة'], fallback: ['بديل حتمي'] },
      lanes: { a: 'الاستقبال', b: 'المسار المُقيَّم', c: 'المسار البديل' }
    },
    card (S, t, z) {
      const m = 59; const u = 14; const d = 104
      const cm = m + S.h / 2; const cu = u + S.h / 2; const cd = d + S.h / 2
      return {
        height: CARD_H,
        body:
          node(S, 0, m, t.nodes.incident, false, z) + node(S, 1, m, t.nodes.gate, true, z) + node(S, 2, m, t.nodes.machine, false, z) +
          node(S, 3, u, t.nodes.score, false, z) + node(S, 3, d, t.nodes.fallback, false, z) +
          link(S, 0, 1, cm) + link(S, 1, 2, cm) + elbow(S, 2, cm, 3, cu) + elbow(S, 2, cm, 3, cd)
      }
    },
    lane (S, t, z) {
      const a = 24; const b = 100; const c = 176
      const ca = a + S.h / 2; const cb = b + S.h / 2; const cc = c + S.h / 2
      return {
        height: 250,
        body:
          laneLabel(S, t.lanes.a, ca) + laneLabel(S, t.lanes.b, cb) + laneLabel(S, t.lanes.c, cc) +
          node(S, 0, a, t.nodes.incident, false, z) + node(S, 1, a, t.nodes.gate, true, z) + node(S, 2, a, t.nodes.machine, false, z) +
          node(S, 3, b, t.nodes.score, false, z) + node(S, 3, c, t.nodes.fallback, false, z) +
          link(S, 0, 1, ca) + link(S, 1, 2, ca) + elbow(S, 2, ca, 3, cb) + elbow(S, 2, ca, 3, cc)
      }
    }
  },

  agribot: {
    en: {
      desc: 'IoT sensors feed a feature build, which feeds an XGBoost model, which produces a recommendation.',
      nodes: { sensors: ['IoT sensors'], features: ['Feature', 'build'], model: ['XGBoost'], rec: ['Recommen-', 'dation'] },
      lanes: { a: 'Field', b: 'On device' }
    },
    ar: {
      desc: 'حسّاسات إنترنت الأشياء تغذّي بناء السمات، الذي يغذّي نموذج XGBoost، الذي يُنتج التوصية.',
      nodes: { sensors: ['حسّاسات'], features: ['بناء', 'السمات'], model: ['XGBoost'], rec: ['توصية'] },
      lanes: { a: 'الحقل', b: 'على الجهاز' }
    },
    card (S, t, z) {
      const y = 59; const c = y + S.h / 2
      return {
        height: CARD_H,
        body:
          node(S, 0, y, t.nodes.sensors, false, z) + node(S, 1, y, t.nodes.features, false, z) +
          node(S, 2, y, t.nodes.model, true, z) + node(S, 3, y, t.nodes.rec, false, z) +
          link(S, 0, 1, c) + link(S, 1, 2, c) + link(S, 2, 3, c)
      }
    },
    lane (S, t, z) {
      const a = 24; const b = 100; const ca = a + S.h / 2; const cb = b + S.h / 2
      return {
        height: 175,
        body:
          laneLabel(S, t.lanes.a, ca) + laneLabel(S, t.lanes.b, cb) +
          node(S, 0, a, t.nodes.sensors, false, z) + node(S, 1, a, t.nodes.features, false, z) +
          node(S, 2, b, t.nodes.model, true, z) + node(S, 3, b, t.nodes.rec, false, z) +
          link(S, 0, 1, ca) + elbow(S, 1, ca, 2, cb) + link(S, 2, 3, cb)
      }
    }
  }
}

export const DIAGRAM_IDS = Object.keys(FLOWS)

/**
 * @param {string} id   one of DIAGRAM_IDS
 * @param {string} lang 'en' | 'ar'
 * @param {string} size 'card' | 'lane'
 */
export function diagram (id, lang, size) {
  const flow = FLOWS[id]
  if (!flow) throw new Error(`unknown diagram: ${id}`)
  const t = flow[lang]
  if (!t) throw new Error(`diagram ${id} has no ${lang} labels`)

  const S = size === 'lane' ? LANE : CARD
  const drawn = size === 'lane' ? flow.lane(S, t, 12) : flow.card(S, t, 11)

  return `<svg class="dg dg--${size}" viewBox="0 0 ${S.w} ${drawn.height}" ` +
    `role="img" aria-label="${esc(t.desc)}" focusable="false">` +
    `<g class="dg__flow">${drawn.body}</g></svg>`
}

export function diagramDescription (id, lang) {
  return FLOWS[id][lang].desc
}
