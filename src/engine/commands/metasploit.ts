// metasploit command: a simplified Metasploit framework simulation.
// This is NOT a real Metasploit - it only works with fictitious CVEs
// and modifies only the simulated game state.
//
// Based loosely on the real Metasploit framework (https://www.metasploit.com/)
//
// Options: use, search, exploit, sessions, set, run, exit
// Simplified: no real modules, no real network operations

import {
  findExploit,
  listExploits,
  runExploit,
  formatExploitList,
  formatExploitInfo,
  getSession,
  closeSession,
  listPayloads,
  VERSION_METASPLOIT,
} from '../metasploit';
import type { Shell } from '../shell';
import type { Command, Context } from './index';
import { help } from './manual';

// Current context for the interactive-like mode
interface MetasploitContext {
  currentExploit?: string;
  options: {
    RHOSTS?: string;
    RPORT?: number;
    LHOST?: string;
    LPORT?: number;
    payload?: string;
  };
}

// Store context per game (simulated)
const contexts: Map<object, MetasploitContext> = new Map();

function getContext(game: object): MetasploitContext {
  if (!contexts.has(game)) {
    contexts.set(game, { options: {} });
  }
  return contexts.get(game)!;
}

export const METASPLOIT: Record<string, Command> = {
  msfconsole: {
    ownOptions: true,
    launch: ({ args, game, input, last }: Context) => {
      // -h or --help
      if (args.includes('-h') || args.includes('--help')) {
        return help('metasploit', METASPLOIT.msfconsole, game.t);
      }
      // -V or --version
      if (args.includes('-V') || args.includes('--version')) {
        return game.t('msfconsole-version', { version: VERSION_METASPLOIT });
      }

      // If no arguments, start interactive mode
      if (args.length === 0) {
        return startInteractiveMode(game);
      }

      // Handle single command mode (e.g., msfconsole -q -x "use exploit; set RHOSTS 192.0.2.1; exploit")
      if (args.includes('-q') || args.includes('-x')) {
        return handleQuickMode(args, game);
      }

      return startInteractiveMode(game);
    },
  },
  metasploit: {
    ownOptions: true,
    launch: (ctx: Context) => {
      // Alias for msfconsole
      return METASPLOIT.msfconsole.launch!(ctx);
    },
  },
};

function startInteractiveMode(game: Shell): string {
  const ctx = getContext(game);
  // Reset context for new session
  ctx.currentExploit = undefined;
  ctx.options = {};

  return game.t('msfconsole-banner', { version: VERSION_METASPLOIT }) + '\nmsf > ';
}

function handleQuickMode(args: string[], game: Shell): string {
  // Extract the command string from -x
  const xIndex = args.indexOf('-x');
  if (xIndex < 0) {
    return game.t('msfconsole-quick-usage');
  }

  const commandString = args[xIndex + 1];
  if (!commandString) {
    return game.t('msfconsole-quick-no-command');
  }

  // Parse and execute the command
  return executeMetasploitCommand(commandString, game);
}

/** Parse a metasploit command string and execute it. */
export function executeMetasploitCommand(command: string, game: Shell): string {
  const ctx = getContext(game);
  const trimmed = command.trim();

  if (!trimmed) {
    return 'msf > ';
  }

  // Split by semicolon for multiple commands
  const commands = trimmed.split(';').map((c) => c.trim()).filter(Boolean);
  let output = '';

  for (const cmd of commands) {
    const result = executeSingleCommand(cmd, ctx, game);
    if (result) {
      output += result + '\n';
    }
  }

  return output + 'msf > ';
}

