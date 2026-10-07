/**
 * vtitan scene: what the robot's camera sees on a course, and the object
 * detector picking out each pillar as it comes into range.
 *
 * Everything on screen is a pure function of the scene time, so the still frame
 * (reduced motion, ?freeze) is just the same draw at a fixed time. It is an
 * illustration: the course, the pillars and the boxes are generated, and no
 * number on it comes from a real run.
 *
 * Expected markup inside `root` (see VtitanScene.astro):
 *   canvas[data-vtitan-canvas]   required
 *   [data-vtitan-layer="perception" | "autonomy"]   optional chips that light up
 */

import { createStage, fontMono, parseColor, readPalette, rgbaOf, mulberry32, type Palette, type Stage } from '../fx';
import { requireEl, type SceneHandle } from './mount';

/** How far apart the pillars are along the course, and how fast the camera moves. */
const SPACING = 1;
const SPEED = 0.16;
/** Depth, 0 at the camera and 1 at the horizon. A pillar is detected inside this. */
const DETECT_FROM = 0.78;
const LOCKED_BY = 0.62;
const PILLARS = 9;
const STILL_T = 7.5;

interface Pillar {
  /** -1 left lane, 1 right lane */
  lane: number;
  red: boolean;
}

function course(): Pillar[] {
  const rand = mulberry32(2026);
  return Array.from({ length: PILLARS }, () => ({ lane: rand() < 0.5 ? -1 : 1, red: rand() < 0.5 }));
}

export function mountVtitan(root: HTMLElement): SceneHandle {
  const canvas = requireEl<HTMLCanvasElement>(root, 'canvas[data-vtitan-canvas]', 'vtitan');
  const perceptionChip = root.querySelector<HTMLElement>('[data-vtitan-layer="perception"]');
  const autonomyChip = root.querySelector<HTMLElement>('[data-vtitan-layer="autonomy"]');
  const pillars = course();
  const period = PILLARS * SPACING;
  let pal: Palette = readPalette();
  let font = fontMono();

  /** Depth of pillar i at time t: travels from the horizon (1) to the camera (0), then wraps. */
  const depthOf = (i: number, t: number): number => {
    const z = (((i * SPACING - t * SPEED * period) % period) + period) % period;
    return z / period;
  };

  const stage: Stage = createStage({
    canvas,
    host: root,
    maxFps: 60,
    restTime: STILL_T,
    build() {
      pal = readPalette();
      font = fontMono();
    },
    onTheme() {
      pal = readPalette();
    },
    draw(sc, t) {
      const { ctx, width: w, height: h } = sc;
      const horizon = h * 0.36;
      const mid = w / 2;
      const col = (token: keyof Palette, a = 1): string => rgbaOf(parseColor(pal[token]), a);

      // sky and floor
      ctx.fillStyle = col('bg');
      ctx.fillRect(0, 0, w, h);
      const floor = ctx.createLinearGradient(0, horizon, 0, h);
      floor.addColorStop(0, col('bg-elev', 1));
      floor.addColorStop(1, col('bg-elev2', 1));
      ctx.fillStyle = floor;
      ctx.fillRect(0, horizon, w, h - horizon);

      // perspective at depth d: the lane edges converge on the horizon
      const half = (d: number): number => (1 - d) * w * 0.42 + w * 0.02;
      const yAt = (d: number): number => horizon + (1 - d) ** 1.6 * (h - horizon);

      // moving floor lines
      ctx.strokeStyle = col('border', 0.9);
      ctx.lineWidth = 1;
      const lines = 14;
      const shift = (t * SPEED * 3) % 1;
      for (let k = 0; k < lines; k++) {
        const d = 1 - ((k + shift) / lines);
        const y = yAt(d);
        ctx.beginPath();
        ctx.moveTo(mid - half(d), y);
        ctx.lineTo(mid + half(d), y);
        ctx.stroke();
      }
      // walls
      ctx.strokeStyle = col('accent-3', 0.55);
      ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(mid + side * half(1), yAt(1));
        ctx.lineTo(mid + side * half(0), yAt(0));
        ctx.stroke();
      }

      // pillars, far to near
      const order = pillars.map((_, i) => i).sort((a, b) => depthOf(b, t) - depthOf(a, t));
      let detecting = false;
      for (const i of order) {
        const d = depthOf(i, t);
        if (d > 0.97 || d < 0.04) continue;
        const p = pillars[i]!;
        const scale = (1 - d) * 0.9 + 0.06;
        const pw = w * 0.07 * scale;
        const ph = h * 0.5 * scale;
        const x = mid + p.lane * half(d) * 0.55;
        const base = yAt(d);
        const fill = p.red ? pal.danger : pal.success;

        ctx.fillStyle = rgbaOf(parseColor(fill), 0.85);
        ctx.fillRect(x - pw / 2, base - ph, pw, ph);
        ctx.fillStyle = col('bg', 0.35);
        ctx.fillRect(x - pw / 2, base - ph, pw * 0.28, ph);

        // the detector: a box that settles on the pillar as it comes into range
        if (d < DETECT_FROM) {
          detecting = true;
          const lock = Math.min(1, (DETECT_FROM - d) / (DETECT_FROM - LOCKED_BY));
          const grow = (1 - lock) * 14 * scale;
          const bx = x - pw / 2 - 5 - grow;
          const by = base - ph - 5 - grow;
          const bw = pw + 10 + grow * 2;
          const bh = ph + 10 + grow * 2;
          ctx.strokeStyle = col('accent', 0.35 + lock * 0.65);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, bw, bh);
          if (lock >= 1 && scale > 0.22) {
            const label = `pillar · ${p.red ? 'red' : 'green'}`;
            ctx.font = `${Math.max(10, Math.min(13, w / 70))}px ${font}`;
            const tw = ctx.measureText(label).width + 10;
            ctx.fillStyle = col('bg', 0.85);
            ctx.fillRect(bx, by - 18, tw, 17);
            ctx.fillStyle = col('fg');
            ctx.fillText(label, bx + 5, by - 5);
          }
        }
      }

      // the layers light in turn: detecting, then handing the result to the code that acts on it
      const phase = (t * 1.6) % 2;
      perceptionChip?.toggleAttribute('data-on', detecting && phase < 1.2);
      autonomyChip?.toggleAttribute('data-on', detecting && phase >= 0.8);
    },
  });

  stage.start();
  return { destroy: () => stage.destroy() };
}
