/**
 * Pane 0's intro: the name decodes left to right, a highlight sweeps across
 * it, and a shell session types itself out underneath.
 *
 * Everything is a pure function of time. `apply(t)` brings the DOM to exactly
 * the state it has at `t` seconds, so a frozen frame (?freeze=3), the
 * reduced-motion still frame and a live frame at the same `t` are the same
 * image, and seeking backwards works.
 *
 * Cost: while decoding it touches the ~500 glyph spans (about 2 s, once); while
 * typing it writes one text node per active line; afterwards only the sweep's
 * CSS variable changes, and only when its value does.
 */

import { clamp, hash } from '../../fx';
import type { NameArt } from './glyphs';
import type { ScriptBlock } from './profile';

export interface IntroOptions {
  art: NameArt;
  /** `<pre>` that receives one span per glyph cell. */
  artEl: HTMLElement;
  /** `<pre>` over it that holds the solid blocks only, clipped to the sweep. */
  sweepEl: HTMLElement;
  /** Container for the typed shell lines. */
  scriptEl: HTMLElement;
  script: readonly ScriptBlock[];
  /** Shown as a dim comment before the final prompt. */
  hint: string;
}

export interface Intro {
  /** Time (s) at which the name is fully decoded. */
  readonly decodedAt: number;
  /** Time (s) at which the last line has been typed. */
  readonly doneAt: number;
  /**
   * Bring the DOM to its state at `t`. With `resting`, the sweep holds one
   * still position instead of travelling (the reduced-motion frame).
   */
  apply(t: number, resting?: boolean): void;
}

interface Cell {
  el: HTMLElement;
  col: number;
  row: number;
  ch: string;
  shown: string;
  state: 0 | 1 | 2;
}

interface Seg {
  text: string;
  node: Text;
  host: HTMLElement;
}

interface TypedLine {
  el: HTMLElement;
  segs: Seg[];
  start: number;
  cps: number;
  length: number;
  typed: number;
}

// decode: columns per second, width of the scramble band, first column time
const DECODE_START = 0.25;
const DECODE_SPEED = 32;
const BAND = 7;
// block-element noise rather than ASCII, so a cell keeps the advance width of
// the final glyph and the row never shifts while decoding
const GLITCH = '░▒▓▚▞▌▐▀▄';
const FRAME_RATE = 22;

// the sweep: travels for SWEEP_TRAVEL seconds, then rests until the next cycle
const SWEEP_TRAVEL = 1.7;
const SWEEP_PERIOD = 7.5;
const SWEEP_OFFSCREEN = -60;
const SWEEP_REST = 42;

const CPS = { command: 14, tagline: 34, row: 90, hint: 80 } as const;