function executeSingleCommand(command: string, ctx: MetasploitContext, game: Shell): string {
  const parts = command.split(/\s+/).filter(Boolean);
  const cmd = parts[0]?.toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case 'help':
    case '?':
      return game.t('msfconsole-help');

    case 'use': {
      if (args.length === 0) {
        return game.t('msfconsole-usage-use');
      }
      const exploitId = args.join(' ');
      const foundExploit = findExploit(game, exploitId);
      if (!foundExploit) {
        // Try to find by partial match
        const allExploits = listExploits(game);
        const matches = allExploits.filter((e) =>
          e.id.includes(exploitId) || e.name.toLowerCase().includes(exploitId.toLowerCase())
        );
        if (matches.length === 0) {
          return game.t('msfconsole-use-not-found', { exploit: exploitId });
        }
        if (matches.length > 1) {
          return game.t('msfconsole-use-multiple', { exploit: exploitId }) + '\n' + matches.map((e) => `  ${e.id}`).join('\n');
        }
        const matchedExploit = matches[0];
        ctx.currentExploit = matchedExploit.id;
        return game.t('msfconsole-exploit-set', { id: matchedExploit.id, name: matchedExploit.name });
      }
      ctx.currentExploit = foundExploit.id;
      return game.t('msfconsole-exploit-set', { id: foundExploit.id, name: foundExploit.name });
    }

    case 'search': {
      if (args.length === 0) {
        return formatExploitList(listExploits(game), game.t);
      }
      const searchTerm = args.join(' ').toLowerCase();
      const allExploits = listExploits(game);
      const matches = allExploits.filter((e) =>
        e.id.toLowerCase().includes(searchTerm) ||
        e.name.toLowerCase().includes(searchTerm) ||
        e.description.toLowerCase().includes(searchTerm) ||
        e.cve.toLowerCase().includes(searchTerm) ||
        e.target.toLowerCase().includes(searchTerm)
      );
      if (matches.length === 0) {
        return game.t('msfconsole-search-no-match', { term: args.join(' ') });
      }
      const rows = matches.map((e) =>
        `  ${e.id}\n` +
        `      ${game.t('msfconsole-field-name')}: ${e.name}\n` +
        `      ${game.t('msfconsole-field-cve')}: ${e.cve}\n` +
        `      ${game.t('msfconsole-field-target')}: ${e.target} ${e.targetVersion}`
      ).join('\n\n');
      return game.t('msfconsole-search-matches', { count: matches.length }) + '\n\n' + rows;
    }

    case 'info': {
      if (!ctx.currentExploit) {
        return game.t('msfconsole-no-exploit-selected');
      }
      const infoExploit = findExploit(game, ctx.currentExploit);
      if (!infoExploit) {
        return game.t('msfconsole-info-not-found', { exploit: ctx.currentExploit });
      }
      return formatExploitInfo(infoExploit, game.t);
    }

    case 'set': {
      if (args.length < 2) {
        return game.t('msfconsole-usage-set');
      }
      const option = args[0].toUpperCase();
      const value = args.slice(1).join(' ');

      // Validate numeric options
      if (option === 'RHOSTS' || option === 'LHOST') {
        // Just store the value
        ctx.options[option] = value;
      } else if (option === 'RPORT' || option === 'LPORT') {
        const num = parseInt(value);
        if (isNaN(num) || num < 1 || num > 65535) {
          return game.t('msfconsole-invalid-port', { value });
        }
        ctx.options[option] = num;
      } else if (option === 'PAYLOAD') {
        const payloads = listPayloads();
        if (!payloads.includes(value)) {
          return game.t('msfconsole-unknown-payload', { payload: value, list: payloads.join(', ') });
        }
        ctx.options.payload = value;
      } else {
        (ctx.options as Record<string, string | number>)[option] = value;
      }
      return `${option} => ${ctx.options[option as keyof MetasploitContext['options']]}`;
    }

    case 'show': {
      if (args.length === 0 || args[0].toLowerCase() !== 'options') {
        return game.t('msfconsole-usage-show');
      }
      if (!ctx.currentExploit) {
        return game.t('msfconsole-no-exploit-selected');
      }
      const showExploit = findExploit(game, ctx.currentExploit);
      if (!showExploit) {
        return game.t('msfconsole-info-not-found', { exploit: ctx.currentExploit });
      }

      let output = game.t('msfconsole-show-title', { exploit: ctx.currentExploit }) + '\n\n';
      output += game.t('msfconsole-show-columns') + '\n';
      output += `  ----   ---------------  --------  -----------\n`;
      output += game.t('msfconsole-show-rhosts', { value: ctx.options.RHOSTS ?? '' }) + '\n';
      output += game.t('msfconsole-show-rport', { value: ctx.options.RPORT ?? 'default' }) + '\n';
      output += game.t('msfconsole-show-lhost', { value: ctx.options.LHOST ?? '' }) + '\n';
      output += game.t('msfconsole-show-lport', { value: ctx.options.LPORT ?? '4444' }) + '\n';
      output += game.t('msfconsole-show-payload', { value: ctx.options.payload ?? 'cmd/unix/reverse' });
      return output;
    }

    case 'exploit':
    case 'run': {
      if (!ctx.currentExploit) {
        return game.t('msfconsole-no-exploit-selected');
      }

      // The engine checks the options and records the attempt (success or
      // failure); a missing RHOSTS is a failed attempt like the others.
      const result = runExploit(game, ctx.currentExploit, ctx.options);
      if (result.success) {
        let output = game.t('msfconsole-exploit-success', { message: result.message }) + '\n';
        if (result.session) {
          output += game.t('msfconsole-session-opened', { id: result.session.id, type: result.session.type, target: result.session.target }) + '\n';
          output += game.t('msfconsole-interact', { id: result.session.id }) + '\n';
        }
        return output;
      } else {
        return game.t('msfconsole-exploit-failed', { message: result.message });
      }
    }

    case 'sessions': {
      if (args.length === 0) {
        const session = getSession(game);
        if (!session) {
          return game.t('msfconsole-no-sessions');
        }
        return game.t('msfconsole-sessions-header') + '\n' +
          `  ${session.id}  ${session.type.padEnd(10)} ${session.target}`;
      }

      const subCmd = args[0].toLowerCase();
      if (subCmd === '-i' || subCmd === '--interact') {
        if (args.length < 2) {
          return game.t('msfconsole-usage-sessions');
        }
        const sessionId = parseInt(args[1]);
        const session = getSession(game);
        if (!session || session.id !== sessionId) {
          return game.t('msfconsole-session-not-found', { id: sessionId });
        }
        return game.t('msfconsole-session-interact', { id: sessionId, type: session.type, target: session.target }) + '\n\n' +
          game.t('msfconsole-session-return') + '\n\n' +
          `${session.target} > `;
      } else if (subCmd === '-k' || subCmd === '--kill') {
        return closeSession(game, game.t);
      }
      return game.t('msfconsole-unknown-sessions');
    }

    case 'payloads':
      return game.t('msfconsole-payloads-list') + '\n' + listPayloads().map((p) => `  ${p}`).join('\n');

    case 'exit':
    case 'quit':
      // Clear context
      ctx.currentExploit = undefined;
      ctx.options = {};
      return game.t('msfconsole-exiting');

    default:
      return game.t('msfconsole-unknown-command', { command: cmd ?? '' });
  }
}
