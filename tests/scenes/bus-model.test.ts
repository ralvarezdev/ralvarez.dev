import { describe, expect, it } from 'vitest';
import { ARCHITECTURE, legendGroups, neighboursOf, validateArchitecture, type Architecture } from '../../src/lib/scenes/bus-model';

const node = (id: string, stage: Architecture['nodes'][number]['stage']): Architecture['nodes'][number] => ({
  id,
  stage,
  label: id,
  role: 'domain',
  tone: 'core',
  summary: '',
}) as Architecture['nodes'][number];

const arch = (nodes: Architecture['nodes'], links: Architecture['links']): Architecture => ({ ...ARCHITECTURE, nodes, links });

describe('the shipped architecture', () => {
  it('validates', () => {
    expect(() => validateArchitecture(ARCHITECTURE)).not.toThrow();
  });
  it('has no link to a node that does not exist', () => {
    const ids = new Set(ARCHITECTURE.nodes.map((n) => n.id));
    for (const l of ARCHITECTURE.links) {
      expect(ids.has(l.from), l.from).toBe(true);
      expect(ids.has(l.to), l.to).toBe(true);
    }
  });
});

describe('validateArchitecture', () => {
  it('rejects a duplicate node id', () => {
    expect(() => validateArchitecture(arch([node('a', 'source'), node('a', 'sink')], []))).toThrow(/duplicate node id "a"/);
  });
  it('rejects a link to an unknown node', () => {
    expect(() => validateArchitecture(arch([node('a', 'source')], [{ from: 'a', to: 'ghost' }]))).toThrow(/unknown node/);
  });
  it('rejects a second bus node', () => {
    expect(() => validateArchitecture(arch([node('b1', 'bus'), node('b2', 'bus')], []))).toThrow(/at most one bus/);
  });
});

describe('neighboursOf', () => {
  const a = arch(
    [node('in', 'source'), node('mid', 'core'), node('out', 'sink')],
    [
      { from: 'in', to: 'mid' },
      { from: 'mid', to: 'out' },
    ],
  );
  it('reports who feeds a node and whom it feeds', () => {
    const mid = neighboursOf(a, 'mid');
    expect(mid.receivesFrom.map((n) => n.id)).toEqual(['in']);
    expect(mid.sendsTo.map((n) => n.id)).toEqual(['out']);
  });
  it('has nothing upstream of a source and nothing downstream of a sink', () => {
    expect(neighboursOf(a, 'in').receivesFrom).toEqual([]);
    expect(neighboursOf(a, 'out').sendsTo).toEqual([]);
  });
});

describe('legendGroups', () => {
  it('reads sources, then the core, then sinks, and drops empty groups', () => {
    const groups = legendGroups(arch([node('s', 'sink'), node('c', 'core'), node('i', 'source')], []));
    expect(groups.map((g) => g.map((n) => n.id))).toEqual([['i'], ['c'], ['s']]);
    expect(legendGroups(arch([node('c', 'core')], []))).toHaveLength(1);
  });
  it('covers every node of the shipped architecture exactly once', () => {
    const ids = legendGroups(ARCHITECTURE).flat().map((n) => n.id);
    expect([...ids].sort()).toEqual(ARCHITECTURE.nodes.map((n) => n.id).sort());
  });
});
