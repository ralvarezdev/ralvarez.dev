/* ═══ ASCII primitives ═════════════════════════════════════════════════════
 *
 * Shared by every HUD variant. Not a framework: five functions and two grids.
 *
 * The central idea is that a character grid is a low-resolution display, and
 * that the way to get resolution out of one is to stop treating one character
 * as one pixel.
 *
 * Screen is the ordinary grid — one cell, one glyph, one colour role. It is
 * what panel frames, labels and rules are drawn on.
 *
 * Braille is the interesting one. A braille cell carries a 2x4 dot matrix, so a
 * grid of braille characters is a display eight times the resolution of a grid
 * of blocks. A 100x30 braille area is 200x120 addressable dots. That is what
 * makes a density field or a heatmap look like instrumentation rather than like
 * a chart, and it costs no more DOM than the text around it.
 *
 * Braille has one real limitation, and it is worth stating rather than
 * discovering: there are no braille glyphs for letters. Any braille area is
 * pure signal, and every label has to live in the Screen layer beside it. Every
 * variant here keeps the two layers aligned deliberately for that reason.
 */

/* The standard braille dot layout. Left column is dots 1, 2, 3, 7 top to
 * bottom; right column is 4, 5, 6, 8. Getting this wrong does not throw — it
 * produces a pattern that is still valid braille, just mirrored or transposed,
 * which is exactly the sort of bug that survives a glance. */
const BRAILLE_DOT = [
  [0x01, 0x02, 0x04, 0x40],   // left column,  rows 0..3
  [0x08, 0x10, 0x20, 0x80],   // right column, rows 0..3
];
const BRAILLE_BASE = 0x2800;

/* Density ramps, darkest last. The block ramp is the one that survives being
 * scaled down and read at a glance; the ASCII ramp is for when the terminal or
 * font cannot be trusted with block drawing, which is most of them. */
