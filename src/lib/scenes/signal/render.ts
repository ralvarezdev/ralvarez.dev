/**
 * Drawing the Signal: the scan line, every particle as a pre-tinted sprite with
 * an optional chromatic ghost, and a bloom built from successive halvings (a
 * single big downscale aliases on sparse glyphs).
 */

import { clamp, type StageContext } from "../../fx";
import { TIMELINE } from "./build";
import { buildSpriteAtlas, canvasOf, RASTER_MASK_COLOR } from "./glyphs";
import type { SignalSim } from "./sim";

export interface SignalRenderer {
  /** Re-read nothing: the caller passes the resolved colours (accent, accent-2, accent-3, fg) and the mono font. */
  setPalette(colours: readonly string[], mono: string): void;
  /** Size the sprite atlas and the bloom buffers for this canvas and grid. */
  resize(canvas: HTMLCanvasElement, grid: number, dpr: number): void;
  draw(sc: StageContext, sim: SignalSim, t: number): void;
}

export function createSignalRenderer(): SignalRenderer {
  // Initial white mask defaults overwritten by CSS token colours on first theme read.
  let colours: readonly string[] = [RASTER_MASK_COLOR, RASTER_MASK_COLOR, RASTER_MASK_COLOR, RASTER_MASK_COLOR];
  let mono = "monospace";
  let atlas: HTMLCanvasElement | null = null;
  let spriteSize = 4;
  let glow1 = canvasOf(1, 1);
  let glow2 = canvasOf(1, 1);
  let glow3 = canvasOf(1, 1);

  const rebuildAtlas = (): void => {
    atlas = buildSpriteAtlas(spriteSize, colours, mono);
  };

  return {
    setPalette(c, m) {
      colours = c;
      mono = m;
      if (atlas) rebuildAtlas();
    },
    resize(canvas, grid, dpr) {
      spriteSize = Math.max(4, Math.ceil(grid * dpr));
      rebuildAtlas();
      glow1 = canvasOf(canvas.width >> 2, canvas.height >> 2);
      glow2 = canvasOf(canvas.width >> 3, canvas.height >> 3);
      glow3 = canvasOf(canvas.width >> 4, canvas.height >> 4);
    },
    draw(sc, sim, t) {
      const { ctx, canvas, dpr } = sc;
      const { p } = sim;
      if (!atlas) return;
      // Additive: overlaps bloom toward white.
      ctx.globalCompositeOperation = "lighter";

      // scan line + trailing wash
      const u = (t - TIMELINE.scanStart) / TIMELINE.scanDur;
      if (u >= 0 && u <= 1.04) {
        const x = p.left0 + clamp(u, 0, 1) * p.rw;
        const y1 = p.y0 - 26;
        const y2 = p.y0 + p.rh + 26;
        const gr = ctx.createLinearGradient(x - 120, 0, x, 0);
        gr.addColorStop(0, "rgba(0,0,0,0)");
        gr.addColorStop(1, colours[2]!);
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = gr;
        ctx.fillRect(x - 120, y1, 120, y2 - y1);
        ctx.globalAlpha = 1;
        ctx.fillStyle = colours[3]!;
        ctx.fillRect(x - 1, y1, 2, y2 - y1);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = colours[2]!;
        ctx.fillRect(x - 3, y1, 6, y2 - y1);
        ctx.font = `10px ${mono}`;
        ctx.globalAlpha = 0.9;
        ctx.fillText(`SCAN ${String(Math.round(clamp(u, 0, 1) * 100)).padStart(3, "0")}%`, x + 8, y1 + 10);
      }

      const off = p.fs * 0.1;
      const sz = spriteSize;
      const { sx, sy, ss, al, oc, och, vis, split } = sim;
      for (let i = 0; i < p.n; i++) {
        if (!vis[i]) continue;
        const s = p.grid * ss[i]!;
        const halfS = s / 2;
        const a = al[i]!;
        const dx = sx[i]! - halfS;
        const dy = sy[i]! - halfS;
        const srcX = och[i]! * sz;
        ctx.globalAlpha = a;
        ctx.drawImage(atlas, srcX, oc[i]! * sz, sz, sz, dx, dy, s, s);
        const sp = split[i]!;
        if (sp > 0.05) {
          // chromatic split: accent-2 / accent-3 ghosts
          const o = sp * off;
          ctx.globalAlpha = a * Math.min(1, sp * 1.2);
          ctx.drawImage(atlas, srcX, sz, sz, sz, dx + o, dy, s, s);
          ctx.drawImage(atlas, srcX, 2 * sz, sz, sz, dx - o, dy, s, s);
        }
      }

      // Bloom: halve repeatedly, then add the small versions back, upscaled.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const g1 = glow1.getContext("2d");
      const g2 = glow2.getContext("2d");
      const g3 = glow3.getContext("2d");
      if (g1 && g2 && g3) {
        for (const g of [g1, g2, g3]) g.globalCompositeOperation = "copy";
        g1.drawImage(canvas, 0, 0, glow1.width, glow1.height);
        g2.drawImage(glow1, 0, 0, glow2.width, glow2.height);
        g3.drawImage(glow2, 0, 0, glow3.width, glow3.height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.globalAlpha = 0.4;
        ctx.drawImage(glow2, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 0.7;
        ctx.drawImage(glow3, 0, 0, canvas.width, canvas.height);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
  };
}
