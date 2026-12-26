import { describe, expect, it } from 'vitest';
import {
  PLATFORM_EDGES,
  PLATFORM_NODES,
  PLATFORM_SCENARIOS,
  connectedTo,
  edgePath,
  nodeById,
} from '../../src/lib/landing/platform-flow';

describe('platform topology model', () => {
  it('defines unique nodes and edges with valid endpoints and SVG paths', () => {
    const nodeIds = new Set(PLATFORM_NODES.map((n) => n.id));
    const edgeIds = new Set(PLATFORM_EDGES.map((e) => e.id));
    expect(nodeIds.size).toBe(PLATFORM_NODES.length);
    expect(edgeIds.size).toBe(PLATFORM_EDGES.length);

    for (const edge of PLATFORM_EDGES) {
      const from = nodeById(edge.from);
      const to = nodeById(edge.to);
      expect(from, `missing from node ${edge.from}`).toBeDefined();
      expect(to, `missing to node ${edge.to}`).toBeDefined();
      if (from && to) {
        const d = edgePath(from, to);
        expect(d.startsWith('M ')).toBe(true);
      }
    }
  });

  it('keeps scenario node and edge references valid', () => {
    const nodeIds = new Set(PLATFORM_NODES.map((n) => n.id));
    const edgeIds = new Set(PLATFORM_EDGES.map((e) => e.id));
    expect(PLATFORM_SCENARIOS.length).toBe(5);

    for (const scenario of PLATFORM_SCENARIOS) {
      for (const n of scenario.nodes) expect(nodeIds.has(n), `${scenario.id}: ${n}`).toBe(true);
      for (const e of scenario.edges) expect(edgeIds.has(e), `${scenario.id}: ${e}`).toBe(true);
    }
  });

  it('uses internal /projects/ routes for all linked nodes', () => {
    const linked = PLATFORM_NODES.filter((n) => n.href);
    expect(linked.length).toBeGreaterThanOrEqual(6);
    for (const node of linked) {
      expect(node.href?.startsWith('/projects/')).toBe(true);
    }
  });

  it('computes incident edges and adjacent nodes for ralvapass', () => {
    const rel = connectedTo('ralvapass');
    expect(rel.nodes).toContain('ralvapass');
    expect(rel.nodes).toContain('ralvafi');
    expect(rel.nodes).toContain('ralvagym');
    expect(rel.nodes).toContain('ralvadocket');
    expect(rel.nodes).toContain('ralvasend');
    expect(rel.nodes).toContain('pg');
    expect(rel.nodes).toContain('nats');
    expect(rel.edges).toEqual([
      'e-fi-pass',
      'e-gym-pass',
      'e-doc-pass',
      'e-pass-send',
      'e-pass-pg',
      'e-pass-nats',
    ]);
  });
});
