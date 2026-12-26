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

import { createStage, fontMono, mulberry32, type Palette, parseColor, readPalette, rgbaOf, type Stage } from "../fx";
import { requireEl, type SceneHandle } from "./mount";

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
  const canvas = requireEl<HTMLCanvasElement>(root, "canvas[data-vtitan-canvas]", "vtitan");
  const perceptionChip = root.querySelector<HTMLElement>('[data-vtitan-layer="perception"]');
  const autonomyChip = root.querySelector<HTMLElement>('[data-vtitan-layer="autonomy"]');
  const modeBtn = root.querySelector<HTMLButtonElement>("[data-vtitan-mode]");
  const tagEl = root.querySelector<HTMLElement>("[data-vtitan-tag]");
  const pillars = course();
  const period = PILLARS * SPACING;
  let pal: Palette = readPalette();
  let font = fontMono();
  let arenaMode = false;

  modeBtn?.addEventListener("click", () => {
    arenaMode = !arenaMode;
    modeBtn.setAttribute("aria-pressed", String(arenaMode));
    modeBtn.textContent = arenaMode ? "Camera view" : "Arena + FOV";
    if (tagEl) tagEl.textContent = arenaMode ? "arena + fov · illustrative" : "camera · illustrative";
    stage.redraw?.();
  });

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
      ctx.fillStyle = col("bg");
      ctx.fillRect(0, 0, w, h);

      if (arenaMode) {
        const lw = Math.min(w * 0.86, 620);
        const lx = (w - lw) / 2;
        const top = h * 0.08;
        const lh = h * 0.84;
        const ry = h * 0.78;
        const fl = h * 0.62;
        const fh = lw * 0.34;
        const c3 = col("accent-3", 0.6);
        ctx.fillStyle = col("bg-elev");
        ctx.fillRect(lx, top, lw, lh);
        ctx.strokeStyle = c3;
        ctx.lineWidth = 2;
        ctx.strokeRect(lx, top, lw, lh);
        ctx.strokeStyle = col("border");
        ctx.lineWidth = 1;
        for (let g = 1; g < 6; g++) {
          const gy = top + ((g + ((t * SPEED * 3) % 1)) / 6) * lh;
          ctx.beginPath();
          ctx.moveTo(lx, gy);
          ctx.lineTo(lx + lw, gy);
          ctx.stroke();
        }
        ctx.fillStyle = col("accent-3", 0.12);
        ctx.strokeStyle = c3;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mid, ry - 10);
        ctx.lineTo(mid - fh, ry - fl);
        ctx.lineTo(mid + fh, ry - fl);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        let hit = false;
        let steer = 0;
        for (let i = 0; i < PILLARS; i++) {
          const d = depthOf(i, t);
          if (d > 0.96 || d < 0.04) continue;
          const p = pillars[i]!;
          const px = mid + p.lane * lw * 0.24;
          const py = ry - d * h * 0.66;
          const inside = py <= ry - 10 && py >= ry - fl && Math.abs(px - mid) <= ((ry - py) / fl) * fh;
          if (inside && d < DETECT_FROM) {
            hit = true;
            steer += p.red ? -1 : 1;
          }
          ctx.fillStyle = rgbaOf(parseColor(p.red ? pal.danger : pal.success), 0.9);
          ctx.beginPath();
          ctx.arc(px, py, inside ? 8 : 6, 0, Math.PI * 2);
          ctx.fill();
          if (inside) {
            ctx.strokeStyle = c3;
            ctx.beginPath();
            ctx.arc(px, py, 13, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        const tx = mid + Math.max(-1, Math.min(1, steer)) * 54;
        ctx.strokeStyle = col("accent");
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(mid, ry - 10);
        ctx.quadraticCurveTo(mid, ry - 48, tx, ry - 86);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = col("accent");
        ctx.fillRect(mid - 14, ry - 14, 28, 22);
        ctx.fillStyle = col("bg");
        ctx.fillRect(mid - 10, ry - 10, 20, 14);
        ctx.font = `${Math.max(10, Math.min(12, w / 72))}px ${font}`;
        ctx.fillStyle = col("fg-muted");
        ctx.fillText("top-down corridor · FOV cone", lx + 10, top + 18);
        perceptionChip?.toggleAttribute("data-on", hit);
        autonomyChip?.toggleAttribute("data-on", hit);
        return;
      }

      const floor = ctx.createLinearGradient(0, horizon, 0, h);
      floor.addColorStop(0, col("bg-elev", 1));
      floor.addColorStop(1, col("bg-elev2", 1));
      ctx.fillStyle = floor;
      ctx.fillRect(0, horizon, w, h - horizon);

      // perspective at depth d: the lane edges converge on the horizon
      const half = (d: number): number => (1 - d) * w * 0.42 + w * 0.02;
      const yAt = (d: number): number => horizon + (1 - d) ** 1.6 * (h - horizon);

      // moving floor lines
      ctx.strokeStyle = col("border", 0.9);
      ctx.lineWidth = 1;
      const lines = 14;
      const shift = (t * SPEED * 3) % 1;
      for (let k = 0; k < lines; k++) {
        const d = 1 - (k + shift) / lines;
        const y = yAt(d);
        ctx.beginPath();
        ctx.moveTo(mid - half(d), y);
        ctx.lineTo(mid + half(d), y);
        ctx.stroke();
      }
      // walls
      ctx.strokeStyle = col("accent-3", 0.55);
      ctx.lineWidth = 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(mid + side * half(1), yAt(1));
        ctx.lineTo(mid + side * half(0), yAt(0));
        ctx.stroke();
      }

      // pillars, far to near; collect label candidates so overlapping horizon labels are culled
      const order = pillars.map((_, i) => i).sort((a, b) => depthOf(b, t) - depthOf(a, t));
      const labelCandidates: Array<{ bx: number; by: number; scale: number; label: string; conf: string }> = [];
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
        ctx.fillStyle = col("bg", 0.35);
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
          ctx.strokeStyle = col("accent", 0.3 + lock * 0.45);
          ctx.lineWidth = 1.25;
          ctx.strokeRect(bx, by, bw, bh);

          // corner-bracket reticles on locked targets
          if (lock >= 0.85) {
            const k = Math.max(6, Math.min(14, bw * 0.22));
            ctx.strokeStyle = col("accent-3", lock);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx, by + k);
            ctx.lineTo(bx, by);
            ctx.lineTo(bx + k, by);
            ctx.moveTo(bx + bw - k, by);
            ctx.lineTo(bx + bw, by);
            ctx.lineTo(bx + bw, by + k);
            ctx.moveTo(bx, by + bh - k);
            ctx.lineTo(bx, by + bh);
            ctx.lineTo(bx + k, by + bh);
            ctx.moveTo(bx + bw - k, by + bh);
            ctx.lineTo(bx + bw, by + bh);
            ctx.lineTo(bx + bw, by + bh - k);
            ctx.stroke();
          }

          if (lock >= 1 && scale > 0.34) {
            const conf = (0.94 + ((i * 7) % 5) * 0.01).toFixed(2);
            labelCandidates.push({
              bx,
              by,
              scale,
              label: `pillar · ${p.red ? "red" : "green"}`,
              conf,
            });
          }
        }
      }

      // Greedy near-to-far label placement so distant horizon labels never collide.
      labelCandidates.sort((a, b) => b.scale - a.scale);
      const placed: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
      const pad = 4;
      const fs = Math.max(10, Math.min(13, w / 70));
      ctx.font = `${fs}px ${font}`;
      for (const c of labelCandidates) {
        const text = `${c.label} ${c.conf}`;
        const tw = ctx.measureText(text).width + 10;
        const lh = 18;
        const lx = Math.max(4, Math.min(w - tw - 4, c.bx));
        const ly = Math.max(4, c.by - lh - 2);
        const box = { x0: lx - pad, y0: ly - pad, x1: lx + tw + pad, y1: ly + lh + pad };
        if (placed.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0)) continue;
        placed.push(box);
        ctx.fillStyle = col("bg", 0.88);
        ctx.fillRect(lx, ly, tw, lh);
        ctx.strokeStyle = col("accent-3", 0.55);
        ctx.lineWidth = 1;
        ctx.strokeRect(lx, ly, tw, lh);
        ctx.fillStyle = col("fg");
        ctx.fillText(text, lx + 5, ly + lh - 5);
      }

      // the layers light in turn: detecting, then handing the result to the code that acts on it
      const phase = (t * 1.6) % 2;
      perceptionChip?.toggleAttribute("data-on", detecting && phase < 1.2);
      autonomyChip?.toggleAttribute("data-on", detecting && phase >= 0.8);
    },
  });

  stage.start();
  return { destroy: () => stage.destroy() };
}
