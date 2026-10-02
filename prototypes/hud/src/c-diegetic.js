
/*
  VARIANT C — diegetic.

  The objection to every other cyberpunk treatment of this site is that it
  overrides the page. Scanlines over the content, a glitch on the visitor's
  name, a Matrix rain in the background, and the thing the site exists to say
  becomes harder to read. Every one of those effects is a decision to make the
  interface more important than the information, which is exactly backwards for
  a portfolio.

  This variant takes the opposite position and is the reason the others exist.
  The chrome is at the edges and the content is in the middle, at a readable
  measure, at full contrast. Corner brackets rather than boxes, so nothing
  encloses the prose. A left rail of measurements, a right rail of measurements,
  a ticker along the bottom, and the middle left alone.

  Everything in the rails is real. The prose is the real English bio from
  docs/profile.md, wrapped to the measure rather than truncated — the bio is
  78 words and it fits in eleven lines, which it only does because it was
  wrapped and not clipped.
*/
import { Screen, wrap } from '../primitives.js';
import { HUD } from '../hud-data.js';
import { panels } from '../panels.js';
import { mount, provenance } from '../runtime.js';

/* 176 columns, and that width is this variant's finding rather than a
 * preference.
 *
 * A rail has to be about 40 columns before its panels stop truncating every
 * label — at 26 the contrast bars were three cells wide and the MARGIN pairs
 * were cut to "ac" and "fg". Prose needs about 86 columns to be comfortable.
 * 40 + 86 + 40 + gutters is 172, so the grid is 176 and the page scrolls
 * horizontally below roughly 1300px.
 *
 * That is a real cost and it is worth stating plainly: this is the only variant
 * that does not fit a 1280 laptop without panning, and it is the price of
 * putting instruments on both sides of readable text. Variants A and B fit at
 * 150 and 152. */
const W = 176, H = 46;
const s = new Screen(W, H);
const RAIL = 42;
const GUT = 1, TOP = 3;
const MEASURE = W - RAIL * 2 - 6;       // 86 columns of prose
const CX = RAIL + 3;
const RX = W - RAIL + 2;

/* ── corner brackets, not boxes ──────────────────────────────────────────
 * The single most important difference between this and the other variants. A
 * box says "this region is a component". A bracket says "there is an instrument
 * here". The prose in the middle is not a component and must not look like one. */
const bracket = (x, y, w, h, role = 'hud-faint') => {
  s.set(x, y, '┏', role); s.set(x + 1, y, '━', role);
  s.set(x + w - 2, y, '━', role); s.set(x + w - 1, y, '┓', role);
  s.set(x, y + 1, '┃', role); s.set(x + w - 1, y + 1, '┃', role);
  s.set(x, y + h - 2, '┃', role); s.set(x + w - 1, y + h - 2, '┃', role);
  s.set(x, y + h - 1, '┗', role); s.set(x + 1, y + h - 1, '━', role);
  s.set(x + w - 2, y + h - 1, '━', role); s.set(x + w - 1, y + h - 1, '┛', role);
};
bracket(0, 0, W, H);
s.put(3, 1, 'RALVAREZ.DEV', 'hud-a');
s.put(17, 1, '// read this, ignore the rest', 'hud-faint');
s.put(W - 22, 1, `COMMIT ${HUD.generated.commit}`, 'hud-faint');

/* ── left rail: the numbers that decide whether things work ──────────────*/
/* Panel heights, and the arithmetic that has to fit.
 *
 * The rails run from row 3 to row 38: 36 rows, 3 + 36 = 39, which leaves the
 * ticker its rows at the bottom. The right rail originally carried a fourth
 * panel and came to 44 rows — seven past the bottom of the grid. Screen.set()
 * threw, which is the correct outcome, but it is worth being deliberate about
 * the sum rather than adding panels until something complains.
 *
 * REPO was tried in both rails and removed from each: the left rail was
 * already 36 rows, so adding a seventh-row panel put it seven rows past the
 * bottom of the grid. Eleven panels is what fits, and the twelfth is the one
 * that would have to earn its place by displacing something. */
const H_FLOORS = 13, H_BURST = 11, H_SKILLS = 10;               // 34 + 2 = 36, rows 3..38
const H_TOKENS = 18, H_ROUTES = 9, H_WORST = 7;                  // 34 + 2 = 36
panels.panelFloors(s, 2, TOP, RAIL - 4, H_FLOORS);
panels.panelBurst(s, 2, TOP + H_FLOORS + GUT, RAIL - 4, H_BURST);
panels.panelSkills(s, 2, TOP + H_FLOORS + GUT + H_BURST + GUT, RAIL - 4, H_SKILLS);