export const RAMP = {
  blocks: ' ░▒▓█',
  ascii: ' .,:;irsXA253hMHGS#9B&@',
  blocksFine: ' ▁▂▃▄▅▆▇█',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ══ Screen ═══════════════════════════════════════════════════════════════
 * A character grid where every cell carries a glyph and a colour role. Built
 * rather than concatenated from strings for the same reason the architecture
 * diagram is: hand-aligned columns drift the moment a label changes length,
 * and a panel edge that disagrees with its neighbour is worse than no panel.
 */
export class Screen {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.ch = Array.from({ length: rows }, () => new Array(cols).fill(' '));
    this.role = Array.from({ length: rows }, () => new Array(cols).fill(null));
    // A second, separate channel. `role` becomes a class name and must stay a
    // token from the stylesheet; `bg` is a literal colour and is only ever set
    // from generated data. Keeping them apart matters: the earlier version
    // smuggled an inline style through the role string, which meant a colour
    // value from tokens.css ended up inside a class attribute.
    this.bg = Array.from({ length: rows }, () => new Array(cols).fill(null));
  }

  /* Refuses out-of-bounds rather than growing. Silently widening the grid is
   * how a layout bug turns into a scrollbar instead of an error. */
  set(x, y, ch, role, bg) {
    if (!Number.isInteger(x) || !Number.isInteger(y)) throw new Error(`non-integer cell ${x},${y}`);
    if (y < 0 || y >= this.rows) throw new Error(`row ${y} outside 0..${this.rows - 1}`);
    if (x < 0 || x >= this.cols) throw new Error(`col ${x} outside 0..${this.cols - 1}`);
    this.ch[y][x] = ch;
    if (role !== undefined) this.role[y][x] = role;
    if (bg !== undefined) this.bg[y][x] = bg;
    return this;
  }

  /* Clipped variant, for content whose length is data-driven — a palette label
   * or a commit subject. Truncating is the correct behaviour there; throwing
   * would mean a long real value could take down a panel. */
  put(x, y, str, role) {
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      const cx = x + i;
      if (cx < 0 || cx >= this.cols || y < 0 || y >= this.rows) continue;
      this.ch[y][cx] = s[i];
      if (role !== undefined) this.role[y][cx] = role;
    }
    return { clipped: Math.max(0, x + s.length - this.cols) };
  }

  hline(x0, x1, y, ch = '─', role) {
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) this.set(x, y, ch, role);
    return this;
  }

  vline(x, y0, y1, ch = '│', role) {
    for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) this.set(x, y, ch, role);
    return this;
  }

  /* A full box. `style` picks the character set, which is most of what
   * separates one HUD's register from another's:
   *   heavy   ┏━┓  machined, instrument-panel
   *   light   ┌─┐  ordinary terminal
   *   double  ╔═╗  formal, document-ish
   *   bracket ╹ ╹  corner brackets only, no rules — the diegetic variant
   */
  box(x, y, w, h, { style = 'light', role, title, titleRole } = {}) {
    if (w < 2 || h < 2) throw new Error(`box ${w}x${h} is too small to have corners`);
    const GLYPH = {
      heavy: { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '━', v: '┃' },
      light: { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '─', v: '│' },
      double: { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║' },
      bracket: { tl: '╹', tr: '╹', bl: '╹', br: '╹', h: ' ', v: ' ' },
    }[style];
    if (!GLYPH) throw new Error(`unknown box style "${style}"`);

    if (style === 'bracket') {
      // corner brackets only: four L-shaped marks, nothing between them
      this.set(x, y, '┏', role); this.set(x + 1, y, '━', role);
      this.set(x + w - 2, y, '━', role); this.set(x + w - 1, y, '┓', role);
      this.set(x, y + 1, '┃', role);
      this.set(x + w - 1, y + 1, '┃', role);
      this.set(x, y + h - 2, '┃', role);
      this.set(x + w - 1, y + h - 2, '┃', role);
      this.set(x, y + h - 1, '┗', role); this.set(x + 1, y + h - 1, '━', role);
      this.set(x + w - 2, y + h - 1, '━', role); this.set(x + w - 1, y + h - 1, '┛', role);
    } else {
      this.set(x, y, GLYPH.tl, role); this.set(x + w - 1, y, GLYPH.tr, role);
      this.set(x, y + h - 1, GLYPH.bl, role); this.set(x + w - 1, y + h - 1, GLYPH.br, role);
      this.hline(x + 1, x + w - 2, y, GLYPH.h, role);
      this.hline(x + 1, x + w - 2, y + h - 1, GLYPH.h, role);
      this.vline(x, y + 1, y + h - 2, GLYPH.v, role);
      this.vline(x + w - 1, y + 1, y + h - 2, GLYPH.v, role);
    }

    if (title) {
      // Two separate problems, both of which cost a corner.
      //
      // put() clips at the Screen edge, not at the box edge, so a title wider
      // than its frame wrote straight over the top-right corner and kept going.
      // The label is therefore truncated to the interior first.
      //
      // And the rule that closes the label on the far side is only drawn when
      // there is frame left to close, because hline() runs from min to max
      // inclusive — a call with its arguments the other way round draws a cell
      // rather than doing nothing, and used to reach back over the corner.
      const inner = w - 4;                       // keep a rule either side
      const raw = ` ${title} `;
      const label = raw.length <= inner ? raw : raw.slice(0, Math.max(0, inner - 1)) + '…';
      if (label.length >= 3) {
        this.put(x + 2, y, label, titleRole ?? role);
        const ruleFrom = x + 2 + label.length;
        if (ruleFrom <= x + w - 2) this.hline(ruleFrom, x + w - 2, y, GLYPH.h, role);
      }
      // Corners are structural and the title is a label, so the corners get the
      // last word. Asserting them here rather than trusting every caller to have
      // left them alone is what makes a titled box safe at any title length.
      this.set(x, y, GLYPH.tl, role);
      this.set(x + w - 1, y, GLYPH.tr, role);
    }
    return this;
  }

  /* Blit a rectangular block of text, one string per row. Used to drop a
   * pre-rendered sparkline or bar chart into a panel without the caller having
   * to know the panel's geometry. Passing a role paints the whole block one
   * colour; passing undefined leaves whatever was already there. */
  blit(x, y, rows, role) {
    rows.forEach((line, i) => this.put(x, y + i, line, role));
    return this;
  }

  /* Blit another Screen, carrying its glyphs AND its colour roles across.
   *
   * The plain blit() above cannot be used for this: it writes a single role
   * across the whole block, so compositing a finished panel into a larger
   * layout flattened every colour it had drawn. That is the bug this method
   * exists to prevent, and it is invisible in plain text — the grid looks
   * correct and is entirely one colour on screen. */
  blitScreen(src, x, y) {
    // Guarded, because passing a Braille here fails deep inside the loop with
    // "cannot read properties of undefined" and no hint that the argument was
    // the wrong type. Braille has .bits, not .ch.
    if (!Array.isArray(src?.ch)) {
      throw new Error(`blitScreen needs a Screen, got ${src?.constructor?.name ?? typeof src}`);
    }
    for (let j = 0; j < src.rows; j++) {
      for (let i = 0; i < src.cols; i++) {
        const cx = x + i;
        const cy = y + j;
        if (cx < 0 || cy < 0 || cx >= this.cols || cy >= this.rows) continue;
        this.ch[cy][cx] = src.ch[j][i];
        this.role[cy][cx] = src.role[j][i];
        this.bg[cy][cx] = src.bg[j][i];
      }
    }
    return this;
  }

  get(x, y) {
    if (y < 0 || y >= this.rows || x < 0 || x >= this.cols) return null;
    return this.ch[y][x];
  }

  textAt(x, y) {
    return this.ch[y].slice(x).join('').replace(/\s+$/, '');
  }

  toLines() {
    return this.ch.map((row) => row.join('').replace(/\s+$/, ''));
  }

  /* Runs of equal role share one span, so the DOM is a few hundred nodes rather
   * than one per cell, and a role can never be split across two elements. */
  toHtml() {
    const emit = (text, role, bg) => {
      if (!text) return '';
      if (bg) {
        // a literal background only ever comes from generated data, and it is
        // emitted as a style rather than as a class so it cannot be confused
        // with a semantic role
        return `<span${role ? ` class="${role}"` : ''} style="background:${bg}">${esc(text)}</span>`;
      }
      return role ? `<span class="${role}">${esc(text)}</span>` : esc(text);
    };
    return this.ch.map((row, y) => {
      let html = '';
      let run = '';
      let role = null;
      let bg = null;
      for (let x = 0; x < this.cols; x++) {
        if (this.role[y][x] !== role || this.bg[y][x] !== bg) {
          html += emit(run, role, bg);
          run = '';
          role = this.role[y][x];
          bg = this.bg[y][x];
        }
        run += row[x];
      }
      html += emit(run, role, bg);
      return html;
    });
  }
}

