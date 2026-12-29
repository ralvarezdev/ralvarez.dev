// Deploys dist/ as Cloudflare Worker(s) (static assets). The public hostnames are
// configuration, not code: SITE_HOST (a bare hostname such as ralvarez.dev) comes from
// .env, the shell or a repository variable. SITE_EXTRA_HOSTS adds comma-separated bare
// hostnames (e.g. ramonalvarez.com,www.ramonalvarez.com) served with the same dist/
// while SITE_URL stays canonical on SITE_HOST.
//
// Secret handling (by reference): CLOUDFLARE_API_TOKEN_FILE names a mode-0600 file
// outside the repo (leading ~ expanded), read here and handed to wrangler only.
// CLOUDFLARE_API_TOKEN still works and wins when both are set.
//
// Per-zone token mode: when SITE_EXTRA_API_TOKEN_FILE (or SITE_EXTRA_API_TOKEN) is set
// alongside SITE_EXTRA_HOSTS, the extra hosts deploy as their own Worker named after
// the apex hostname (e.g. ramonalvarez.com -> ramonalvarezcom) using that zone's token,
// keeping least-privilege one-token-per-domain isolation. Otherwise all routes share
// the primary Worker and token.
//
// Extra arguments go to wrangler (`node scripts/deploy.mjs --dry-run`).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const HOST_RE = /^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/;

function assertHost(value, label) {
  if (!HOST_RE.test(value)) {
    console.error(`${label} must be a bare hostname, got "${value}"`);
    process.exit(2);
  }
}

function readToken(directValue, filePath, label) {
  const direct = (directValue ?? '').trim();
  if (direct) return direct;
  const resolved = (filePath ?? '').trim().replace(/^~(?=\/|$)/, homedir());
  if (!resolved) return '';
  try {
    return readFileSync(resolved, 'utf8').trim();
  } catch {
    console.error(`cannot read ${label} (${resolved})`);
    process.exit(2);
  }
}

function workerNameFromHost(hostname) {
  const apex = hostname.replace(/^www\./, '');
  return apex.replace(/[^a-z0-9]/g, '');
}

const host = (process.env.SITE_HOST ?? '').trim().toLowerCase();
if (host) assertHost(host, 'SITE_HOST');

const rawExtras = (process.env.SITE_EXTRA_HOSTS ?? '')
  .split(',')
  .map((entry) => entry.trim().toLowerCase())
  .filter(Boolean);
for (const extra of rawExtras) assertHost(extra, 'SITE_EXTRA_HOSTS');

const extraHosts = [...new Set(rawExtras.filter((entry) => entry !== host))];
if (!host && extraHosts.length > 0) {
  console.error('SITE_EXTRA_HOSTS requires SITE_HOST to be set as the primary hostname');
  process.exit(2);
}

// wrangler.jsonc allows // comments and trailing commas; nothing else is non-JSON.
const strip = (text) =>
  text
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n')
    .replace(/,(\s*[}\]])/g, '$1');

const base = JSON.parse(strip(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8')));
const extraArgs = process.argv.slice(2);
const cwd = new URL('..', import.meta.url).pathname;

function deployTarget({ name, hosts, configFile, token, redirectOrigin }) {
  const targetBase = redirectOrigin
    ? {
        name,
        compatibility_date: base.compatibility_date,
        main: './scripts/redirect-worker.mjs',
        vars: { REDIRECT_ORIGIN: redirectOrigin },
      }
    : { ...base, name };
  const config =
    hosts.length > 0
      ? { ...targetBase, routes: hosts.map((pattern) => ({ pattern, custom_domain: true })) }
      : targetBase;
  const out = new URL(`../${configFile}`, import.meta.url);
  writeFileSync(out, `${JSON.stringify(config, null, 2)}\n`);
  console.error(
    hosts.length > 0
      ? `deploying ${config.name} to ${hosts.join(', ')}${redirectOrigin ? ` (-> 301 ${redirectOrigin})` : ''}`
      : `deploying ${config.name} with no custom domain (SITE_HOST unset)`,
  );

  const env = { ...process.env };
  if (token) env.CLOUDFLARE_API_TOKEN = token;
  else delete env.CLOUDFLARE_API_TOKEN;

  const run = spawnSync(
    'pnpm',
    ['dlx', '--allow-build=esbuild,workerd', 'wrangler@4', 'deploy', '--config', out.pathname, ...extraArgs],
    {
      stdio: 'inherit',
      env,
      cwd,
    },
  );
  if ((run.status ?? 1) !== 0) process.exit(run.status ?? 1);
}

const hasSeparateExtraToken = Boolean(
  (process.env.SITE_EXTRA_API_TOKEN ?? '').trim() || (process.env.SITE_EXTRA_API_TOKEN_FILE ?? '').trim(),
);

if (extraHosts.length > 0 && hasSeparateExtraToken) {
  const primaryToken = readToken(
    process.env.CLOUDFLARE_API_TOKEN,
    process.env.CLOUDFLARE_API_TOKEN_FILE,
    'CLOUDFLARE_API_TOKEN_FILE',
  );
  const extraToken = readToken(
    process.env.SITE_EXTRA_API_TOKEN,
    process.env.SITE_EXTRA_API_TOKEN_FILE,
    'SITE_EXTRA_API_TOKEN_FILE',
  );
  deployTarget({
    name: base.name,
    hosts: [host],
    configFile: 'wrangler.deploy.jsonc',
    token: primaryToken,
  });
  deployTarget({
    name: workerNameFromHost(extraHosts[0]),
    hosts: extraHosts,
    configFile: 'wrangler.deploy.extra.jsonc',
    token: extraToken,
    redirectOrigin: `https://${host}`,
  });
} else {
  const token = readToken(
    process.env.CLOUDFLARE_API_TOKEN,
    process.env.CLOUDFLARE_API_TOKEN_FILE,
    'CLOUDFLARE_API_TOKEN_FILE',
  );
  deployTarget({
    name: base.name,
    hosts: host ? [host, ...extraHosts] : [],
    configFile: 'wrangler.deploy.jsonc',
    token,
  });
}