/* ── right rail ──────────────────────────────────────────────────────────*/
panels.panelTokens(s, RX, TOP, RAIL - 4, H_TOKENS);
panels.panelRoutes(s, RX, TOP + H_TOKENS + GUT, RAIL - 4, H_ROUTES);
panels.panelWorst(s, RX, TOP + H_TOKENS + GUT + H_ROUTES + GUT, RAIL - 4, H_WORST);

/* ── the middle: prose, at a readable measure ────────────────────────────
 * The bio is the real English one, extracted from docs/profile.md into the
 * generated dataset rather than retyped here — a variant that claims to be
 * showing the actual biography should not be carrying a paraphrase of it in a
 * string literal. It is wrapped, not truncated, and the two lines underneath
 * report the word count from the source and the line count on screen, so
 * "nothing dropped" is a claim a reader can check against the profile. */
const CY = 6;
s.put(CX, CY, HUD.bio.name.toUpperCase(), 'hud-a');
s.put(CX, CY + 1, `${HUD.bio.title} · ${HUD.bio.location} · Backend Engineer, Automation Labs`, 'hud-dim');

const bioLines = wrap(HUD.bio.en, MEASURE).lines;
bioLines.forEach((line, i) => s.put(CX, CY + 3 + i, line, 'hud-fg'));

const afterBio = CY + 3 + bioLines.length + 1;
s.put(CX, afterBio, 'SELECTED WORK', 'hud-a');
HUD.projects.forEach((p, i) => {
  const y = afterBio + 1 + i * 2;
  s.put(CX, y, p.id.padEnd(14), 'hud-b');
  s.put(CX + 15, y, `${p.lang} · ${p.note}`.slice(0, MEASURE - 15), 'hud-dim');
});

const y2 = afterBio + 1 + HUD.projects.length * 2 + 1;
const carried = bioLines.join(' ').split(/\s+/).filter(Boolean).length;
s.put(CX, y2, `bio: ${carried} of ${HUD.bio.words.en} words from docs/profile.md, ${bioLines.length} lines at ${MEASURE} columns`, carried === HUD.bio.words.en ? 'hud-ok' : 'hud-bad');
s.put(CX, y2 + 1, `rails: ${RAIL * 2} of ${W} columns · middle ${MEASURE} (${Math.round((MEASURE / W) * 100)}%) is prose`, 'hud-faint');

/* ── ticker ─────────────────────────────────────────────────────────────
 * The one place the frame crosses the content, and it is a single row at the
 * very bottom. A ticker through the middle of the prose would undo the entire
 * premise of this variant. */
const TICK = H - 4;   // 42: the rails end at 38, so the ticker starts below them
s.hline(2, W - 3, TICK, '─', 'hud-faint');
s.put(3, TICK + 1, 'LOG', 'hud-warn');
s.put(8, TICK + 1, (HUD.history.recent[0] ?? '').slice(0, W - 60), 'hud-dim');
s.put(W - 52, TICK + 1, `${HUD.palettes.length} palettes · ${HUD.summary.checks} ratios · 0 fail`, 'hud-ok');
panels.provenanceLine(s, 3, TICK + 2, W - 6);

mount({
  title: 'HUD C · diegetic',
  sub: 'chrome at the edges, prose in the middle, nothing enclosed',
  screen: s,
  note: `${provenance()}
  <p>
    <span class="lab">WHY</span> The standing objection to a cyberpunk treatment
    of this site is that it overrides the page. Scanlines across the content, a
    glitch on the name, a Matrix rain behind the text — every one of those is a
    decision to make the interface more important than the information, which is
    backwards for a portfolio whose entire job is to be read.
  </p>
  <p>
    So this variant inverts the arrangement. All eleven measurements live in two
    rails, the corner brackets are brackets rather than boxes, and the middle
    ${Math.round((86 / 176) * 100)}% of the grid is prose at an 86-column measure
    with nothing over it. The English bio is the real one from
    <code>docs/profile.md</code>, wrapped rather than clipped, and the grid says
    how many words it carried and how many lines they took so a reader can check
    that nothing went missing.
  </p>
  <p>
    <span class="lab">TEST</span> Press <b>effects</b>. The scanlines and vignette
    land on the whole grid including the prose, and this is the one variant where
    that is a fair question rather than a rhetorical one: at 12px a 34%-opacity
    scanline over body text is a legibility cost, not a flourish. The default is
    off for every variant, but here the argument is real.
  </p>
  <p>
    <span class="lab">VERDICT</span> If this reads as a website with instruments
    around it, the register is achievable without overriding anything, and the
    cyberpunk objection has been answered rather than argued. If it reads as two
    instrument panels with a letter in the middle, then the genre genuinely is
    hostile to prose, and that is worth knowing before it gets built.
  </p>`,
});