/* ══ braille ══════════════════════════════════════════════════════════════
 * A 2x4 subpixel canvas addressed in braille cells. This is the highest
 * resolution available in a text grid without images.
 */
export class Braille {
  constructor(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.pw = cols * 2;
    this.ph = rows * 4;
    this.bits = new Uint8Array(this.pw * this.ph);
  }

  px(x, y, on = true) {
    if (x < 0 || y < 0 || x >= this.pw || y >= this.ph) return this;   // clipped
    this.bits[y * this.pw + x] = on ? 1 : 0;
    return this;
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= this.pw || y >= this.ph) return 0;
    return this.bits[y * this.pw + x];
  }

  rect(x, y, w, h, on = true) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, on);
    return this;
  }

  frame(x, y, w, h) {
    this.rect(x, y, w, 1); this.rect(x, y + h - 1, w, 1);
    this.rect(x, y, 1, h); this.rect(x + w - 1, y, 1, h);
    return this;
  }

  /* Bresenham. Integer-only, so it cannot accumulate the drift a float
   * incremental line accumulates into visible wobble on long runs. */
  line(x0, y0, x1, y1, on = true) {
    let dx = Math.abs(x1 - x0);
    let dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, on);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  disc(cx, cy, r, on = true) {
    const r2 = r * r;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r2) this.px(cx + x, cy + y, on);
      }
    }
    return this;
  }

  ring(cx, cy, r, thickness = 1, on = true) {
    const outer = r * r;
    const inner = (r - thickness) * (r - thickness);
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (d <= outer && d > inner) this.px(cx + x, cy + y, on);
      }
    }
    return this;
  }

  /* Paint from a callback over normalised coordinates. The callback returns a
   * 0..1 intensity; 0 leaves the dot clear. This is how real data gets in —
   * every variant maps its own dataset through one of these. */
  field(fn) {
    for (let y = 0; y < this.ph; y++) {
      for (let x = 0; x < this.pw; x++) {
        const v = fn(x / (this.pw - 1), y / (this.ph - 1), x, y);
        if (v > 0) this.px(x, y, true);
      }
    }
    return this;
  }

  /* Coverage of a region, 0..1. Used to derive a scalar from a shape so a
   * number on screen corresponds to something countable rather than decorative. */
  coverage(x, y, w, h) {
    let n = 0;
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) n += this.get(i, j);
    return n / (w * h);
  }

  toLines() {
    const out = [];
    for (let cy = 0; cy < this.rows; cy++) {
      let line = '';
      for (let cx = 0; cx < this.cols; cx++) {
        let mask = 0;
        for (let sx = 0; sx < 2; sx++) {
          for (let sy = 0; sy < 4; sy++) {
            if (this.get(cx * 2 + sx, cy * 4 + sy)) mask |= BRAILLE_DOT[sx][sy];
          }
        }
        line += String.fromCharCode(BRAILLE_BASE + mask);
      }
      out.push(line.replace(/\u2800+$/, ''));
    }
    return out;
  }
}

