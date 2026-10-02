/* == the flow ===============================================================
 *
 * Packets are absolutely-positioned elements over the <pre>, NOT characters
 * written into it. That is the whole design, and it is a correction.
 *
 * A previous draft moved packets by reading pre.textContent, replacing one cell,
 * and writing the string back. Two things follow, and both are fatal. It destroys
 * every <span> on the first frame, so the drawing loses all its colour and stays
 * monochrome for the rest of the session. And it cannot be paused without leaving
 * half-substituted block characters baked in, because there is no way to put the
 * original glyphs back. Overlaying elements costs a few dozen style writes a
 * frame and never touches the drawing.
 *
 * Placement is by measured character cell rather than guessed font metrics. The
 * offscreen ruler is sixteen characters wide and one line tall, so cellW and
 * cellH come from its own box, and everything lands on exact grid coordinates
 * whatever font the browser actually resolved.
 *
 * The paths are the ones buildDiagram() derived from the glyphs it drew, so a
 * packet cannot drift onto a wire that has since moved.
 */
function startFlow(diagram) {
  const pre = document.getElementById('diagram');
  const layer = document.getElementById('packets');
  const ruler = document.getElementById('ruler');
  const meter = document.getElementById('meter');
  const toggle = document.getElementById('toggle');
  if (!pre || !layer || !ruler) return;

  pre.innerHTML = diagram.lines.map(function (l) { return l.html; }).join('\n');
  document.getElementById('hint').textContent =
    diagram.W + ' columns · ' + diagram.lines.length +
    ' rows · scrolls horizontally on narrow screens · readable with scripting off';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const RULER_CHARS = 16;
  const GLYPH = '●';

  let cellW = 7.8;      // replaced by measure() on the first frame
  let cellH = 18.46;
  let running = false;
  let density = 2;
  let speed = 0.34;
  let last = 0;
  let writes = 0;
  let rafId = 0;
  let meterTimer = 0;
  let packets = [];

  function setToggle(label, pressed) {
    toggle.textContent = label;
    toggle.setAttribute('aria-pressed', String(pressed));
  }

  /* Packets are created once and then only transformed. Rebuilding them per
   * frame is what the torus does, and is why it costs 32,100 calls a second.
   * Rebuilding on a density change is a handful of nodes, once. */
  function build() {
    layer.textContent = '';
    packets = [];
    function add(path, kind, count, phaseOffset) {
      for (let k = 0; k < count; k++) {
        const el = document.createElement('span');
        el.className = 'packet ' + kind;
        el.textContent = GLYPH;
        layer.appendChild(el);
        /* Deterministic phase, no Math.random. The diagram should look the same
         * on every load, so a screenshot committed to the repo means something
         * and a visitor reloading does not watch the traffic rearrange itself. */
        packets.push({ el: el, path: path, t: (k / count + phaseOffset) % 1 });
      }
    }
    const n = diagram.journeys.length;
    diagram.journeys.forEach(function (path, i) { add(path, 'data', density, i / n); });
    add(diagram.busPath, 'bus', Math.max(1, Math.round(density / 2)), 0);
  }

  function measure() {
    const r = ruler.getBoundingClientRect();
    if (r.width > 0) cellW = r.width / RULER_CHARS;
    if (r.height > 0) cellH = r.height;
  }

  /* Position along a path by arc length in cell units, interpolated between the
   * two cells either side so motion is smooth rather than stepping one glyph at
   * a time. At 0.34 a full crossing takes about eight seconds, which is slow
   * enough to follow a single dot, and following one is the entire point. */
  function place(p, t) {
    const span = p.path.length - 1;
    const f = t * span;
    const i = Math.min(Math.floor(f), span - 1);
    const frac = f - i;
    const a = p.path[i];
    const b = p.path[i + 1] || a;
    const x = (a[1] + (b[1] - a[1]) * frac) * cellW;
    const y = (a[0] + (b[0] - a[0]) * frac) * cellH;
    p.el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
    writes++;
  }

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(now - last, 64);
    last = now;
    for (const p of packets) {
      p.t += (dt / 1000) * speed * 0.12;
      if (p.t > 1) p.t -= 1;
      place(p, p.t);
    }
  }

  /* writes is reset on every 1 Hz tick, so its value here IS the per-second
   * count. The torus comparator is 32,100 fillText calls a second against a few
   * dozen of these; that ratio is the practical argument for this option, so the
   * number is shown rather than asserted. */
  function readMeter() {
    const perSec = Math.round(writes);
    meter.innerHTML = running
      ? '<b>' + packets.length + '</b> packets · <b>' + perSec + '</b> transforms/sec · cell <b>' +
        (Math.round(cellW * 100) / 100) + '×' + (Math.round(cellH * 100) / 100) + '</b> px'
      : 'paused · ' + packets.length + ' packets parked';
  }

  /* start and stop own the button label as well as the loop. They are reached
   * from three places — the click handler, the visibility listener and the
   * reduced-motion listener — and while the label lived only in the click
   * handler, hiding the tab for a moment left the button claiming the wrong
   * state on return. */
  function start() {
    if (running) return;
    running = true;
    measure();
    last = performance.now();
    rafId = requestAnimationFrame(frame);
    clearInterval(meterTimer);
    meterTimer = setInterval(function () { readMeter(); writes = 0; }, 1000);
    if (!reduced.matches && !toggle.disabled) setToggle('pause', true);
    readMeter();
  }

  function stop() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    clearInterval(meterTimer);
    if (!reduced.matches) setToggle('resume', false);
    readMeter();
  }

  /* -- reduced motion ------------------------------------------------------
   * Cancelled, not shortened. Under animation-fill-mode: both, a shortened
   * animation would hold the packets at opacity 0 for the whole session, which
   * reads as broken rather than calm. The elements are removed outright, which
   * leaves the drawing — the part that carries the content — fully intact. */
  function applyMotionPreference() {
    if (reduced.matches) {
      stop();
      layer.textContent = '';
      packets = [];
      toggle.disabled = true;
      setToggle('flow off (reduced motion)', false);
      meter.textContent = 'reduced motion — packets removed, diagram unchanged';
    } else {
      toggle.disabled = false;
      start();
    }
  }

  measure();
  build();
  applyMotionPreference();
  reduced.addEventListener('change', applyMotionPreference);

  // A hidden tab does not need forty elements repositioned sixty times a second.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (!reduced.matches) start();
  });

  addEventListener('resize', function () {
    measure();
    if (running) for (const p of packets) place(p, p.t);
  });

  toggle.addEventListener('click', function () { if (running) stop(); else start(); });

  document.getElementById('speed').addEventListener('input', function (e) {
    speed = Number(e.target.value) / 100;
    document.getElementById('speedv').textContent = speed.toFixed(2);
  });

  document.getElementById('density').addEventListener('input', function (e) {
    density = Number(e.target.value);
    document.getElementById('densityv').textContent = density + '×';
    if (reduced.matches) return;
    build();
    if (running) for (const p of packets) place(p, p.t);
    readMeter();
  });

  document.getElementById('theme').addEventListener('change', function (e) {
    document.documentElement.dataset.theme = e.target.value;
  });
}
