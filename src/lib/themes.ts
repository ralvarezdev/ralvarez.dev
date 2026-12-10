/**
 * The palette list, in one place.
 *
 * ThemePicker and the fx controls both render it. It used to be a private
 * constant inside ThemePicker.astro, which is how a second picker would have
 * grown a second, drifting copy. Colour values still live only in tokens.css;
 * this file is ids and labels.
 */

/**
 * Editor palettes: real themes a developer already has open. The picker's
 * original proposition is putting this site in the theme you work in.
 */
export const EDITOR_THEMES = [
  { id: "tokyo-night", label: "Tokyo Night" },
  { id: "catppuccin-mocha", label: "Catppuccin Mocha" },
  { id: "nord", label: "Nord" },
  { id: "dracula", label: "Dracula" },
  { id: "gruvbox-dark", label: "Gruvbox Dark" },
  { id: "monochrome", label: "Monochrome" },
  { id: "everforest-dark", label: "Everforest Dark" },
] as const;

/**
 * Cinematic palettes: not editor themes, grouped separately so the proposition
 * above is not diluted. You can have both.
 */
export const CINEMATIC_THEMES = [
  { id: "blade-runner", label: "Blade Runner 2049" },
  { id: "synthwave", label: "Synthwave" },
  { id: "cyberpunk-2077", label: "Cyberpunk 2077" },
] as const;

export const THEME_GROUPS = [
  { caption: "Editor", items: EDITOR_THEMES },
  { caption: "Cinematic", items: CINEMATIC_THEMES },
] as const;

export const themes = [...EDITOR_THEMES, ...CINEMATIC_THEMES];

/** The palette used until a visitor picks one; also the one set on <html> in the markup. */
export const DEFAULT_THEME = "tokyo-night" satisfies (typeof themes)[number]["id"];

export type ThemeId = (typeof themes)[number]["id"];

export function isThemeId(v: unknown): v is ThemeId {
  return themes.some((t) => t.id === v);
}
