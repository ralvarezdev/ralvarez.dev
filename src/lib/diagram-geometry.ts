/**
 * Pure SVG geometry helpers for ProjectDiagram.astro so layout constants and
 * math stay unit-testable outside the Astro compiler.
 */

import type { DiagNode } from "./project-diagrams";

export const HEX_CUT = 20;
export const HEX_INNER_PAD = 5;
export const HEX_INNER_CUT = 18;
export const SPARK_BASELINE_OFFSET = 26;
export const SPARK_START_X = 18;
export const SPARK_END_PAD = 16;
export const MOBILE_STAGE_GAP = 110;
export const M_ANCHOR_SINGLE = 120;
export const M_ANCHOR_BASE = 48;
export const M_ANCHOR_SPAN = 144;

export function hexPoints(w: number, h: number): string {
  const cut = Math.min(HEX_CUT, Math.round(w * 0.1));
  return `${cut},0 ${w - cut},0 ${w},${Math.round(h / 2)} ${w - cut},${h} ${cut},${h} 0,${Math.round(h / 2)}`;
}

export function hexInnerPoints(w: number, h: number): string {
  const pad = HEX_INNER_PAD;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const cut = Math.min(HEX_INNER_CUT, Math.round(iw * 0.1));
  return `${pad + cut},${pad} ${pad + iw - cut},${pad} ${pad + iw},${pad + Math.round(ih / 2)} ${pad + iw - cut},${pad + ih} ${pad + cut},${pad + ih} ${pad},${pad + Math.round(ih / 2)}`;
}

export function sparkFillPath(path: string, x: number, y: number, w: number, h: number): string {
  const bottom = y + h - SPARK_BASELINE_OFFSET;
  return `${path} L ${x + w - SPARK_END_PAD} ${bottom} L ${x + SPARK_START_X} ${bottom} Z`;
}

export function groupStages(nodes: readonly DiagNode[]): DiagNode[][] {
  const sorted = [...nodes].sort((a, b) => a.x - b.x || a.y - b.y);
  const stages: DiagNode[][] = [];
  let anchorX = Number.NEGATIVE_INFINITY;
  for (const node of sorted) {
    const current = stages[stages.length - 1];
    if (!current || node.x - anchorX > MOBILE_STAGE_GAP) {
      stages.push([node]);
      anchorX = node.x;
    } else {
      current.push(node);
    }
  }
  return stages;
}

export function mAnchor(idx: number, count: number): number {
  return count <= 1 ? M_ANCHOR_SINGLE : Math.round(M_ANCHOR_BASE + (idx / (count - 1)) * M_ANCHOR_SPAN);
}
