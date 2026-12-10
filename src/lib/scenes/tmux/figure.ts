/**
 * Pane 1: the ASCII figure, in the DOM.
 *
 * Owns the `<pre>` the solid3d renderer writes into: it picks a font size for
 * the pane, measures the character cell, sizes the grid, advances the spin and
 * assigns the markup. The animation loop itself (pacing, visibility, reduced
 * motion, ?freeze) belongs to createLoop; this object only answers build,
 * update and render.
 *
 * Input: arrow keys give the figure an angular impulse that decays, and
 * dragging spins it directly. Both are toys that show the geometry is live.
 */

import { clamp, damp } from "../../fx";
import { createFigure, createGrid, type Grid, gridSize, gridToHtml } from "./solid3d";

export interface FigureViewOptions {
  /** Box the figure is centred in; sets the grid size. */
  stage: HTMLElement;
  pre: HTMLElement;
  /** Hidden span of ten wide characters, used to measure a cell. */
  probe: HTMLElement;
  /** Receives "yaw 123°". */
  readout?: HTMLElement;
}

export interface FigureControl {
  /** Re-measure and re-allocate for the stage's current size. */
  build(width: number, height: number): void;
  /** Advance the impulse by `dt` seconds. */
  update(dt: number): void;
  /** Draw the frame at time `t` (seconds). */
  render(t: number): void;
  /** Spin the figure one notch (a key press). */
  nudge(direction: -1 | 1, redrawNow: boolean): void;
  destroy(): void;
}

// Slow base spin, and a counter-rotating core, so the two layers read as separate objects
const SHELL_SPIN = 0.5;
const CORE_SPIN = -0.9;
const CORE_PHASE = 0.8;

export function createFigureControl(opts: FigureViewOptions): FigureControl {
  const { stage, pre, probe, readout } = opts;
  const figure = createFigure();
  let grid: Grid | null = null;
  let extraYaw = 0;
  let impulse = 0;
  let lastT = 0;

  function build(width: number, height: number): void {
    // More rows means a finer picture: aim for ~50 rows, within legible limits
    const fs = clamp(height / 50, 7.5, 10);
    const lh = Math.round(fs * 1.15);
    for (const el of [pre, probe]) {
      el.style.fontSize = `${fs.toFixed(2)}px`;
      el.style.lineHeight = `${lh}px`;
    }
    const cw = probe.getBoundingClientRect().width / 10 || fs * 0.6;
    const { cols, rows } = gridSize(width, height, cw, lh);
    grid = createGrid(cols, rows, cw, lh);
  }

  function render(t: number): void {
    if (!grid) return;
    lastT = t;
    const yaw = t * SHELL_SPIN + extraYaw;
    figure.draw(grid, {
      yaw,
      pitch: 0.4 + 0.1 * Math.sin(t * 0.37),
      coreYaw: t * CORE_SPIN + CORE_PHASE,
      t,
    });
    pre.innerHTML = gridToHtml(grid);
    if (readout) {
      const deg = ((((yaw * 180) / Math.PI) % 360) + 360) % 360;
      readout.textContent = `yaw ${String(Math.round(deg)).padStart(3, "0")}°`;
    }
  }

  function update(dt: number): void {
    if (Math.abs(impulse) < 0.01) return;
    extraYaw += impulse * dt;
    impulse = damp(impulse, 0, 1.6, dt);
  }

  function nudge(direction: -1 | 1, redrawNow: boolean): void {
    if (redrawNow) {
      // no loop is running (reduced motion or frozen): turn by a fixed step and draw
      extraYaw += direction * 0.28;
      render(lastT);
    } else {
      impulse += direction * 2.2;
    }
  }

  // dragging the stage spins the figure; vertical drags are left to the page
  let dragX: number | null = null;
  const onDown = (e: PointerEvent): void => {
    dragX = e.clientX;
    stage.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent): void => {
    if (dragX === null) return;
    extraYaw += (e.clientX - dragX) * 0.012;
    dragX = e.clientX;
    render(lastT);
  };
  const onUp = (): void => {
    dragX = null;
  };
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);

  return {
    build,
    update,
    render,
    nudge,
    destroy(): void {
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
    },
  };
}
