import { describe, expect, it } from 'vitest';
import {
  deniedTerms,
  embeddedText,
  forbiddenWording,
  unapprovedMentions,
  unapprovedUrls,
  urlsIn,
  visibleText,
} from '../scripts/lib/confidential.mjs';

const EMPLOYER = 'Automation Labs';
const PHRASES = ['Backend Engineer at Automation Labs', 'Backend Engineer · Automation Labs', 'company:`Automation Labs`'];

describe('urlsIn', () => {
  it('finds URLs and stops where HTML, JSON or prose ends them', () => {
    const text = `<a href="https://github.com/x/y">go</a> {"u":"https://a.dev/p&quot;,"} see https://b.dev/z. Also (https://c.dev)`;
    expect(urlsIn(text).sort()).toEqual(['https://a.dev/p', 'https://b.dev/z', 'https://c.dev', 'https://github.com/x/y']);
  });
  it('lists a URL once', () => {
    expect(urlsIn('https://a.dev https://a.dev')).toEqual(['https://a.dev']);
  });
});

describe('unapprovedUrls', () => {
  const allowed = ['https://github.com/ralvarezdev', 'https://github.com/teamsteelbot/klevor'];

  it('accepts what the profile lists, with or without a trailing slash', () => {
    expect(unapprovedUrls(['https://github.com/ralvarezdev/', 'https://github.com/teamsteelbot/klevor'], allowed)).toEqual([]);
  });
  it('accepts the site itself and its subdomains, and XML namespaces', () => {
    const urls = ['https://ralvarez.dev/about/', 'https://klevor.ralvarez.dev', 'http://www.w3.org/2000/svg', 'http://www.sitemaps.org/schemas/sitemap/0.9'];
    expect(unapprovedUrls(urls, allowed)).toEqual([]);
  });
  it('accepts the structured-data vocabulary a JSON-LD context names', () => {
    // The Person on the home page: schema.org is a vocabulary, not a link a reader follows.
    expect(unapprovedUrls(['https://schema.org', 'https://schema.org/Person'], allowed)).toEqual([]);
  });
  it('rejects a link the profile does not list, even on an allowed host', () => {
    expect(unapprovedUrls(['https://github.com/ralvarezdev/private-repo'], allowed)).toEqual(['https://github.com/ralvarezdev/private-repo']);
  });
  it('rejects another network and a look-alike host', () => {
    const bad = ['https://twitter.com/someone', 'https://evilralvarez.dev/', 'https://ralvarez.dev.evil.com/'];
    expect(unapprovedUrls(bad, allowed)).toEqual(bad);
  });
});

describe('unapprovedMentions', () => {
  it('accepts an approved phrase at the exact position', () => {
    expect(unapprovedMentions('I work as a Backend Engineer at Automation Labs, remotely.', EMPLOYER, PHRASES)).toEqual([]);
    expect(unapprovedMentions('role Backend Engineer · Automation Labs based', EMPLOYER, PHRASES)).toEqual([]);
  });
  it('is case-insensitive about the name', () => {
    expect(unapprovedMentions('Backend Engineer at automation labs', EMPLOYER, PHRASES)).toEqual([]);
  });
  it('flags a mention that describes anything else', () => {
    const bad = unapprovedMentions('At Automation Labs we built a pipeline for a client.', EMPLOYER, PHRASES);
    expect(bad).toHaveLength(1);
    expect(bad[0]).toContain('Automation Labs');
  });
  it('flags each unapproved mention, and only those', () => {
    const text = 'Backend Engineer at Automation Labs. Later: Automation Labs shipped X. And Automation Labs again.';
    expect(unapprovedMentions(text, EMPLOYER, PHRASES)).toHaveLength(2);
  });
  it('does not let a phrase approve a different occurrence of the name', () => {
    // the approved phrase is elsewhere in the text, not around this mention
    expect(unapprovedMentions('Automation Labs client list. Backend Engineer at Automation Labs', EMPLOYER, PHRASES)).toHaveLength(1);
  });
});

describe('forbiddenWording', () => {
  it('catches the ways of saying "hire me"', () => {
    for (const text of ['Open to work', 'open-to-work', 'available for hire', 'Hire me!', 'looking for a job', 'currently seeking roles']) {
      expect(forbiddenWording(text), text).not.toEqual([]);
    }
  });
  it('lets ordinary text through, including "seeking backwards"', () => {
    expect(forbiddenWording('seeking backwards in the tape; Backend Engineer; open source work')).toEqual([]);
  });
});

describe('deniedTerms', () => {
  it('finds a private term, ignoring case and blanks', () => {
    expect(deniedTerms('about ACME Corp today', ['acme corp', '', 'other'])).toEqual(['acme corp']);
  });
  it('finds nothing when no terms are configured', () => {
    expect(deniedTerms('anything', [])).toEqual([]);
  });
});

describe('page text', () => {
  const html = `<html><head><meta name="description" content="Backend Engineer at Automation Labs."><style>.x{}</style></head>
    <body><dd><b>Backend Engineer</b> · Automation Labs</dd><script>var c = 'secret';</script>
    <astro-island props="{&quot;n&quot;:[0,&quot;hidden&quot;]}"></astro-island><img alt="a label"></body></html>`;

  it('keeps visible text and attribute text, drops scripts and styles', () => {
    const text = visibleText(html);
    expect(text).toContain('Backend Engineer at Automation Labs.');
    expect(text).toContain('Backend Engineer · Automation Labs');
    expect(text).toContain('a label');
    expect(text).not.toContain('secret');
    expect(text).not.toContain('.x{}');
  });
  it('exposes what a page carries without showing it', () => {
    const hidden = embeddedText(html);
    expect(hidden).toContain("var c = 'secret'");
    expect(hidden).toContain('"hidden"');
  });
});
