// rkhunter command: check for rootkits and malicious activity.
// Based on the real Rootkit Hunter tool.
//
// Options: --check, --list, -h, --help, -V, --version
// Simplified: no --update, --propupd, --checksk, etc.

import { runScan, formatResults, VERSION_RKHUNTER } from '../rkhunter';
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
          return game.error(game.t('rkhunter-unrecognized-option', { option: a }), 1);
        } else {
          return game.error(game.t('rkhunter-unexpected-argument', { arg: a }), 1);
        }
      }

      // Default to check if no specific action requested
      if (!check && !list && !update) {
        check = true;
      }

      // Handle update (simulated - just return success message)
      if (update) {
        return game.t('rkhunter-db-updated');
      }

      // Handle list (list available tests)
      if (list) {
        return game.t('rkhunter-tests-list');
      }

      // Handle check (run scan)
      if (check) {
        // Check if we need root
        if (game.who !== 'root') {
          return game.error(game.t('rkhunter-root-required'), 1);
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

        return formatResults(findings, game.t);
      }

      return '';
    },
  },
};
