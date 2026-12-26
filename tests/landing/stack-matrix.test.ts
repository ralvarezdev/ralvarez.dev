import { describe, expect, it } from 'vitest';
import {
  buildStackMatrix,
  categoriesOf,
  matchSkillProjects,
  secondaryBuilds,
} from '../../src/lib/landing/stack-matrix';
import type { SceneProject } from '../../src/lib/scenes/types';

const sample: SceneProject[] = [
  {
    slug: 'ralvaskills',
    name: 'ralvaskills',
    lang: 'Go',
    category: 'tooling',
    summary: 'AI skills framework with Google ADK not included.',
    stack: ['go', 'cli', 'skills'],
  },
  {
    slug: 'uns-platform',
    name: 'uns-platform',
    lang: 'Go',
    category: 'platform',
    summary: 'Distributed telemetry with NATS and REST.',
    stack: ['nats', 'rest', 'grpc'],
  },
  {
    slug: 'ralvafi',
    name: 'ralvafi',
    lang: 'Go, TypeScript, Kotlin',
    category: 'app',
    summary: 'Self-hosted finance app with PostgreSQL and MCP.',
    stack: ['go', 'postgresql', 'react', 'kotlin', 'mcp'],
  },
  {
    slug: 'wro-fe-2027',
    name: 'wro-fe-2027',
    lang: 'TypeScript',
    category: 'robotics',
    summary: 'Unofficial 3D tool using Three.js and Zustand to restore clarity.',
    stack: ['typescript', 'react', 'threejs', 'zustand'],
  },
  {
    slug: 'mongo-note',
    name: 'mongo-note',
    lang: 'Python',
    category: 'app',
    summary: 'Uses google cloud and mongo storage to restore drafts.',
    stack: ['python', 'sqlite'],
  },
];

describe('secondaryBuilds', () => {
  it('excludes flagship canvas showcases and uns-platform while preserving order', () => {
    expect(secondaryBuilds(sample).map((p) => p.slug)).toEqual(['ralvafi', 'wro-fe-2027', 'mongo-note']);
  });
});

describe('categoriesOf', () => {
  it('computes All plus present categories in display order with exact counts', () => {
    expect(categoriesOf(secondaryBuilds(sample))).toEqual([
      { id: 'all', label: 'All', count: 3 },
      { id: 'app', label: 'Apps', count: 2 },
      { id: 'robotics', label: 'Robotics', count: 1 },
    ]);
  });
});

describe('matchSkillProjects', () => {
  it('uses word boundaries so Go and REST do not falsely match substrings', () => {
    expect(matchSkillProjects('Go', sample)).toEqual(['ralvaskills', 'uns-platform', 'ralvafi']);
    expect(matchSkillProjects('REST APIs', sample)).toEqual(['uns-platform']);
  });

  it('resolves aliases like Three.js and Android (Kotlin)', () => {
    expect(matchSkillProjects('Three.js', sample)).toEqual(['wro-fe-2027']);
    expect(matchSkillProjects('Android (Kotlin)', sample)).toEqual(['ralvafi']);
    expect(matchSkillProjects('MCP SDKs', sample)).toEqual(['ralvafi']);
  });
});

describe('buildStackMatrix', () => {
  it('produces symmetric forward and inverse maps', () => {
    const matrix = buildStackMatrix(
      [
        { id: 'languages', label: 'Languages', items: ['Go', 'TypeScript'] },
        { id: 'data', label: 'Data', items: ['PostgreSQL', 'Redis'] },
      ],
      sample,
    );
    expect(matrix.groups[0]?.items[0]).toEqual({
      skill: 'Go',
      slugs: ['ralvaskills', 'uns-platform', 'ralvafi'],
      count: 3,
    });
    expect(matrix.groups[1]?.items[1]).toEqual({ skill: 'Redis', slugs: [], count: 0 });
    expect(matrix.projectSkills.ralvafi).toEqual(['Go', 'TypeScript', 'PostgreSQL']);
    expect(matrix.projectSkills['wro-fe-2027']).toEqual(['TypeScript']);
  });
});
