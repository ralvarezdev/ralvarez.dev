#!/usr/bin/env node
/**
 * Checks the site console's pure command layer.
 *
 *   node --experimental-strip-types scripts/verify-console.mjs
 *
 * The commands are plain functions of a context, so they run here with no DOM.
 */
import { complete, findDestination, runCommand, suggestions } from '../src/lib/console/commands.ts';

let fail = 0;
const ok = (m) => console.log(`  ok    ${m}`);
const bad = (m) => { console.log(`  FAIL  ${m}`); fail++; };
const check = (cond, m) => (cond ? ok(m) : bad(m));

const ctx = {
  themes: [{ id: 'tokyo-night', label: 'Tokyo Night' }, { id: 'nord', label: 'Nord' }, { id: 'nord-light', label: 'Nord Light' }],
  currentTheme: 'tokyo-night',
  routeEffect: 'auto',
  speed: 1,
  reduced: false,
  routes: [{ href: '/', label: 'home' }, { href: '/projects', label: 'projects' }, { href: '/about', label: 'about' }],
  projects: [{ id: 'klevor', name: 'Klevor', tag: 'python' }],
  contact: [{ label: 'github', href: 'https://github.com/x', text: 'github.com/x' }],
  about: ['one', 'two'],
  facts: [{ key: 'k', value: 'v' }],
  whoami: { name: 'Ramón', role: 'Backend Engineer', place: 'Maracaibo', langs: 'Go' },
  neofetch: [{ key: 'os', value: 'Fedora' }],
  files: { 'about.md': [{ kind: 'para', text: 'hi' }], luna: [{ kind: 'text', text: 'Luna' }] },
};
const run = (l) => runCommand(l, ctx);
const effects = (l) => run(l).effects;

check(run('').lines.length === 0 && run('   ').effects.length === 0, 'blank line is a no-op');
check(run(':help').lines[0].kind === 'echo' && run(':help').lines[0].text === 'help', 'leading colon is accepted and echo is stripped of it');
check(run('nope').lines.some((l) => l.kind === 'text' && l.tone === 'err'), 'unknown command reports an error');
check(effects('clear')[0]?.type === 'clear' && run('clear').lines.length === 0, 'clear wipes its own echo');
check(effects('exit')[0]?.type === 'close' && effects('quit')[0]?.type === 'close', 'exit and quit close');

check(effects('theme nord')[0]?.id === 'nord', 'theme by exact id');
check(effects('theme nord-l')[0]?.id === 'nord-light', 'theme by unique prefix');
check(effects('theme no').length === 0, 'ambiguous prefix is refused');
check(effects('theme zzz').length === 0, 'unknown palette is refused');

check(effects('route tear')[0]?.effect === 'tear', 'route accepts a known effect');
check(effects('route spin').length === 0, 'route refuses an unknown effect');
check(effects('speed 9')[0]?.value === 3 && effects('speed 0.01')[0]?.value === 0.25, 'speed clamps to 0.25..3');
check(effects('speed abc').length === 0 && effects('speed -1').length === 0, 'speed refuses non-numbers and non-positives');
check(effects('reduce on')[0]?.on === true && effects('reduce off')[0]?.on === false, 'reduce on and off');
check(effects('reduce maybe').length === 0, 'reduce refuses other words');

check(effects('goto about')[0]?.href === '/about', 'goto a page');
check(effects('cd /projects/')[0]?.href === '/projects', 'cd with slashes');
check(effects('goto klevor')[0]?.href === '/projects/klevor', 'goto a project opens its case study');
check(effects('goto home')[0]?.href === '/', 'goto home');
check(effects('goto nowhere').length === 0 && effects('goto').length === 0, 'goto refuses unknown and empty');
check(findDestination('Klevor', ctx) === '/projects/klevor', 'project lookup is case-insensitive');

check(complete('th', ctx).join() === 'theme', 'completes a command name');
check(complete('theme ',  ctx).length === 3 && complete('theme no', ctx).length === 2, 'completes palette ids');
check(complete('route t', ctx).join() === 'tear', 'completes route effects');
check(complete('goto k', ctx).join() === 'klevor', 'completes projects for goto');
check(complete('help ', ctx).length === 0, 'no completion for commands without arguments');

check(effects('play wipe')[0]?.name === 'wipe' && effects('play boot')[0]?.name === 'boot', 'play runs a known animation');
check(effects('play nope').length === 0 && effects('play').length === 0, 'play refuses unknown names and lists when empty');
check(run('whoami').lines.some((l) => l.kind === 'row' && l.key === 'name'), 'whoami reports the name');
check(run('neofetch').lines.some((l) => l.kind === 'row' && l.key === 'os'), 'neofetch reports the os');
check(run('cat about.md').lines.some((l) => l.kind === 'para'), 'cat reads a known file');
check(run('cat nope').lines.some((l) => l.kind === 'text' && l.tone === 'err'), 'cat refuses an unknown file');
check(run('cat').lines.some((l) => l.kind === 'text' && l.text === 'about.md'), 'cat lists files when empty');
check(complete('cat a', ctx).join() === 'about.md', 'completes cat file names');
check(suggestions(ctx).includes('cat luna'), 'suggestions include a cat starter');
check(run('play').lines.some((l) => l.kind === 'row' && l.key === 'name'), 'play lists the name animation');
check(complete('play t', ctx).join() === 'tear,tmux', 'completes animation names');

console.log(fail ? `\n${fail} failed` : '\nall passed');
process.exit(fail ? 1 : 0);
