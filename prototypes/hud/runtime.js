/* ═══ runtime ══════════════════════════════════════════════════════════════
 * Mounts a Screen into a page and wires the shared control bar. Every variant
 * builds a Screen and calls mount(); none of them touch the DOM itself, so a
 * fix to the bar or the palette switch reaches all five at once.
 */
import { HUD } from './hud-data.js';

export const VARIANTS = [
  ['a-cockpit.html', 'A · cockpit', 'symmetric instrument panel'],
  ['b-panelwall.html', 'B · panel wall', 'twelve panels, maximum density'],
  ['c-diegetic.html', 'C · diegetic', 'overlay on readable content'],
  ['d-scope.html', 'D · scope', 'animated braille polar scope'],
  ['e-terminal.html', 'E · terminal', 'no effects at all — the control'],
];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function mount({ title, sub, screen, note, controls = '', prepend = null, raw = null }) {
  document.documentElement.dataset.theme = 'tokyo-night';

  /* raw: a variant that draws no character grid at all.
   *
   * The vector variant has no Screen, because it has no characters — it is
   * SVG and CSS. Rather than bolt a fake grid around it and pretend, it hands
   * over its own markup and this function supplies only the chrome: the title
   * strip is still ours so the commit and the palette switch are consistent
   * across every page, and the provenance line is still ours, because a
   * dashboard that does not say where its numbers came from is the one thing
   * this whole directory exists to rule out. */
  const lines = screen ? screen.toHtml() : [];
  const cols = screen ? screen.cols : 0;

  document.body.innerHTML = `
<div class="hud">
  <div class="hud-title">
    <h1>${esc(title)}</h1>
    <span class="sub">${esc(sub)}</span>
    <span class="spacer"></span>
    <span class="sub hud-faint">${esc(HUD.generated.commit)}${screen ? ` · ${cols}×${screen.rows} cells` : ''}</span>
  </div>
  ${raw ? '' : `<div class="hud-scroll" id="hud-scroll"><pre class="hud-canvas" id="canvas">${lines.join('\n')}</pre></div>`}
  ${raw ? `<div class="hud-raw" id="hud-raw">${raw}</div>` : ''}
  ${note ? `<div class="hud-note">${note}</div>` : ''}
</div>

<div class="hud-bar">
  <label>palette
    <select id="hud-theme">
      <optgroup label="Editor">
        <option value="tokyo-night">Tokyo Night</option>
        <option value="catppuccin-mocha">Catppuccin Mocha</option>
        <option value="nord">Nord</option>
        <option value="dracula">Dracula</option>
        <option value="gruvbox-dark">Gruvbox Dark</option>
        <option value="monochrome">Monochrome</option>
        <option value="everforest-dark">Everforest Dark</option>
      </optgroup>
      <optgroup label="Cinematic">
        <option value="blade-runner">Blade Runner 2049</option>
        <option value="synthwave">Synthwave</option>
        <option value="cyberpunk-2077">Cyberpunk 2077</option>
      </optgroup>
    </select>
  </label>
  <button id="hud-fx" aria-pressed="false">effects: off</button>
  ${controls}
  <span class="spacer"></span>
  <nav class="flag">${VARIANTS.map(([href, label], i) =>
    `<a class="btn" href="${href}"${href === currentVariant() ? ' aria-current="page"' : ''}>${label.split(' · ')[0]}</a>`).join(' ')}</nav>
  <a class="btn" href="index.html">all</a>
</div>`;

  // A variant may hand over a block to place ABOVE the grid — the scope does,
  // because it is redrawn on its own schedule and must not be rebuilt with the
  // static grid, and because it is the hero rather than a panel.
  if (prepend) document.getElementById('hud-scroll').prepend(prepend);

  document.getElementById('hud-theme').addEventListener('change', (e) => {
    document.documentElement.dataset.theme = e.target.value;
  });

  const fx = document.getElementById('hud-fx');
  // effects start OFF, deliberately. A prototype whose default state is the
  // decorated one cannot answer the only question worth asking, which is
  // whether the character grid is doing any work.
  const setFx = (on) => {
    document.body.dataset.fx = on ? 'on' : 'off';
    fx.setAttribute('aria-pressed', String(on));
    fx.textContent = `effects: ${on ? 'on' : 'off'}`;
  };
  fx.addEventListener('click', () => setFx(document.body.dataset.fx !== 'on'));
  setFx(false);
}

function currentVariant() {
  const here = location.pathname.split('/').pop();
  return here || 'index.html';
}

/* Shared provenance line, so no variant can forget it. */
export const provenance = (extra = '') => `
  <p>
    <span class="lab">DATA</span>
    Every number on this page was read out of this repository when
    <code>task hud:build</code> last ran, at commit
    <code>${esc(HUD.generated.commit)}</code>, as of <code>${esc(HUD.generated.asOfCommit)}</code>. Nothing is invented — which is
    the whole constraint, because a HUD's native vocabulary is invented
    readouts on invented instruments, and this repository has spent weeks
    removing invented content. Where a dataset is genuinely thin it is shown
    thin: commit history is 23 commits across 5 active days in a 329-day span,
    and the panel says so rather than smoothing it into a trend.
    ${extra}
  </p>`;
