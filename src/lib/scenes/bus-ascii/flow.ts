/**
 * Packets travelling the ASCII diagram.
 *
 * Packets are absolutely positioned elements laid over the <pre>, never
 * characters written into it: rewriting the text would destroy the coloured
 * spans, and could not be paused without leaving half-substituted glyphs. They
 * are created once and only transformed afterwards.
 *
 * Placement uses a measured cell (a 16-character ruler), not guessed font
 * metrics, so packets land on exact grid coordinates in whatever font resolved.
 * The paths are the ones buildDiagram() derived from the glyphs it drew, so a
 * packet cannot drift onto a wire that has moved.
 */

import { motion } from '../../fx';
import type { Diagram } from './diagram';

const RULER_CHARS = 16;
const GLYPH = '●';
const SPEED = 0.34;
const DENSITY = 2;

export interface AsciiFlow {
  /** Run only while the ASCII view is the one being shown. */
  setActive(active: boolean): void;
  destroy(): void;
}

interface Packet {
  el: HTMLElement;
  path: Diagram['journeys'][number];
  t: number;
}

export function mountAsciiFlow(
  parts: { pre: HTMLElement; layer: HTMLElement; ruler: HTMLElement },
  diagram: Diagram,
): AsciiFlow {
  const { pre, layer, ruler } = parts;
  let cellW = 7.8;
  let cellH = 18.46;
  let packets: Packet[] = [];
  let active = false;
  let running = false;
  let raf = 0;
  let last = 0;

  function measure(): void {
    const r = ruler.getBoundingClientRect();
    if (r.width > 0) cellW = r.width / RULER_CHARS;
    if (r.height > 0) cellH = r.height;
  }

  function place(p: Packet): void {
    const span = p.path.length - 1;
    const f = p.t * span;
    const i = Math.max(0, Math.min(Math.floor(f), span - 1));
    const frac = f - i;
    const a = p.path[i]!;
    const b = p.path[i + 1] ?? a;
    const x = (a[1] + (b[1] - a[1]) * frac) * cellW;
    const y = (a[0] + (b[0] - a[0]) * frac) * cellH;
    p.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
  }

  function build(): void {
    layer.textContent = '';
    packets = [];
    const add = (path: Packet['path'], kind: string, count: number, phase: number): void => {
      for (let k = 0; k < count; k++) {
        const el = document.createElement('span');
        el.className = `packet ${kind}`;
        el.textContent = GLYPH;
        layer.append(el);
        // Deterministic phase: the diagram looks the same on every load.
        packets.push({ el, path, t: (k / count + phase) % 1 });
      }
    };
    const n = diagram.journeys.length;
    diagram.journeys.forEach((path, i) => add(path, 'data', DENSITY, i / n));
    add(diagram.busPath, 'bus', Math.max(1, Math.round(DENSITY / 2)), 0);
    packets.forEach(place);
  }

  function frame(now: number): void {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    // rAF's timestamp can precede the performance.now() that seeded `last`.
    const dt = Math.min(Math.max(now - last, 0), 64);
    last = now;
    for (const p of packets) {
      p.t += (dt / 1000) * SPEED * 0.12 * motion.speed();
      if (p.t > 1) p.t -= 1;
      else if (p.t < 0) p.t += 1;
      place(p);
    }
  }

  function sync(): void {
    // Reduced motion removes the packets outright and leaves the drawing, which
    // carries the content, intact.
    const want = active && !motion.reduced() && !document.hidden;
    if (motion.reduced()) {
      layer.textContent = '';
      packets = [];
    } else if (active && !packets.length) {
      measure();
      build();
    }
    if (want === running) return;
    running = want;
    if (running) {
      measure();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
    }
  }

  const onVisibility = (): void => sync();
  const onResize = (): void => {
    measure();
    packets.forEach(place);
  };
  const unsub = motion.subscribe(sync);
  document.addEventListener('visibilitychange', onVisibility);
  addEventListener('resize', onResize);
  void pre;

  return {
    setActive(next): void {
      active = next;
      sync();
    },
    destroy(): void {
      running = false;
      cancelAnimationFrame(raf);
      unsub();
      document.removeEventListener('visibilitychange', onVisibility);
      removeEventListener('resize', onResize);
      layer.textContent = '';
    },
  };
}
