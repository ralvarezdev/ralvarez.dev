import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { unapprovedMentions } from '../scripts/lib/confidential.mjs';
import { personJsonLd, personSchema } from '../src/lib/structured-data';
import { identity } from '../src/lib/site';

const policy = JSON.parse(readFileSync(new URL('../data/confidentiality.json', import.meta.url), 'utf8'));

describe('the Person structured data', () => {
  const person = personSchema();

  it('is a schema.org Person with the fields a validator asks for', () => {
    expect(person['@context']).toBe('https://schema.org');
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe(identity.name);
    expect(person.url).toBe('https://ralvarez.dev/');
    expect(person.jobTitle).toBe(identity.role);
  });

  it('points every profile at an absolute https address', () => {
    for (const url of person.sameAs) expect(url).toMatch(/^https:\/\//);
    expect(person.sameAs).toContain('https://github.com/ralvarezdev');
  });

  it('names the school the profile names, and no employer', () => {
    expect(person.alumniOf.name).toBe('Universidad Rafael Urdaneta');
    // The employer may only appear in an approved phrase; a JSON `name` field is not one.
    expect(JSON.stringify(person)).not.toContain(policy.employer);
  });

  it('carries nothing the confidentiality policy would refuse once embedded', () => {
    const embedded = personJsonLd();
    expect(unapprovedMentions(embedded, policy.employer, policy.approvedMentions)).toEqual([]);
  });

  it('emits valid JSON the page can put in a script block', () => {
    const parsed = JSON.parse(personJsonLd());
    expect(parsed['@type']).toBe('Person');
    // A `</script>` inside the payload would end the block early; there is none.
    expect(personJsonLd()).not.toContain('</');
  });
});
