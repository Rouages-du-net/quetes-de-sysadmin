// Metasploit-lite simulated: a simplified exploitation framework that models
// the concept of exploiting vulnerabilities in a SAFE, simulated environment.
//
// This is NOT a real Metasploit framework. It:
//   - Only works with fictitious CVEs (CVE-2099-NNNN)
//   - Does not execute real code
//   - Only modifies the simulated game state
//   - Always operates within an authorized, simulated penetration test
//
// Differences from the real Metasploit:
//   - Only a few simulated exploits available
//   - Exploits are defined per chapter (Chapter.etat.metasploit)
//   - No real network connections
//   - No payload generation (only simulated)
//   - Results are predetermined by the chapter

import type { Game } from './shell';

export const VERSION_METASPLOIT = '6.3.0';

export interface Exploit {
  id: string; // e.g., "exploit/unix/webapp/cve_2099_1234"
  name: string;
  description: string;
  cve: string; // Fictitious CVE (CVE-2099-NNNN)
  target: string; // Target service
  targetVersion: string; // Vulnerable version
  type: 'remote' | 'local';
  platform: 'unix' | 'windows' | 'linux';
  // Whether this exploit can succeed in the current game state
  canExploit: (game: Game) => boolean;
  // What happens when the exploit succeeds (state changes)
  onSuccess: (game: Game) => string;
}

export interface MetasploitState {
  // Available exploits in this chapter
  exploits: Exploit[];
  // Exploit attempts history
  attempts?: ExploitAttempt[];
  // Whether a session has been established
  session?: {
    id: number;
    type: 'shell' | 'meterpreter';
    target: string;
    establishedAt: string;
  };
}

export interface ExploitAttempt {
  exploitId: string;
  success: boolean;
  timestamp: string;
  message: string;
}

export interface ExploitOptions {
  RHOSTS?: string;
  RPORT?: number;
  LHOST?: string;
  LPORT?: number;
  payload?: string;
  target?: string;
}

/** The metasploit state for this game, or undefined if not set. */
export function metasploitState(game: Game): MetasploitState | undefined {
  return game.state.metasploit;
}

/** Find an exploit by ID or name. */
export function findExploit(game: Game, identifier: string): Exploit | undefined {
  const state = metasploitState(game);
  if (!state) return undefined;
  
  const idMatch = state.exploits.find((e) => e.id === identifier || e.id.endsWith('/' + identifier));
  if (idMatch) return idMatch;
  
  const nameMatch = state.exploits.find((e) => 
    e.name.toLowerCase() === identifier.toLowerCase() ||
    e.name.toLowerCase().includes(identifier.toLowerCase())
  );
  return nameMatch;
}

/** List all available exploits. */
export function listExploits(game: Game): Exploit[] {
  const state = metasploitState(game);
  return state?.exploits || [];
}

/** Run an exploit with the given options. */
export function runExploit(
  game: Game,
  exploitId: string,
  options: ExploitOptions = {},
): { success: boolean; message: string; session?: { id: number; type: string; target: string } } {
  const exploit = findExploit(game, exploitId);
  
  if (!exploit) {
    return { success: false, message: `Exploit '${exploitId}' not found. Use 'search' to list available exploits.` };
  }

  // Check if this exploit can succeed
  if (!exploit.canExploit(game)) {
    return { success: false, message: `Exploit '${exploit.name}' cannot be executed against the current target state.` };
  }

  // Check required options
  if (!options.RHOSTS) {
    return { success: false, message: `Required option RHOSTS not specified.` };
  }

  // Simulate the exploit
  const successMessage = exploit.onSuccess(game);
  
  // Record the attempt
  const attempt: ExploitAttempt = {
    exploitId: exploit.id,
    success: true,
    timestamp: new Date().toISOString(),
    message: successMessage,
  };

  if (!game.state.metasploit) {
    game.state.metasploit = { exploits: [] };
  }
  game.state.metasploit.attempts = [...(game.state.metasploit.attempts || []), attempt];

  // Establish a session
  const sessionId = Math.floor(Math.random() * 10000);
  const session = {
    id: sessionId,
    type: 'shell',
    target: options.RHOSTS,
    establishedAt: new Date().toISOString(),
  };
  game.state.metasploit.session = session;

  return { success: true, message: successMessage, session };
}

/** Format exploit list for display. */
export function formatExploitList(exploits: Exploit[]): string {
  if (exploits.length === 0) return 'No exploits available.';

  const lines: string[] = ['Available exploits:', ''];
  for (const e of exploits) {
    lines.push(`  ${e.id}`);
    lines.push(`      Name: ${e.name}`);
    lines.push(`      CVE: ${e.cve}`);
    lines.push(`      Target: ${e.target} ${e.targetVersion}`);
    lines.push(`      Type: ${e.type}, Platform: ${e.platform}`);
    lines.push(`      Description: ${e.description}`);
    lines.push('');
  }
  return lines.join('\n');
}

/** Format exploit info for display. */
export function formatExploitInfo(exploit: Exploit): string {
  return `Exploit: ${exploit.id}
Name: ${exploit.name}
CVE: ${exploit.cve}
Target: ${exploit.target} ${exploit.targetVersion}
Type: ${exploit.type}
Platform: ${exploit.platform}

Description:
  ${exploit.description}

Options:
  RHOSTS (required): The target host
  RPORT: The target port (default: varies by exploit)
  LHOST: The local host for reverse shell
  LPORT: The local port for reverse shell`;
}

/** Get the current session info. */
export function getSession(game: Game): MetasploitState['session'] | undefined {
  const state = metasploitState(game);
  return state?.session;
}

/** Close the current session. */
export function closeSession(game: Game): string {
  const state = metasploitState(game);
  if (!state?.session) {
    return 'No active session.';
  }
  
  const session = state.session;
  state.session = undefined;
  return `Session ${session.id} (${session.type}) with ${session.target} closed.`;
}

/** List available payloads. */
export function listPayloads(): string[] {
  return [
    'cmd/unix/interact',
    'cmd/unix/reverse',
    'cmd/unix/reverse_nonx',
    'generic/shell_reverse_tcp',
    'linux/x86/meterpreter/reverse_tcp',
    'linux/x86/shell/reverse_tcp',
  ];
}
