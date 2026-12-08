// Searchsploit simulated (https://www.exploit-db.com/searchsploit): a read-only
// tool that looks up known vulnerabilities by search terms. It does
// not execute anything: it only consults a simulated database of fictitious CVEs
// (CVE-2099-NNNN format, as per the game's safety rules).
//
// Differences from the real searchsploit:
//   - Only searches the simulated database (no internet access, no -u update)
//   - Only returns fictitious CVEs (CVE-2099-NNNN)
//   - No -m/--mirror or -w/--www (nothing is copied or opened) and no --nmap
//   - The database is defined per chapter (the chapter's searchsploit state)

import type { Game } from './shell';
import type { Translate } from '../texts';

export const VERSION_SEARCHSPLOIT = '0.1.0';

export interface Vulnerability {
  id: string; // CVE identifier (CVE-2099-NNNN)
  title: string;
  // The text key of the title (the chapter's texts), when it has one: the
  // formatters show the translated title, the stored one is the fallback.
  titleKey?: string;
  service: string;
  version: string;
  type: 'remote' | 'local' | 'dos' | 'web';
  description: string;
  descriptionKey?: string;
  reference: string; // Exploit-DB ID or similar
  // The path the real tool would print in its second column
  // (exploits/linux/webapps/50383.py), when the chapter gives one.
  path?: string;
}

export interface SearchsploitState {
  // The database of vulnerabilities available in this chapter
  vulnerabilities: Vulnerability[];
  // Search history for the debrief (the queries, as typed)
  searches?: string[];
  // The CVEs a search actually returned (the state the chapters check:
  // the notes must name a finding the search really made)
  found?: string[];
  // The entries actually examined with -x (the state the chapters check:
  // a finding is trusted once its details were read, not before)
  examined?: string[];
}

/** The searchsploit database for this game state, or empty if not defined. */
export function searchsploitState(game: Game): SearchsploitState | undefined {
  return game.state.searchsploit;
}

/** The CVEs a search actually returned in this chapter so far. */
export const foundVulnerabilities = (game: Game): string[] => searchsploitState(game)?.found ?? [];

/** The CVEs whose details were actually examined (-x) in this chapter so far. */
export const examinedVulnerabilities = (game: Game): string[] => searchsploitState(game)?.examined ?? [];

/** The path the real searchsploit prints in its second column. */
export const exploitPath = (v: Vulnerability): string =>
  v.path ?? `exploits/unix/${v.type}/${v.reference.replace(/^EDB-ID:? */, '')}.txt`;

export interface VulnerabilitySearch {
  // The terms, all of them required (the real tool ANDs them), matched
  // against the title, the service and the version.
  terms?: string[];
  // -t/--title: search just the exploit title.
  titleOnly?: boolean;
  // --cve <id>: only the entries whose CVE matches.
  cve?: string;
}

/** Search vulnerabilities: the terms ANDed (title, service and version by default), a CVE, or both. */
export function searchVulnerabilities(game: Game, search: VulnerabilitySearch): Vulnerability[] {
  const state = searchsploitState(game);
  if (!state) return [];

  const terms = (search.terms ?? []).map((term) => term.toLowerCase());
  const cve = search.cve?.toLowerCase();
  return state.vulnerabilities.filter((v) => {
    if (cve && !v.id.toLowerCase().includes(cve)) return false;
    if (terms.length === 0) return true;
    const haystacks = search.titleOnly ? [v.titleKey ?? '', v.title] : [v.titleKey ?? '', v.title, v.service, v.version];
    const haystack = [...new Set(haystacks)].join('\n').toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

/** The title of a vulnerability, translated when the chapter gives it a key. */
export const vulnTitle = (v: Vulnerability, t: Translate) => (v.titleKey && t.exists(v.titleKey) ? t(v.titleKey) : v.title);
/** The description of a vulnerability, translated when the chapter gives it a key. */
export const vulnDescription = (v: Vulnerability, t: Translate) =>
  v.descriptionKey && t.exists(v.descriptionKey) ? t(v.descriptionKey) : v.description;

/** Format the search results, like the real tool's two-column table. */
export function formatVulnerabilities(vulns: Vulnerability[], t: Translate): string {
  if (vulns.length === 0) return t('searchsploit-none');

  const rows: [string, string][] = vulns.map((v) => [`${vulnTitle(v, t)} (${v.id})`, exploitPath(v)]);
  const width = Math.max(...rows.map(([title]) => title.length), t('searchsploit-table-title').length);
  const line = '-'.repeat(width + 3 + Math.max(...rows.map(([, p]) => p.length), t('searchsploit-table-path').length));
  const row = ([title, path]: [string, string]) => `${title.padEnd(width)} | ${path}`;
  return [line, `${t('searchsploit-table-title').padEnd(width)} | ${t('searchsploit-table-path')}`, line, ...rows.map(row), line].join('\n');
}

/** Find one entry by its Exploit-DB id (with or without the EDB-ID: prefix) or its CVE. */
export function vulnerabilityByReference(game: Game, reference: string): Vulnerability | undefined {
  const state = searchsploitState(game);
  if (!state) return undefined;
  const cleaned = reference.replace(/^EDB-ID:? */i, '').replace(/\.py$|\.rb$|\.txt$/, '');
  return state.vulnerabilities.find((v) => v.reference === `EDB-ID:${cleaned}` || v.id.toLowerCase() === cleaned.toLowerCase());
}

/** Format detailed vulnerability information. */
export function formatVulnerabilityDetail(vuln: Vulnerability, t: Translate): string {
  return `${t('searchsploit-field-title')}: ${vulnTitle(vuln, t)}
${t('searchsploit-field-cve')}: ${vuln.id}
${t('searchsploit-field-service')}: ${vuln.service}
${t('searchsploit-field-version')}: ${vuln.version}
${t('searchsploit-field-type')}: ${vuln.type}
${t('searchsploit-field-description')}: ${vulnDescription(vuln, t)}
${t('searchsploit-field-reference')}: ${vuln.reference}
${t('searchsploit-field-path')}: ${exploitPath(vuln)}`;
}
