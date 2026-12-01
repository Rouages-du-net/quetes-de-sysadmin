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
//   - The database is defined per chapter (Chapter.etat.searchsploit)

import type { Game } from './shell';

export const VERSION_SEARCHSPLOIT = '0.1.0';

export interface Vulnerability {
  id: string; // CVE identifier (CVE-2099-NNNN)
  title: string;
  service: string;
  version: string;
  type: 'remote' | 'local' | 'dos' | 'web';
  description: string;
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

/** Format vulnerability output for display. */
export function formatVulnerabilities(vulns: Vulnerability[]): string {
  if (vulns.length === 0) return 'No vulnerabilities found.';

  const lines: string[] = [];
  for (const v of vulns) {
    lines.push(
      `${v.id.padEnd(20)} ${v.type.padEnd(10)} ${v.service} ${v.version} - ${v.title}`,
    );
  }
  return lines.join('\n');
}

/** Format detailed vulnerability information. */
export function formatVulnerabilityDetail(vuln: Vulnerability): string {
  return `Title: ${vuln.title}
CVE: ${vuln.id}
Service: ${vuln.service}
Version: ${vuln.version}
Type: ${vuln.type}
Description: ${vuln.description}
Reference: ${vuln.reference}`;
}
