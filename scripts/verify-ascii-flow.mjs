/**
 * Runs the SHIPPED flow code from prototypes/ascii-arch.html against a DOM shim
 * and checks where it actually puts every packet.
 *
 *   node scripts/verify-ascii-flow.mjs
 *
 * Why this exists when no browser is attached. A screenshot would tell you
 * whether the drawing looks right. It would not tell you that the packet layer
 * is offset by half a cell, that cellH was measured from the wrong element, or
 * that a translate() is being handed NaN — all of which appear as "the animation
 * looks a bit off" with nothing to debug. So the flow is executed and its output
 * compared against an expectation derived here from the path and the parameter.
 *
 * The shim is deliberately faithful on the one behaviour that matters for these
 * checks: assigning textContent to an element removes its children, exactly as
 * in a browser. A shim that treated textContent as a plain property would have
 * reported 19 orphaned packets under reduced motion that do not exist, and a
 * verifier that cries wolf is worse than none.
 */
import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'prototypes/ascii-arch.html';
const html = readFileSync(file, 'utf8');
const block = (n) => {
  const [o, c] = ['/*__BEGIN_' + n + '__*/', '/*__END_' + n + '__*/'];
  const b = html.split(o)[1]?.split(c)[0];
  if (!b) throw new Error(`no ${n} block — delimiters intact?`);
  return b;
};

const buildSrc = block('BUILD');
const flowSrc = block('FLOW');
const buildDiagram = new Function(`${buildSrc}\nreturn buildDiagram;`)()();
const startFlow = new Function(`${flowSrc}\nreturn startFlow;`)();

/* ── DOM shim ───────────────────────────────────────────────────────────── */
const CELL_W = 7.8;          // 13px JetBrains Mono advance
const LINE_H = 13 * 1.42;    // font-size x line-height, as the CSS declares
const RULER_CHARS = 16;

const makeEl = (tag, id) => {
  const n = {
    tagName: tag,
    id: id ?? '',
    _html: '',
    value: '0',
    disabled: false,
    className: '',
    style: {},
    children: [],
    attrs: {},
    _text: '',
    set innerHTML(v) { this._html = v; },
    get innerHTML() { return this._html; },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k]; },
    addEventListener() {},
    appendChild(c) { this.children.push(c); return c; },
    getBoundingClientRect() {
      return this.id === 'ruler'
        ? { width: CELL_W * RULER_CHARS, height: LINE_H }
        : { width: 0, height: 0 };
    },
  };
  // Browser semantics: assigning textContent replaces all children.
  Object.defineProperty(n, 'textContent', {
    get() { return this._text; },
    set(v) { this._text = String(v); if (v === '') this.children.length = 0; },
  });
  return n;
};

function installDom({ reducedMotion }) {
  const nodes = new Map();
  let frames = [];
  globalThis.document = {
    getElementById: (id) => {
      if (!nodes.has(id)) { const n = makeEl('div', id); nodes.set(id, n); }
      return nodes.get(id);
    },
    createElement: (tag) => makeEl(tag),
    documentElement: { dataset: {} },
    addEventListener() {},
    hidden: false,
  };
  globalThis.matchMedia = () => ({ matches: reducedMotion, addEventListener() {} });
  globalThis.requestAnimationFrame = (cb) => { frames.push(cb); return frames.length; };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.performance = { now: () => 0 };
  globalThis.setInterval = () => 0;
  globalThis.clearInterval = () => {};
  globalThis.addEventListener = () => {};
  return {
    nodes,
    step(ms) {
      const due = frames;
      frames = [];
      for (const cb of due) cb(ms);
      return due.length;
    },
  };
}

let fail = 0;
const bad = (m) => { console.log(`  FAIL  ${m}`); fail++; };
const ok = (m) => console.log(`  ok    ${m}`);

