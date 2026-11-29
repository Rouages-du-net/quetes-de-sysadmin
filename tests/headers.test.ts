// The site's HTTP headers (public/.htaccess, read by Apache): the security
// policy keeps other sites from framing the pages (the game embeds through
// a script, docs/EMBEDDING.md), and browsers are told to stay on HTTPS.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const rules = readFileSync('public/.htaccess', 'utf8')
  .split('\n')
  .filter((l) => !l.trim().startsWith('#'))
  .join('\n');

describe('The site\'s headers', () => {
  it('the CSP forbids framing by another site', () => {
    const csp = /Content-Security-Policy "([^"]+)"/.exec(rules)![1];
    expect(csp.split(';').map((d) => d.trim())).toContain("frame-ancestors 'self'");
  });

  it('HSTS for a year, without binding the domain\'s other subdomains', () => {
    const hsts = /Header always set Strict-Transport-Security "([^"]+)"/.exec(rules)?.[1];
    expect(hsts).toBe('max-age=31536000');
  });
});
