// rkhunter command: check for rootkits and malicious activity.
// Based on the real Rootkit Hunter tool.
//
// Options: --check, --list, -h, --help, -V, --version
// Simplified: no --update, --propupd, --checksk, etc.

import { runScan, formatResults, VERSION_RKHUNTER, getSummary, type RkhunterFinding } from '../rkhunter';
import type { Command } from './index';
import { help } from './manual';

export const RKHUNTER: Record<string, Command> = {
  rkhunter: {
    ownOptions: true,
    launch: ({ args, game }) => {
      // -h or --help
      if (args.includes('-h') || args.includes('--help')) {
        return help('rkhunter', RKHUNTER.rkhunter, game.t);
      }
      // -V or --version
      if (args.includes('-V') || args.includes('--version')) {
        return `Rootkit Hunter ${VERSION_RKHUNTER} (simulated)`;
      }

      // Parse arguments
      let check = false;
      let list = false;
      let update = false;

      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--check' || a === '-c') {
          check = true;
        } else if (a === '--list' || a === '-l') {
          list = true;
        } else if (a === '--update' || a === '-u') {
          update = true;
        } else if (a.startsWith('-')) {
          return game.error(`rkhunter: unrecognized option '${a}'\nTry 'rkhunter --help' for more information.`, 1);
        } else {
          return game.error(`rkhunter: unexpected argument '${a}'\nTry 'rkhunter --help' for more information.`, 1);
        }
      }

      // Default to check if no specific action requested
      if (!check && !list && !update) {
        check = true;
      }

      // Handle update (simulated - just return success message)
      if (update) {
        return 'Rootkit Hunter database updated (simulated).';
      }

      // Handle list (list available tests)
      if (list) {
        return 'Available tests:\n' + 
          '  - Rootkit checks\n' +
          '  - File properties checks\n' +
          '  - System commands checks\n' +
          '  - Network checks\n' +
          '  - System configuration checks\n' +
          '  - User account checks';
      }

      // Handle check (run scan)
      if (check) {
        // Check if we need root
        if (game.who !== 'root') {
          return game.error('rkhunter: must be run as root', 1);
        }

        const findings = runScan(game);
        
        // Update state
        if (!game.state.rkhunter) {
          game.state.rkhunter = { findings: [] };
        }
        game.state.rkhunter.findings = findings;
        game.state.rkhunter.scanned = true;
        game.state.rkhunter.summary = {
          warnings: findings.filter((f) => f.type === 'warning').length,
          suspicious: findings.filter((f) => f.type === 'suspicious').length,
          ok: findings.filter((f) => f.type === 'ok').length,
        };

        return formatResults(findings);
      }

      return '';
    },
  },
};