export function createIntro(opts: IntroOptions): Intro {
  const { art, artEl, sweepEl, scriptEl } = opts;
  const cells: Cell[] = [];

  // ── the name ──────────────────────────────────────────────────────────────
  const frag = document.createDocumentFragment();
  let sweepText = '';
  art.rows.forEach((row, r) => {
    const line = document.createElement('span');
    line.style.setProperty('--f', (r / Math.max(1, art.rows.length - 1)).toFixed(3));
    let run = '';
    [...row].forEach((ch, c) => {
      if (ch === ' ') {
        run += ' ';
        sweepText += ' ';
        return;
      }
      if (run) {
        line.append(run);
        run = '';
      }
      const el = document.createElement('span');
      el.className = ch === '█' ? 'b' : 's';
      el.textContent = ' ';
      line.append(el);
      cells.push({ el, col: c, row: r, ch, shown: ' ', state: 0 });
      sweepText += ch === '█' ? '█' : ' ';
    });
    if (run) line.append(run);
    line.append('\n');
    sweepText += '\n';
    frag.append(line);
  });
  artEl.replaceChildren(frag);
  sweepEl.textContent = sweepText;
  artEl.style.setProperty('--cols', String(art.cols));
  sweepEl.style.setProperty('--cols', String(art.cols));

  const decodedAt = DECODE_START + (art.cols + BAND) / DECODE_SPEED;
  let decoded = false;

  function decode(t: number): void {
    if (t >= decodedAt) {
      if (decoded) return;
      for (const c of cells) {
        c.el.textContent = c.ch;
        c.el.classList.remove('sc');
        c.shown = c.ch;
        c.state = 2;
      }
      decoded = true;
      return;
    }
    decoded = false;
    const front = (t - DECODE_START) * DECODE_SPEED;
    const frame = Math.floor(t * FRAME_RATE);
    for (const c of cells) {
      const d = front - c.col;
      let v: string;
      let st: 0 | 1 | 2;
      if (d >= BAND) {
        v = c.ch;
        st = 2;
      } else if (d >= 0) {
        v = GLITCH[Math.floor(hash(c.col * 7919 + c.row, frame) * GLITCH.length)]!;
        st = 1;
      } else {
        v = ' ';
        st = 0;
      }
      if (v === c.shown) continue;
      c.shown = v;
      c.el.textContent = v;
      if (st !== c.state) {
        c.el.classList.toggle('sc', st === 1);
        c.state = st;
      }
    }
  }

  // ── the highlight sweep ───────────────────────────────────────────────────
  let sweepShown = '';
  function sweep(t: number, resting: boolean): void {
    let sx: number;
    if (resting) sx = SWEEP_REST;
    else {
      const p = (t - decodedAt) % SWEEP_PERIOD;
      sx = t < decodedAt || p > SWEEP_TRAVEL ? SWEEP_OFFSCREEN : -15 + (p / SWEEP_TRAVEL) * 130;
    }
    const v = `${sx.toFixed(1)}%`;
    if (v === sweepShown) return;
    sweepShown = v;
    sweepEl.style.setProperty('--sx', v);
  }

  // ── the typed shell ───────────────────────────────────────────────────────
  const lines: TypedLine[] = [];
  let at = decodedAt;
  const cursor = document.createElement('span');
  cursor.className = 'cur';

  function addLine(className: string, parts: Array<{ text: string; cls?: string }>, prompt: boolean, start: number, cps: number): TypedLine {
    const el = document.createElement('div');
    el.className = `line ${className}`.trim();
    el.hidden = true;
    if (prompt) {
      const ps = document.createElement('span');
      ps.className = 'ps';
      ps.textContent = '$ ';
      el.append(ps);
    }
    const segs = parts.map((p): Seg => {
      const host = document.createElement('span');
      if (p.cls) host.className = p.cls;
      const node = document.createTextNode('');
      host.append(node);
      el.append(host);
      return { text: p.text, node, host };
    });
    scriptEl.append(el);
    const line: TypedLine = {
      el, segs, start, cps, typed: -1,
      length: segs.reduce((n, s) => n + s.text.length, 0),
    };
    lines.push(line);
    return line;
  }

  for (const block of opts.script) {
    const cmd = addLine('', [{ text: block.command }], true, at, CPS.command);
    at += cmd.length / CPS.command + 0.3;
    if (block.tagline) {
      const tag = addLine('tag', [{ text: block.tagline }], false, at, CPS.tagline);
      at += tag.length / CPS.tagline + 0.35;
    }
    for (const row of block.rows ?? []) {
      addLine('kv', [{ text: row.key, cls: 'k' }, { text: row.value }], false, at, CPS.row);
      at += 0.16;
    }
    at += 0.35;
  }
  const hint = addLine('k', [{ text: opts.hint }], false, at, CPS.hint);
  at += hint.length / CPS.hint + 0.3;
  addLine('', [{ text: '' }], true, at, 1);
  const doneAt = at;

  let cursorLine: TypedLine | null = null;
  function type(t: number): void {
    let current: TypedLine | null = null;
    for (const line of lines) {
      if (t < line.start) {
        if (line.typed >= 0) {
          // seeking backwards: put a line that has not started yet away again
          line.typed = -1;
          line.el.hidden = true;
          line.segs.forEach((s) => (s.node.data = ''));
        }
        continue;
      }
      current = line;
      const n = clamp(Math.floor((t - line.start) * line.cps), 0, line.length);
      if (n === line.typed) continue;
      line.typed = n;
      line.el.hidden = false;
      let left = n;
      for (const s of line.segs) {
        const k = Math.min(left, s.text.length);
        s.node.data = s.text.slice(0, k);
        left -= k;
      }
    }
    if (current && current !== cursorLine) {
      const seg = current.segs.find((s) => s.node.data.length < s.text.length) ?? current.segs[current.segs.length - 1]!;
      seg.host.append(cursor);
      cursorLine = current;
    } else if (!current && cursorLine) {
      cursor.remove();
      cursorLine = null;
    }
    // the cursor follows the segment being typed within the active line
    if (cursorLine) {
      const seg = cursorLine.segs.find((s) => s.node.data.length < s.text.length);
      if (seg && cursor.parentElement !== seg.host) seg.host.append(cursor);
    }
  }

  return {
    decodedAt,
    doneAt,
    apply(t, resting = false): void {
      decode(t);
      sweep(t, resting);
      type(t);
    },
  };
}
