// searchsploit command: look up known vulnerabilities in the simulated database.
// Based on the real searchsploit from Exploit-DB.
//
// Options: service name, version, -h, --help, -V, --version
// Simplified: no -x (download), -m (mirror), -t (title search), -c (case sensitive)

import { searchVulnerabilities, listServices, formatVulnerabilities, formatVulnerabilityDetail, VERSION_SEARCHSPLOIT, type Vulnerability } from '../searchsploit';
import type { Command } from './index';
import { help } from './manual';

// Record searches for the chapter state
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

      // Parse arguments: searchsploit <service> <version> or searchsploit <service>
      // Also: searchsploit -s <service> -v <version>
      let service: string | undefined;
      let version: string | undefined;
      let listAll = false;

      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-s' || a === '--service') {
          service = args[++i];
          if (!service) return game.error('searchsploit: option requires an argument -- service', 1);
        } else if (a === '-v' || a === '--version') {
          version = args[++i];
          if (!version) return game.error('searchsploit: option requires an argument -- version', 1);
        } else if (a === '-l' || a === '--list') {
          listAll = true;
        } else if (a === '-p' || a === '--nmap') {
          // Simplified: ignore nmap XML import
          return game.error('searchsploit: Nmap XML import not supported in this simulation', 1);
        } else if (a === '-x' || a === '--exact') {
          // Ignore exact match flag
          continue;
        } else if (a.startsWith('-')) {
          return game.error(`searchsploit: unrecognized option '${a}'\nTry 'searchsploit --help' for more information.`, 1);
        } else if (!service) {
          service = a;
        } else if (!version) {
          version = a;
        } else {
          return game.error(`searchsploit: unexpected argument '${a}'\nTry 'searchsploit --help' for more information.`, 1);
        }
      }

      // Record the search in state
      const searchQuery = [service, version].filter(Boolean).join(' ') || 'all';
      if (!game.state.searchsploit) {
        game.state.searchsploit = { vulnerabilities: [] };
      }
      game.state.searchsploit.searches = [...(game.state.searchsploit.searches || []), searchQuery];

      // List all services
      if (listAll) {
        const services = listServices(game);
        if (services.length === 0) return 'No services in the database.';
        return 'Available services:\n' + services.map((s) => `  - ${s}`).join('\n');
      }

      // Search vulnerabilities
      const vulns = searchVulnerabilities(game, service, version);
      return formatVulnerabilities(vulns);
    },
  },
};
