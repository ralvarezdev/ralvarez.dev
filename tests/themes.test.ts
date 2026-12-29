import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PAIRINGS, DEFAULT_PAIRING, pairingFamilies } from '../src/lib/fonts';
import { DEFAULT_THEME, THEME_GROUPS, isThemeId, themes } from '../src/lib/themes';

const tokens = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const fontsDir = new URL('../src/styles/fonts/', import.meta.url);

describe('themes', () => {
  it('has unique ids', () => {
    expect(new Set(themes.map((t) => t.id)).size).toBe(themes.length);
  });
  it('includes the default', () => {
    expect(isThemeId(DEFAULT_THEME)).toBe(true);
  });
  it('rejects what is not a theme', () => {
    expect(isThemeId('nope')).toBe(false);
    expect(isThemeId(undefined)).toBe(false);
    expect(isThemeId(42)).toBe(false);
  });
  it('lists every theme in exactly one group', () => {
    const grouped = THEME_GROUPS.flatMap((g) => g.items.map((t) => t.id));
    expect([...grouped].sort()).toEqual(themes.map((t) => t.id).sort());
  });
  it('has a palette block in tokens.css for each theme', () => {
    for (const { id } of themes) expect(tokens, id).toMatch(new RegExp(`\\[data-theme=['"]${id}['"]\\]`));
  });
  it('declares the :root default theme before every other theme block', () => {
    const blocks = [...tokens.matchAll(/(:root\s*,\s*)?\[data-theme=['"]([\w-]+)['"]\]\s*\{/g)];
    const defaultIndex = blocks.findIndex((b) => Boolean(b[1]));
    expect(defaultIndex).toBe(0);
    expect(blocks[0]?.[2]).toBe(DEFAULT_THEME);
  });
});

describe('font pairings', () => {
  it('has unique ids and includes the default', () => {
    expect(new Set(PAIRINGS.map((p) => p.id)).size).toBe(PAIRINGS.length);
    expect(PAIRINGS.some((p) => p.id === DEFAULT_PAIRING)).toBe(true);
  });
  it('declares the :root default font pairing before every other font block', () => {
    const blocks = [...tokens.matchAll(/(:root\s*,\s*)?\[data-font=['"]([\w-]+)['"]\]\s*\{/g)];
    const defaultIndex = blocks.findIndex((b) => Boolean(b[1]));
    expect(defaultIndex).toBe(0);
    expect(blocks[0]?.[2]).toBe(DEFAULT_PAIRING);
  });
  it('has a token block and a generated stylesheet for each pairing', () => {
    const files = readdirSync(fontsDir);
    for (const { id } of PAIRINGS) {
      expect(tokens, id).toMatch(new RegExp(`\\[data-font=['"]${id}['"]\\]`));
      expect(files, id).toContain(`${id}.css`);
    }
  });
  it('declares, in each stylesheet, the families its tokens ask for', () => {
    for (const p of PAIRINGS) {
      const css = readFileSync(new URL(`${p.id}.css`, fontsDir), 'utf8');
      for (const family of pairingFamilies(p)) expect(css, `${p.id}: ${family}`).toMatch(new RegExp(`font-family:\\s*['"]${family}['"]`));
    }
  });
  it('names a family once when sans and mono are the same font', () => {
    const mono = PAIRINGS.find((p) => p.id === 'mono')!;
    expect(pairingFamilies(mono)).toEqual(['JetBrains Mono']);
  });
});
