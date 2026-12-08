// searchsploit command: look up known vulnerabilities in the simulated database.
// Based on the real searchsploit from Exploit-DB: search terms ANDed
// (title, service and version by default), a two-column "Exploit Title | Path"
// table, -t/--title, --cve, -x/--examine, -p/--path.
//
// Not simulated: -m/--mirror and -w/--www (nothing is copied or opened),
// --nmap (XML import), -u (update).

import {
  searchVulnerabilities,
  vulnerabilityByReference,
  formatVulnerabilities,
  formatVulnerabilityDetail,
  exploitPath,
  foundVulnerabilities,
  VERSION_SEARCHSPLOIT,
} from '../searchsploit';
import type { Command } from './index';
import type { Game } from '../shell';
import { help } from './manual';

// Record the query, and the CVEs a search actually returned (the state the
// chapters check: the notes must name a finding the search really made).
const record = (game: Game, query: string, ids: string[]) => {
  if (!game.state.searchsploit) game.state.searchsploit = { vulnerabilities: [] };
  game.state.searchsploit.searches = [...(game.state.searchsploit.searches ?? []), query];
  game.state.searchsploit.found = [...new Set([...foundVulnerabilities(game), ...ids])];
};

export const SEARCHSPLOIT: Record<string, Command> = {
  searchsploit: {
    ownOptions: true,
    launch: ({ args, game }) => {
      // -h or --help
      if (args.includes('-h') || args.includes('--help')) {
        return help('searchsploit', SEARCHSPLOIT.searchsploit, game.t);
      }
      // -V or --version
      if (args.includes('-V') || args.includes('--version')) {
        return `searchsploit ${VERSION_SEARCHSPLOIT} (simulated)`;
      }

      // Parse the options, then the search terms (the real tool ANDs them).
      let titleOnly = false;
      let cve: string | undefined;
      let examine: string | undefined;
      let showPath: string | undefined;
      const terms: string[] = [];

      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-t' || a === '--title') {
          titleOnly = true;
        } else if (a === '--cve') {
          cve = args[++i];
          if (!cve) return game.error(game.t('searchsploit-option-requires-arg', { option: 'cve' }), 1);
        } else if (a === '-x' || a === '--examine') {
          examine = args[++i];
          if (!examine) return game.error(game.t('searchsploit-option-requires-arg', { option: 'examine' }), 1);
        } else if (a === '-p' || a === '--path') {
          showPath = args[++i];
          if (!showPath) return game.error(game.t('searchsploit-option-requires-arg', { option: 'path' }), 1);
        } else if (a === '--nmap') {
          return game.error(game.t('searchsploit-nmap-unsupported'), 1);
        } else if (a.startsWith('-')) {
          return game.error(game.t('searchsploit-unrecognized-option', { option: a }), 1);
        } else {
          terms.push(a);
        }
      }

      // -x/--examine <id>: one exploit's details (the real one opens it; the
      // simulation shows the entry, read-only).
      if (examine) {
        const vuln = vulnerabilityByReference(game, examine);
        if (!vuln) return game.error(game.t('searchsploit-examine-none', { id: examine }), 1);
        // The examination lands in the state: the chapters check that the
        // finding was read before it was trusted.
        if (game.state.searchsploit) {
          game.state.searchsploit.examined = [...new Set([...(game.state.searchsploit.examined ?? []), vuln.id])];
        }
        return formatVulnerabilityDetail(vuln, game.t);
      }

      // -p/--path <id>: the exploit's path, as the real tool copies it.
      if (showPath) {
        const vuln = vulnerabilityByReference(game, showPath);
        if (!vuln) return game.error(game.t('searchsploit-examine-none', { id: showPath }), 1);
        return `/usr/share/exploitdb/${exploitPath(vuln)}`;
      }

      // A search needs something to look for.
      if (terms.length === 0 && !cve) {
        return game.error(game.t('searchsploit-no-terms'), 1);
      }

      // Record the query, then search.
      const query = [...terms, ...(cve ? [`--cve ${cve}`] : [])].join(' ');
      const vulns = searchVulnerabilities(game, { terms, titleOnly, cve });
      record(game, query, vulns.map((v) => v.id));
      return formatVulnerabilities(vulns, game.t);
    },
  },
};
