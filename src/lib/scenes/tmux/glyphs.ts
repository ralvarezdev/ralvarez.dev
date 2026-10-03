/**
 * Block-letter name art, generated from a glyph table.
 *
 * ANSI-shadow style, six rows per glyph, only the letters this name needs. The
 * art is built from the real string (`identity.name`), never typed by hand, so
 * a renamed identity renders without touching the art. Accents are found with
 * Unicode NFD: "Ó" decomposes to "O" + U+0301, and the combining mark becomes
 * a small acute drawn above the body glyph. Only the acute is drawn; other
 * combining marks are dropped and a letter with no glyph renders as blank space
 * of a fixed width, so an unexpected character never throws.
 *
 * Pure: no DOM, so it runs under node.
 */

export const GLYPH_ROWS = 6;
const COMBINING_ACUTE = '́';

/** Rows of the acute mark, drawn above the glyph it modifies. */
const ACUTE: readonly string[] = ['   ██╗ ', '  ██╔╝ '];

/** Width given to a letter that has no glyph (kept narrow: a gap, not a hole). */
const BLANK_WIDTH = 5;

export const GLYPHS: Readonly<Record<string, readonly string[]>> = {
  R: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██║  ██║', '╚═╝  ╚═╝'],
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  M: ['███╗   ███╗', '████╗ ████║', '██╔████╔██║', '██║╚██╔╝██║', '██║ ╚═╝ ██║', '╚═╝     ╚═╝'],
  O: [' ██████╗ ', '██╔═══██╗', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  N: ['███╗   ██╗', '████╗  ██║', '██╔██╗ ██║', '██║╚██╗██║', '██║ ╚████║', '╚═╝  ╚═══╝'],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
  V: ['██╗   ██╗', '██║   ██║', '██║   ██║', '╚██╗ ██╔╝', ' ╚████╔╝ ', '  ╚═══╝  '],
  E: ['███████╗', '██╔════╝', '█████╗  ', '██╔══╝  ', '███████╗', '╚══════╝'],
  Z: ['███████╗', '╚══███╔╝', '  ███╔╝ ', ' ███╔╝  ', '███████╗', '╚══════╝'],
};

export interface NameArt {
  /** Every row of every word, with one blank row between words. */
  readonly rows: readonly string[];
  /** Width of the widest row, in character cells. */
  readonly cols: number;
}

interface Letter {
  readonly ch: string;
  readonly acute: boolean;
}

/** Splits a word into base letters, attaching a combining acute to the previous one. */
function letters(word: string): Letter[] {
  const out: { ch: string; acute: boolean }[] = [];
  for (const ch of word.normalize('NFD')) {
    if (ch === COMBINING_ACUTE) {
      const last = out[out.length - 1];
      if (last) last.acute = true;
    } else if (!/\p{M}/u.test(ch)) {
      out.push({ ch, acute: false });
    }
  }
  return out;
}

/** The body of one letter, padded so every row has the glyph's full width. */
function body(ch: string): string[] {
  const g = GLYPHS[ch];
  if (!g) return Array.from({ length: GLYPH_ROWS }, () => ' '.repeat(BLANK_WIDTH));
  const w = Math.max(...g.map((r) => r.length));
  return g.map((r) => r.padEnd(w));
}

/** Rows for one word: acute rows on top only if some letter in it has an accent. */
export function wordRows(word: string): string[] {
  const ls = letters(word.toUpperCase());
  if (!ls.length) return [];
  const anyAcute = ls.some((l) => l.acute);
  const cells = ls.map((l) => {
    const rows = body(l.ch);
    const w = rows[0]!.length;
    if (!anyAcute) return rows;
    const off = Math.max(0, Math.floor((w - ACUTE[0]!.length) / 2));
    const top = ACUTE.map((r) => (l.acute ? ' '.repeat(off) + r : '').padEnd(w).slice(0, w));
    return [...top, ...rows];
  });
  return cells[0]!.map((_, r) => cells.map((c) => c[r]).join(''));
}

/** Art for a full name: one block of rows per word, separated by a blank row. */
export function nameArt(name: string): NameArt {
  const rows: string[] = [];
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .forEach((word, i) => {
      const w = wordRows(word);
      if (!w.length) return;
      if (i && rows.length) rows.push('');
      rows.push(...w);
    });
  return { rows, cols: Math.max(0, ...rows.map((r) => r.length)) };
}
