import { describe, expect, it } from 'vitest';
import { mixColor, mixRgb, parseColor, rgba, rgbaOf } from '../../src/lib/fx/palette';

describe('parseColor', () => {
  it('reads #rrggbb', () => {
    expect(parseColor('#7aa2f7')).toEqual([0x7a, 0xa2, 0xf7]);
  });
  it('expands #rgb', () => {
    expect(parseColor('#f0a')).toEqual([255, 0, 170]);
  });
  it('ignores the alpha of #rrggbbaa and #rgba', () => {
    expect(parseColor('#11223380')).toEqual([0x11, 0x22, 0x33]);
    expect(parseColor('#1238')).toEqual([0x11, 0x22, 0x33]);
  });
  it('reads rgb() and rgba()', () => {
    expect(parseColor('rgb(10, 20, 30)')).toEqual([10, 20, 30]);
    expect(parseColor('rgba(10, 20, 30, 0.5)')).toEqual([10, 20, 30]);
  });
  it('trims surrounding whitespace, as getPropertyValue leaves it', () => {
    expect(parseColor('  #000000')).toEqual([0, 0, 0]);
  });
  it('falls back to mid grey instead of throwing', () => {
    const grey = [128, 128, 128];
    expect(parseColor('')).toEqual(grey);
    expect(parseColor('#12345')).toEqual(grey); // a 5-digit hex is invalid CSS
    expect(parseColor('#zzzzzz')).toEqual(grey);
    expect(parseColor('rebeccapurple')).toEqual(grey);
  });
});

describe('mixRgb', () => {
  it('returns the ends at t = 0 and t = 1', () => {
    expect(mixRgb([0, 0, 0], [200, 100, 50], 0)).toEqual([0, 0, 0]);
    expect(mixRgb([0, 0, 0], [200, 100, 50], 1)).toEqual([200, 100, 50]);
  });
  it('mixes each channel linearly', () => {
    expect(mixRgb([0, 100, 200], [100, 200, 0], 0.5)).toEqual([50, 150, 100]);
  });
});

describe('rgbaOf and rgba', () => {
  it('rounds channels', () => {
    expect(rgbaOf([10.4, 20.6, 30], 0.5)).toBe('rgba(10, 21, 30, 0.5)');
  });
  it('defaults alpha to 1', () => {
    expect(rgbaOf([1, 2, 3])).toBe('rgba(1, 2, 3, 1)');
  });
  it('turns a colour string into rgba()', () => {
    expect(rgba('#ff8000', 0.25)).toBe('rgba(255, 128, 0, 0.25)');
  });
});

describe('mixColor', () => {
  it('returns #rrggbb', () => {
    expect(mixColor('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixColor('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixColor('#000000', '#ffffff', 0.5)).toBe('#808080');
  });
  it('clamps an out-of-range t to valid channels', () => {
    expect(mixColor('#102030', '#ffffff', 5)).toBe('#ffffff');
    expect(mixColor('#102030', '#ffffff', -50)).toBe('#000000');
  });
  it('matches color-mix(in srgb) per channel', () => {
    // 8% of #9ece6a over #07080f, as the .fx-chip--ok tint is painted:
    // 7 + 151 * 0.08 = 19.08, 8 + 198 * 0.08 = 23.84, 15 + 91 * 0.08 = 22.28
    expect(mixColor('#07080f', '#9ece6a', 0.08)).toBe('#131816');
  });
});