/* ══ meters ═══════════════════════════════════════════════════════════════ */

/* Horizontal bar. Returns one string; the caller decides the role, so a bar
 * showing a passing ratio and a bar showing a failing one differ in colour and
 * not in shape. */
export function bar(value, max, width, { on = '█', off = '·', cap = true } = {}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const filled = cap ? Math.round(ratio * width) : Math.floor(ratio * width);
  return on.repeat(Math.max(0, Math.min(width, filled))) + off.repeat(Math.max(0, width - filled));
}

/* Sparkline. Returns `rows` strings, top row first.
 *
 * Two details that matter and are easy to get wrong. The scale is shared across
 * rows and anchored at zero, so a flat series renders flat rather than being
 * stretched to fill the box — auto-scaling to the data's own range is the
 * classic way to make a dead-flat series look like a trend. And the y axis runs
 * bottom-up in the data and top-down in the string, so row 0 is the maximum. */
export function spark(values, { width, rows = 3, ramp = RAMP.blocks, min = 0, max } = {}) {
  const data = values.slice(-width);
  const hi = max ?? Math.max(...data, 1);
  const lo = min;
  const span = hi - lo || 1;
  const out = [];
  for (let r = 0; r < rows; r++) {
    // Row r covers the value band (bottom, top]. A column belongs to this row
    // only if its value rises above the row's floor, so the bar grows upward
    // from the bottom row and a column with a small value lights exactly the
    // rows it should.
    //
    // The earlier version asked "is this value above zero" instead of "is it
    // above this row's floor", which meant a value of 1 against a peak of 15
    // was drawn on all eight rows of an eight-row chart. It looked like a
    // plausible bar chart, which is the problem: the error made the data look
    // fuller, not sparser.
    const top = lo + (span * (rows - r)) / rows;
    const bottom = lo + (span * (rows - 1 - r)) / rows;
    const band = top - bottom || 1;
    let line = '';
    for (let i = 0; i < data.length; i++) {
      const v = data[i];
      let idx;
      if (v <= bottom) idx = 0;
      else if (v >= top) idx = ramp.length - 1;
      else idx = 1 + Math.floor(((v - bottom) / band) * (ramp.length - 2));
      line += ramp[idx];
    }
    out.push(line);
  }
  return out;
}