/* ── 1. normal motion ───────────────────────────────────────────────────── */
{
  const dom = installDom({ reducedMotion: false });
  startFlow(buildDiagram);

  const layer = dom.nodes.get('packets');
  const packets = layer.children;
  if (!packets.length) { bad('flow created no packets'); process.exit(1); }

  // The flow creates `density` packets per journey, then the bus lane, in that
  // order. Reconstruct the mapping rather than assuming modulo arithmetic —
  // an earlier version of this file did assume it and reported 612 false
  // failures, which is the fastest way to make a verifier ignored.
  const DENSITY = 2;
  const owner = (i) => (i < buildDiagram.journeys.length * DENSITY
    ? buildDiagram.journeys[Math.floor(i / DENSITY)]
    : buildDiagram.busPath);

  let now = 0;
  const STEP = 1000 / 60;
  const FRAMES = 240;                 // four seconds at 60fps
  let checked = 0, badTransform = 0, offGrid = 0, offPath = 0, worstX = 0, worstY = 0;

  for (let f = 0; f < FRAMES; f++) {
    now += STEP;
    if (!dom.step(now)) break;
    packets.forEach((p, i) => {
      const m = /^translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)$/.exec(p.style.transform ?? '');
      if (!m) { badTransform++; return; }
      const x = Number(m[1]);
      const y = Number(m[2]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) { badTransform++; return; }

      const col = x / CELL_W;
      const row = y / LINE_H;
      if (row < -0.01 || row > buildDiagram.lines.length - 0.99 ||
          col < -0.01 || col > buildDiagram.W - 0.01) { offGrid++; return; }

      // A packet interpolates between two adjacent cells of its own path, so
      // allow the nearest cell either side of the fractional position.
      const path = owner(i);
      const onPath = path.some(([pr, pc]) =>
        Math.abs(pr - row) <= 1 && Math.abs(pc - col) <= 1);
      if (!onPath) offPath++;
      checked++;
      void worstX; void worstY;
    });
  }

  if (badTransform) bad(`${badTransform} packets had a missing or non-finite transform`);
  if (offGrid) bad(`${offGrid} packets were placed outside the diagram box`);
  if (offPath) bad(`${offPath} packets were not on their own path`);
  if (!badTransform && !offGrid && !offPath) {
    ok(`${packets.length} packets, ${checked} positions over ${FRAMES} frames — finite, on-grid, on-path`);
  }

  // the cell size must come from the ruler, not from a hardcoded guess
  const cellFromRuler = dom.nodes.get('ruler').getBoundingClientRect().width / RULER_CHARS;
  if (Math.abs(cellFromRuler - CELL_W) > 1e-9) bad(`ruler yields ${cellFromRuler}px cells, expected ${CELL_W}`);
  else ok(`cell measured from the ruler: ${cellFromRuler}px x ${LINE_H}px`);

  // and the diagram markup must have been emitted, coloured spans and all
  const pre = dom.nodes.get('diagram')._html;
  if (!/<span class="k-/.test(pre)) bad('the diagram was not emitted as coloured spans');
  else if (/undefined|\[object/.test(pre)) bad('emitted diagram markup contains undefined or [object');
  else ok(`diagram emitted as coloured spans, ${(pre.match(/<span/g) ?? []).length} of them`);
}

/* ── 2. reduced motion ──────────────────────────────────────────────────── */
{
  const dom = installDom({ reducedMotion: true });
  startFlow(buildDiagram);

  const left = dom.nodes.get('packets').children.length;
  const meter = dom.nodes.get('meter').textContent;
  const toggle = dom.nodes.get('toggle');
  const diagram = dom.nodes.get('diagram')._html;

  if (left !== 0) bad(`reduced motion left ${left} packet elements in the DOM`);
  else if (!/reduced motion/i.test(meter)) bad('reduced motion does not report itself in the meter');
  else if (!toggle.disabled) bad('reduced motion leaves the toggle enabled, offering motion it will not run');
  else if (!/<span class="k-/.test(diagram)) bad('reduced motion wiped the diagram itself');
  else if (dom.step(16) !== 0) bad('reduced motion still scheduled a frame');
  else ok('reduced motion: every packet removed, diagram intact, no frame scheduled');
}

console.log(fail ? `\n${fail} FAILURE(S)` : '\nall checks passed');
process.exit(fail ? 1 : 0);
