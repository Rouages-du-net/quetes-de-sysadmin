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
  type Exploit,
  type ExploitOptions,
} from '../metasploit';
import type { Command, Context } from './index';
import { help } from './manual';

// Current context for the interactive-like mode
interface MetasploitContext {
  currentExploit?: string;
  options: ExploitOptions;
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
        return `Metasploit Framework ${VERSION_METASPLOIT} (simulated)`;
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

function startInteractiveMode(game: object): string {
  const ctx = getContext(game);
  // Reset context for new session
  ctx.currentExploit = undefined;
  ctx.options = {};

  return (
    'Metasploit Framework ' + VERSION_METASPLOIT + ' (simulated)\n' +
    'Type "help" for a list of commands.\n' +
    'Type "exit" to quit.\n\n' +
    'msf > '
  );
}

function handleQuickMode(args: string[], game: object): string {
  // Extract the command string from -x
  const xIndex = args.indexOf('-x');
  if (xIndex < 0) {
    return 'Use -x "command" to run commands in quick mode.';
  }

  const commandString = args[xIndex + 1];
  if (!commandString) {
    return 'No command provided for -x option.';
  }

  // Parse and execute the command
  return executeMetasploitCommand(commandString, game);
}

/** Parse a metasploit command string and execute it. */
export function executeMetasploitCommand(command: string, game: object): string {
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

function executeSingleCommand(command: string, ctx: MetasploitContext, game: object): string {
  const parts = command.split(/\s+/).filter(Boolean);
  const cmd = parts[0]?.toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case 'help':
    case '?':
      return 'Metasploit Commands:\n' +
        '  use <exploit>     - Select an exploit module\n' +
        '  search <term>     - Search for exploit modules\n' +
        '  info              - Show info about current exploit\n' +
        '  set <option> <value> - Set an option value\n' +
        '  show options      - Show current options\n' +
        '  exploit           - Run the current exploit\n' +
        '  run               - Alias for exploit\n' +
        '  sessions          - List active sessions\n' +
        '  sessions -i <id>  - Interact with a session\n' +
        '  sessions -K       - Kill all sessions\n' +
        '  payloads          - List available payloads\n' +
        '  exit              - Exit msfconsole\n' +
        '  quit              - Alias for exit\n' +
        '  help              - Show this help message';

    case 'use':
      if (args.length === 0) {
        return 'Usage: use <exploit>\nExample: use exploit/unix/webapp/cve_2099_1234';
      }
      const exploitId = args.join(' ');
      const foundExploit = findExploit(game as any, exploitId);
      if (!foundExploit) {
        // Try to find by partial match
        const allExploits = listExploits(game as any);
        const matches = allExploits.filter((e) => 
          e.id.includes(exploitId) || e.name.toLowerCase().includes(exploitId.toLowerCase())
        );
        if (matches.length === 0) {
          return `Exploit '${exploitId}' not found. Use 'search' to find available exploits.`;
        }
        if (matches.length > 1) {
          return `Multiple exploits match '${exploitId}':\n${matches.map((e) => `  ${e.id}`).join('\n')}`;
        }
        const matchedExploit = foundExploit || matches[0];
        ctx.currentExploit = matchedExploit.id;
        return `Exploit set: ${matchedExploit.id} (${matchedExploit.name})`;
      }
      ctx.currentExploit = foundExploit!.id;
      return `Exploit set: ${foundExploit!.id} (${foundExploit!.name})`;

    case 'search':
      if (args.length === 0) {
        return formatExploitList(listExploits(game as any));
      }
      const searchTerm = args.join(' ').toLowerCase();
      const allExploits = listExploits(game as any);
      const matches = allExploits.filter((e) => 
        e.id.toLowerCase().includes(searchTerm) ||
        e.name.toLowerCase().includes(searchTerm) ||
        e.description.toLowerCase().includes(searchTerm) ||
        e.cve.toLowerCase().includes(searchTerm) ||
        e.target.toLowerCase().includes(searchTerm)
      );
      if (matches.length === 0) {
        return `No exploits found matching '${args.join(' ')}'`;
      }
      return `Matching exploits (${matches.length}):\n\n${matches.map((e) => 
        `  ${e.id}\n` +
        `      Name: ${e.name}\n` +
        `      CVE: ${e.cve}\n` +
        `      Target: ${e.target} ${e.targetVersion}`
      ).join('\n\n')}`;

    case 'info':
      if (!ctx.currentExploit) {
        return 'No exploit selected. Use "use <exploit>" first.';
      }
      const infoExploit = findExploit(game as any, ctx.currentExploit);
      if (!infoExploit) {
        return `Exploit '${ctx.currentExploit}' not found.`;
      }
      return formatExploitInfo(infoExploit);

    case 'set':
      if (args.length < 2) {
        return 'Usage: set <option> <value>\nExample: set RHOSTS 192.0.2.29';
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
          return `Invalid port number: ${value}`;
        }
        ctx.options[option] = num;
      } else if (option === 'PAYLOAD') {
        const payloads = listPayloads();
        if (!payloads.includes(value)) {
          return `Unknown payload: ${value}\nAvailable payloads: ${payloads.join(', ')}`;
        }
        ctx.options.payload = value;
      } else {
        (ctx.options as Record<string, string | number>)[option] = value;
      }
      return `${option} => ${ctx.options[option as keyof ExploitOptions]}`;

    case 'show':
      if (args.length === 0 || args[0].toLowerCase() !== 'options') {
        return 'Usage: show options';
      }
      if (!ctx.currentExploit) {
        return 'No exploit selected. Use "use <exploit>" first.';
      }
      const showExploit = findExploit(game as any, ctx.currentExploit);
      if (!showExploit) {
        return `Exploit '${ctx.currentExploit}' not found.`;
      }
      
      let output = `Options for exploit ${ctx.currentExploit}:\n\n`;
      output += `  Name   Current Setting  Required  Description\n`;
      output += `  ----   ---------------  --------  -----------\n`;
      output += `  RHOSTS  ${ctx.options.RHOSTS || ''}         yes       The target host\n`;
      output += `  RPORT   ${ctx.options.RPORT ?? 'default'}      no        The target port\n`;
      output += `  LHOST   ${ctx.options.LHOST || ''}         no        The local host\n`;
      output += `  LPORT   ${ctx.options.LPORT ?? '4444'}        no        The local port\n`;
      output += `  PAYLOAD ${ctx.options.payload || 'cmd/unix/reverse'} no        The payload\n`;
      return output;

    case 'exploit':
    case 'run':
      if (!ctx.currentExploit) {
        return 'No exploit selected. Use "use <exploit>" first.';
      }
      
      // Check required options
      if (!ctx.options.RHOSTS) {
        return 'RHOSTS is required. Use "set RHOSTS <target>"';
      }
      
      const result = runExploit(game as any, ctx.currentExploit, ctx.options);
      if (result.success) {
        let output = `[+] Exploit succeeded: ${result.message}\n`;
        if (result.session) {
          output += `[+] Session ${result.session.id} opened (${result.session.type}) with ${result.session.target}\n`;
          output += `[*] Use "sessions -i ${result.session.id}" to interact\n`;
        }
        return output;
      } else {
        return `[-] Exploit failed: ${result.message}`;
      }

    case 'sessions':
      if (args.length === 0) {
        const session = getSession(game as any);
        if (!session) {
          return 'No active sessions.';
        }
        return `Active sessions:\n\n` +
          `  Id  Type      Target\n` +
          `  --  ----      ------\n` +
          `  ${session.id}  ${session.type.padEnd(10)} ${session.target}`;
      }
      
      const subCmd = args[0].toLowerCase();
      if (subCmd === '-i' || subCmd === '--interact') {
        if (args.length < 2) {
          return 'Usage: sessions -i <session_id>';
        }
        const sessionId = parseInt(args[1]);
        const session = getSession(game as any);
        if (!session || session.id !== sessionId) {
          return `Session ${sessionId} not found.`;
        }
        return `Interacting with session ${sessionId} (${session.type}) on ${session.target}\n\n` +
          `Type "exit" to return to msfconsole.\n\n` +
          `${session.target} > `;
      } else if (subCmd === '-k' || subCmd === '--kill') {
        const result = closeSession(game as any);
        return result;
      }
      return 'Unknown sessions command.';

    case 'payloads':
      return 'Available payloads:\n' + listPayloads().map((p) => `  ${p}`).join('\n');

    case 'exit':
    case 'quit':
      // Clear context
      ctx.currentExploit = undefined;
      ctx.options = {};
      return 'Exiting msfconsole...';

    default:
      return `Unknown command: '${cmd}'. Type 'help' for a list of commands.`;
  }
}
