
import { HUD } from '../hud-data.js';

const VARIANTS = [
  ['a-cockpit.html', 'A', 'cockpit', 'symmetric instrument panel',
    'Three columns, fixed centre, braille contrast matrix in the middle. The variant most likely to be dismissed as costume, and here so that can be judged rather than argued about.',
    '150 × 48 cells, fits a 1280 laptop'],
  ['b-panelwall.html', 'B', 'panel wall', 'eleven panels, four columns, ragged bottoms',
    'The argument that density is the real ingredient and this site is airy, taken seriously. No centre, no symmetry, no hero — the variant that tests the claim honestly, because a wall either rewards the eye or it does not.',
    '152 × 42 cells, the densest'],
  ['c-diegetic.html', 'C', 'diegetic', 'chrome at the edges, prose in the middle',
    'The objection to every other treatment is that it overrides the page. This inverts it: eleven measurements in two rails, corner brackets rather than boxes, and the real bio from docs/profile.md wrapped in the middle at an 86-column measure.',
    '176 × 46 — the only variant that will not fit 1280 without panning'],
  ['d-scope.html', 'D', 'scope', 'polar plot, rings are the audit thresholds',
    'A radar that plots something. Angle is the contrast pair, radius is the measured ratio on a log scale, and the rings are the thresholds the audit enforces. The 4.5 ring is heavy because it is the line the system must stay outside.',
    'the only animated surface here'],
  ['e-terminal.html', 'E', 'terminal', 'the control — same data, none of the technique',
    'No effects, no braille, no heavy frames, no motion, no swatches, no scope. A monospace grid and the box-drawing characters a terminal has rendered since 1963. The most informative page in the directory.',
    '108 × 52, the only one that fits a phone'],
  ['f-vector.html', 'F', 'vector', 'no character draws any measurement',
    'The scope is SVG, the bars are CSS widths, the sparkline is a polyline, the token map is rects filled with their own values. Tests the assumption the other six share — that a character grid is the medium rather than the chrome around one. Same 130 ratios, same scale and same rings as D, pulled from shared functions, so the only variable is the medium.',
    'the controlled pair with D'],
  ['g-modern.html', 'G', 'modern terminal', 'no box-drawing at all',
    'E dropped braille and heavy frames; this drops the last structural thing. No rules, no corners, no borders drawn in glyphs — a blank line and a dim heading separate groups, and the monospace grid does the aligning. The window itself is a rounded CSS container, which is the variant\'s whole argument: a frame is chrome, not content.',
    '96 × 46, the second control'],
];

document.getElementById('stamp').textContent =
  `dataset generated at commit ${HUD.generated.commit} · ${HUD.palettes.length} palettes × ${HUD.matrix.length} pairs = ${HUD.summary.checks} ratios · `
  + `${HUD.history.total} commits · ${HUD.skills.total} skills · ${HUD.repo.routes.length} routes · regenerate with: task hud:build`;

document.getElementById('cards').innerHTML = VARIANTS.map(([href, tag, name, sub, body, note]) => `
  <a class="card" href="${href}">
    <span class="tag">${tag}</span>
    <div>
      <h2>${name}</h2>
      <p class="sub">${href} · ${sub}</p>
      <p>${body}</p>
      <p class="facts">
        <span>${note}</span>
        <span><b>${HUD.summary.checks}</b> real ratios</span>
        <span><b>0</b> invented values</span>
      </p>
    </div>
  </a>`).join('');

document.getElementById('theme').addEventListener('change', (e) => {
  document.documentElement.dataset.theme = e.target.value;
});
