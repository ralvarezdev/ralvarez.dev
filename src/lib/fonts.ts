/**
 * Font pairings, split from the font loading.
 *
 * The site fetched all 31 @font-face files for every 9 families on every page
 * load, and a visitor uses exactly two. That is ~25 wasted font files on first
 * paint, blocking text render on a site whose whole claim is that it ships
 * almost no JavaScript.
 *
 * So: the active pairing is loaded as a stylesheet link, and the other five
 * are injected only when someone actually picks one. Zero-JS visitors get the
 * default pairing — Inter + JetBrains Mono — which is what <html> already
 * declares, so nothing shifts.
 */

export interface Pairing {
  id: string;
  label: string;
  sans: string;
  mono: string;
  /** Google Fonts css2 spec, sans and mono for this pairing. */
  spec: string;
}

export const PAIRINGS: Pairing[] = [
  {
    id: 'inter',
    label: 'Inter + JetBrains Mono',
    sans: 'Inter',
    mono: 'JetBrains Mono',
    spec: 'Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600',
  },
  {
    id: 'ibm',
    label: 'IBM Plex Sans + IBM Plex Mono',
    sans: 'IBM Plex Sans',
    mono: 'IBM Plex Mono',
    spec: 'IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600',
  },
  {
    id: 'space',
    label: 'Space Grotesk + Space Mono',
    sans: 'Space Grotesk',
    mono: 'Space Mono',
    spec: 'Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;500;600',
  },
  {
    id: 'dm',
    label: 'DM Sans + Fira Code',
    sans: 'DM Sans',
    mono: 'Fira Code',
    spec: 'DM+Sans:wght@400;500;700&family=Fira+Code:wght@400;500;600',
  },
  {
    id: 'outfit',
    label: 'Outfit + JetBrains Mono',
    sans: 'Outfit',
    mono: 'JetBrains Mono',
    spec: 'Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600',
  },
  {
    id: 'mono',
    label: 'JetBrains Mono only',
    sans: 'JetBrains Mono',
    mono: 'JetBrains Mono',
    spec: 'JetBrains+Mono:wght@400;500;600',
  },
];

export const DEFAULT_PAIRING = 'inter';

export const googleFontsUrl = (spec: string): string =>
  `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;

/** Families a pairing needs, so a theme swap can ensure both are present
 *  before the attribute flips — otherwise the text reflows mid-swap. */
export const pairingFamilies = (p: Pairing): string[] => [...new Set([p.sans, p.mono])];
