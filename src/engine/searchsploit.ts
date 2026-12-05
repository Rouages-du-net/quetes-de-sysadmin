// Searchsploit simulated (https://www.exploit-db.com/searchsploit): a read-only
// tool that looks up known vulnerabilities by service name and version. It does
// not execute anything: it only consults a simulated database of fictitious CVEs
// (CVE-2099-NNNN format, as per the game's safety rules).
//
// Differences from the real searchsploit:
//   - Only searches the simulated database (no internet access)
//   - Only returns fictitious CVEs (CVE-2099-NNNN)
//   - Simplified output format
//   - No -x (download exploit) or -m (mirror) options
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
}

export interface SearchsploitState {
  // The database of vulnerabilities available in this chapter
  vulnerabilities: Vulnerability[];
  // Search history for the debrief
  searches?: string[];
}

/** The searchsploit database for this game state, or empty if not defined. */
export function searchsploitState(game: Game): SearchsploitState | undefined {
  return game.state.searchsploit;
}

/** Search vulnerabilities by service name and/or version. */
export function searchVulnerabilities(
  game: Game,
  service?: string,
  version?: string,
): Vulnerability[] {
  const state = searchsploitState(game);
  if (!state) return [];

  const serviceLower = service?.toLowerCase();
  const versionLower = version?.toLowerCase();

  return state.vulnerabilities.filter((v) => {
    const matchesService = !serviceLower || v.service.toLowerCase().includes(serviceLower);
    const matchesVersion = !versionLower || v.version.toLowerCase().includes(versionLower);
    return matchesService && matchesVersion;
  });
}

/** List all available services in the database. */
export function listServices(game: Game): string[] {
  const state = searchsploitState(game);
  if (!state) return [];
  return [...new Set(state.vulnerabilities.map((v) => v.service))].sort();
}

/** The title of a vulnerability, translated when the chapter gives it a key. */
export const vulnTitle = (v: Vulnerability, t: Translate) => (v.titleKey && t.exists(v.titleKey) ? t(v.titleKey) : v.title);
/** The description of a vulnerability, translated when the chapter gives it a key. */
export const vulnDescription = (v: Vulnerability, t: Translate) =>
  v.descriptionKey && t.exists(v.descriptionKey) ? t(v.descriptionKey) : v.description;

/** Format vulnerability output for display. */
export function formatVulnerabilities(vulns: Vulnerability[], t: Translate): string {
  if (vulns.length === 0) return t('searchsploit-none');

  const lines: string[] = [];
  for (const v of vulns) {
    lines.push(
      `${v.id.padEnd(20)} ${v.type.padEnd(10)} ${v.service} ${v.version} - ${vulnTitle(v, t)}`,
    );
  }
  return lines.join('\n');
}

/** Format detailed vulnerability information. */
export function formatVulnerabilityDetail(vuln: Vulnerability, t: Translate): string {
  return `${t('searchsploit-field-title')}: ${vulnTitle(vuln, t)}
${t('searchsploit-field-cve')}: ${vuln.id}
${t('searchsploit-field-service')}: ${vuln.service}
${t('searchsploit-field-version')}: ${vuln.version}
${t('searchsploit-field-type')}: ${vuln.type}
${t('searchsploit-field-description')}: ${vulnDescription(vuln, t)}
${t('searchsploit-field-reference')}: ${vuln.reference}`;
}
