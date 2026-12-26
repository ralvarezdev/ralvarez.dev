import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Keeps "everything lives in Storybook" true as the repo grows: a new component,
 * route or mockup without a story fails here, not in a review.
 */

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

/** Components that are not visual on their own, with the reason. */
const EXCLUDED_COMPONENTS: Record<string, string> = {
  'src/components/fx/FxHead.astro': 'head-only runtime glue; no visual output',
  'src/components/fx/FxRuntime.astro': 'invisible runtime elements; exercised by every view story',
};

/** Each route's extracted view. Play routes share one view. */
const PAGE_VIEWS: Record<string, string> = {
  'src/pages/index.astro': 'HomeView',
  'src/pages/about.astro': 'AboutView',
  'src/pages/now.astro': 'NowView',
  'src/pages/thesis.astro': 'ThesisView',
  'src/pages/memorial.astro': 'MemorialView',
  'src/pages/colophon.astro': 'ColophonView',
  'src/pages/robotics.astro': 'RoboticsView',
  'src/pages/404.astro': 'NotFoundView',
  'src/pages/projects/index.astro': 'ProjectsIndexView',
  'src/pages/projects/[slug].astro': 'ProjectView',
  'src/pages/writing/index.astro': 'WritingIndexView',
  'src/pages/writing/[slug].astro': 'WritingPostView',
  'src/pages/play/bus.astro': 'PlayView',
  'src/pages/play/lidar.astro': 'PlayView',
  'src/pages/play/name.astro': 'PlayView',
  'src/pages/play/tmux.astro': 'PlayView',
};

describe('storybook coverage', () => {
  it('every component has a story or a documented exclusion', () => {
    const missing = walk('src/components')
      .filter((f) => f.endsWith('.astro'))
      .filter((f) => !EXCLUDED_COMPONENTS[f])
      .filter((f) => !existsSync(f.replace(/\.astro$/, '.stories.ts')));
    expect(missing).toEqual([]);
  });

  it('every route has an extracted view with a story', () => {
    const pages = walk('src/pages').filter((f) => f.endsWith('.astro'));
    const unmapped = pages.filter((p) => !PAGE_VIEWS[p]);
    expect(unmapped).toEqual([]);

    const missing = Object.values(PAGE_VIEWS)
      .flatMap((view) => [`src/views/${view}.astro`, `src/views/${view}.stories.ts`])
      .filter((f) => !existsSync(f));
    expect(missing).toEqual([]);
  });

  it('every tracked mockup is in the generated gallery', () => {
    const out = mkdtempSync(join(tmpdir(), 'mockup-stories-'));
    try {
      const result = spawnSync(process.execPath, ['scripts/gen-mockup-stories.mjs'], {
        encoding: 'utf8',
        env: { ...process.env, MOCKUP_STORIES_DIR: out },
      });
      expect(result.status, result.stderr).toBe(0);

      const gallery = readdirSync(out)
        .map((f) => readFileSync(join(out, f), 'utf8'))
        .join('\n');

      const mockups = execFileSync('git', ['ls-files', 'mockups'], { encoding: 'utf8' })
        .split('\n')
        .filter((f) => f.endsWith('.html'));
      const missing = mockups.filter((f) => !gallery.includes(`src: '/${f}'`));
      expect(missing).toEqual([]);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