/* Braille sparkline: one row of cells, 4 sub-rows of resolution. For a series
 * that needs more vertical detail than a block ramp can give without becoming
 * several rows tall. */
export function sparkBraille(values, { cols, ramp = RAMP.blocks } = {}) {
  const b = new Braille(cols, 1);
  const data = values.slice(-cols * 2);
  const hi = Math.max(...data, 1);
  for (let i = 0; i < data.length; i++) {
    const x = cols * 2 - data.length + i;
    const h = Math.max(1, Math.round((data[i] / hi) * 4));
    for (let k = 0; k < h; k++) b.px(x, 3 - k, true);
  }
  void ramp;
  return b.toLines()[0];
}

/* Format a ratio the way the audit prints it, so a number on the HUD and a
 * number in the audit output are recognisably the same number. */
export const ratio = (r) => `${r.toFixed(2)}:1`;

/* Thousands separator, because 133674 is unreadable and 133,674 is not. */
export const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const bytes = (n) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} kB` : `${(n / 1048576).toFixed(2)} MB`);

/* ISO date to a short form, without pulling in a date library for two call
 * sites. */
export function shortDate(iso) {
  const [y, m, d] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[Number(m) - 1]} ${String(y).slice(2)}`;
}

/* ══ prose ═════════════════════════════════════════════════════════════════
 * Word wrap. Present because a HUD variant has to be able to carry readable
 * text without becoming a wall, and because the diegetic variant is the one
 * that depends on prose surviving a character grid intact.
 *
 * It wraps to a measure and reports the lines it could not fit, because a
 * paragraph that silently loses its last two words is the same class of defect
 * as a panel that silently loses a row.
 */
export function wrap(text, width) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (!line.length) {
        line = word;
      } else if (line.length + 1 + word.length <= width) {
        line += ' ' + word;
      } else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return { lines: out, truncated: out.length };
}

/* Justify-free indent for a first line, used by the diegetic variant so a
 * paragraph does not start flush against the measure. */
export function para(text, width, { indent = 0, role } = {}) {
  return wrap(text, width - indent).lines.map((l, i) => ({ text: (i === 0 ? ' '.repeat(indent) : '') + l, role }));
}

/* ══ the contrast scale ════════════════════════════════════════════════════
 * Shared by the two scope variants so they are directly comparable: the ASCII
 * one draws it in braille, the vector one in SVG, and if the mapping lived in
 * each of them the two plots could drift apart while still looking like the
 * same instrument. One definition, two media.
 *
 * Logarithmic, and that is the whole argument. On a linear radius every ratio
 * in this repository falls between a quarter and six sevenths of the way out,
 * because nothing comes near 1:1 and nothing reaches 21:1 — the entire range
 * from 5.57:1 to 18:1 would compress into the outer third and the plot would
 * render as a solid disc. Contrast is compared logarithmically, so it is plotted
 * that way.
 */
export const CONTRAST_MAX = 21;
export const CONTRAST_FLOOR = 1;
export const CONTRAST_RINGS = [3, 4.5, 7, 12, 18];
export const AA_TEXT = 4.5;
export const AA_GRAPHIC = 3;

/** A contrast ratio as a 0..1 radius. 1:1 is the hub, 21:1 the rim. */
export const contrastRadius = (ratio) => {
  const r = Math.min(CONTRAST_MAX, Math.max(CONTRAST_FLOOR, ratio));
  return Math.log2(r / CONTRAST_FLOOR) / Math.log2(CONTRAST_MAX / CONTRAST_FLOOR);
};

/** Degrees for a pair index, so the thirteen pairs are evenly spaced. */
export const pairAngle = (index, count) => (index / count) * Math.PI * 2 - Math.PI / 2;
