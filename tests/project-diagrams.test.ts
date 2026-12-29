import { describe, expect, it } from 'vitest';
import {
  DIAG_H,
  DIAG_W,
  GLYPH_SLUGS,
  PROJECT_DIAGRAMS,
  buildDiagramAdjacency,
  isGlyphSlug,
} from '../src/lib/project-diagrams';

const EXPECTED_SLUGS = [
  'ralvaskills',
  'ralvafi',
  'ralvagym',
  'ralvapass',
  'ralvasend',
  'ralvadocket',
  'ralvabacklog',
  'wro-fe-2027',
  'vtitan',
  'identity',
] as const;

const ALL_PROJECT_SLUGS = [
  'ralvaskills',
  'klevor',
  'vtitan',
  'identity',
  'uns-platform',
  'ralvafi',
  'ralvagym',
  'ralvapass',
  'ralvasend',
  'ralvadocket',
  'ralvabacklog',
  'wro-fe-2027',
] as const;

describe('project bespoke diagrams', () => {
  it('defines bespoke diagrams for all 10 expected projects with illustrative captions', () => {
    for (const slug of EXPECTED_SLUGS) {
      const spec = PROJECT_DIAGRAMS[slug];
      expect(spec, `missing diagram for ${slug}`).toBeDefined();
      if (!spec) return;
      expect(spec.slug).toBe(slug);
      expect(spec.caption.startsWith('Illustrative architecture:')).toBe(true);
    }
  });

  it('keeps all zones, nodes, and sparklines within the 860x360 viewport', () => {
    for (const spec of Object.values(PROJECT_DIAGRAMS)) {
      for (const z of spec.zones ?? []) {
        expect(z.x, `${spec.slug}:${z.id}.x`).toBeGreaterThanOrEqual(0);
        expect(z.y, `${spec.slug}:${z.id}.y`).toBeGreaterThanOrEqual(0);
        expect(z.x + z.w, `${spec.slug}:${z.id}.right`).toBeLessThanOrEqual(DIAG_W);
        expect(z.y + z.h, `${spec.slug}:${z.id}.bottom`).toBeLessThanOrEqual(DIAG_H);
      }
      for (const n of spec.nodes) {
        expect(n.x, `${spec.slug}:${n.id}.x`).toBeGreaterThanOrEqual(0);
        expect(n.y, `${spec.slug}:${n.id}.y`).toBeGreaterThanOrEqual(0);
        expect(n.x + n.w, `${spec.slug}:${n.id}.right`).toBeLessThanOrEqual(DIAG_W);
        expect(n.y + n.h, `${spec.slug}:${n.id}.bottom`).toBeLessThanOrEqual(DIAG_H);
      }
      if (spec.sparkline) {
        expect(spec.sparkline.x + spec.sparkline.w).toBeLessThanOrEqual(DIAG_W);
        expect(spec.sparkline.y + spec.sparkline.h).toBeLessThanOrEqual(DIAG_H);
      }
    }
  });

  it('uses unique valid SVG paths with positive durations and non-negative delays', () => {
    for (const spec of Object.values(PROJECT_DIAGRAMS)) {
      const seen = new Set<string>();
      for (const p of spec.paths) {
        expect(seen.has(p.id), `duplicate path id ${spec.slug}:${p.id}`).toBe(false);
        seen.add(p.id);
        expect(p.d.startsWith('M '), `${spec.slug}:${p.id}`).toBe(true);
        expect(p.dur).toBeGreaterThan(0);
        expect(p.delay).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('covers all 12 projects with miniature glyphs and computes diagram adjacency', () => {
    expect([...GLYPH_SLUGS]).toEqual([...ALL_PROJECT_SLUGS]);
    for (const slug of ALL_PROJECT_SLUGS) expect(isGlyphSlug(slug)).toBe(true);
    expect(isGlyphSlug('unknown-project')).toBe(false);

    const passSpec = PROJECT_DIAGRAMS.ralvapass;
    expect(passSpec).toBeDefined();
    if (!passSpec) return;
    const passAdj = buildDiagramAdjacency(passSpec);
    expect(passAdj.port?.[2]).toContain('apps');
    expect(passAdj.port?.[2]).toContain('pg');
    expect(passAdj.port?.[3]).toContain('jwks-arc');

    const idSpec = PROJECT_DIAGRAMS.identity;
    expect(idSpec).toBeDefined();
    if (!idSpec) return;
    const idAdj = buildDiagramAdjacency(idSpec);
    expect(idAdj.core?.[2]).toContain('http');
    expect(idAdj.core?.[2]).toContain('pg');
    expect(idAdj.core?.[2]).toContain('valkey');
    expect(idAdj.core?.[3]).toContain('core-pg');
  });
});
