/**
 * The checks behind `task confidential:check`, as pure functions so the tests
 * can run them on strings. Confidentiality is load-bearing here (CLAUDE.md,
 * docs/designs/2026-09-30-profile.md): the work at the employer is never described, some socials
 * are never linked, and nothing says the owner is looking for a job.
 */

/** URL-looking strings in a text. Stops at quotes, brackets, angle brackets and &, which end a URL in HTML and JSON. */
export function urlsIn(text) {
  const found = text.match(/https?:\/\/[^\s"'`<>()[\]{}\\&|·,;]+/g) ?? [];
  return [...new Set(found.map((u) => u.replace(/[.:!?]+$/, '')))];
}

const normalise = (url) => {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host.toLowerCase()}${u.pathname.replace(/\/+$/, '')}${u.search}`;
  } catch {
    return url;
  }
};

/** Hosts that are infrastructure or the site itself: any path is fine. */
const OPEN_HOSTS = [
  /^ralvarez\.dev$/,
  /\.ralvarez\.dev$/,
  /^www\.w3\.org$/,
  /^www\.sitemaps\.org$/,
  // The vocabulary of structured data, the way the two above are XML namespaces:
  // a JSON-LD `@context` names it, it is not a link a reader can follow.
  /^schema\.org$/,
];

/**
 * External URLs that are not the site's own, an XML namespace, or one of the
 * `allowed` URLs (exact, ignoring a trailing slash).
 */
export function unapprovedUrls(urls, allowed) {
  const ok = new Set(allowed.map(normalise));
  return urls.filter((url) => {
    let host;
    try {
      host = new URL(url).host.toLowerCase();
    } catch {
      return true;
    }
    if (OPEN_HOSTS.some((re) => re.test(host))) return false;
    return !ok.has(normalise(url));
  });
}

/**
 * Mentions of `employer` in `text` that are not part of an approved phrase.
 * A phrase approves an occurrence when it contains the employer's name and
 * sits at exactly that position.
 */
export function unapprovedMentions(text, employer, phrases) {
  const lower = text.toLowerCase();
  const needle = employer.toLowerCase();
  const bad = [];
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, at + needle.length)) {
    const approved = phrases.some((phrase) => {
      const k = phrase.toLowerCase().indexOf(needle);
      return k !== -1 && lower.startsWith(phrase.toLowerCase(), at - k);
    });
    if (!approved) bad.push(text.slice(Math.max(0, at - 40), at + needle.length + 40).replace(/\s+/g, ' '));
  }
  return bad;
}

/** Wording the site must never carry: it exists for exposure, not hiring. */
const NEVER = [
  /open[\s-]to[\s-]work/i,
  /available for (hire|work|freelance)/i,
  /\bhire me\b/i,
  /(looking|seeking) for (a |new )?(job|role|position|opportunit)/i,
  /currently (looking|seeking)/i,
];

export function forbiddenWording(text) {
  return NEVER.flatMap((re) => {
    const m = text.match(re);
    return m ? [m[0]] : [];
  });
}

/** Terms the owner keeps out of the repository (client names, internal project names). Case-insensitive. */
export function deniedTerms(text, terms) {
  const lower = text.toLowerCase();
  return terms.filter((t) => t && lower.includes(t.toLowerCase()));
}

/** Data a page carries without showing it: inline scripts and the props handed to scenes, entity-decoded. */
export function embeddedText(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const props = [...html.matchAll(/\sprops="([^"]*)"/g)].map((m) => m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  return [...scripts, ...props].join('\n');
}

/** A built HTML page as text: tags gone, and the text that lives in attributes (meta descriptions, labels) kept. */
export function visibleText(html) {
  // Attribute text has to be collected before the tags go, or it goes with them.
  const attributes = [...html.matchAll(/\s(?:alt|title|aria-label)="([^"]*)"/g)].map((m) => m[1]);
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<meta[^>]*\scontent="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]+>/g, ' ');
  return `${text} ${attributes.join(' ')}`.replace(/\s+/g, ' ');
}
