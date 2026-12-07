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
//   - Exploits are defined per chapter (the chapter's metasploit state)
//   - No real network connections
//   - No payload generation (only simulated)
//   - Results are predetermined by the chapter

import type { Game } from './shell';
import { nowOf } from './time';
import type { Translate } from '../texts';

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
  // Whether the exploit may be pointed at this RHOSTS at all (the authorized
  // target). A shot elsewhere is a recorded failure, not a success.
  rhostsOk?: (game: Game, rhosts: string) => boolean;
  // What happens when the exploit succeeds (state changes)
  onSuccess: (game: Game) => string;
  // Whether success opens a session. Absent: yes. An exploit whose module
  // wrecks the service instead of getting a shell (a too-old exploit
  // crashing the target) sets it to false.
  opensSession?: boolean;
}

export interface MetasploitState {
  // Available exploits in this chapter
  exploits: Exploit[];
  // Exploit attempts history (failures included)
  attempts?: ExploitAttempt[];
  // Counter used to hand out deterministic session ids
  sessionSeq?: number;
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

/** The simulated clock, as an ISO timestamp. */
const timestampOf = (game: Game): string => new Date(nowOf(game)).toISOString();

/** Record an attempt (success or failure) in the state. */
const record = (game: Game, attempt: ExploitAttempt): void => {
  if (!game.state.metasploit) {
    game.state.metasploit = { exploits: [] };
  }
  game.state.metasploit.attempts = [...(game.state.metasploit.attempts || []), attempt];
};

/** Run an exploit with the given options. */
export function runExploit(
  game: Game,
  exploitId: string,
  options: ExploitOptions = {},
): { success: boolean; message: string; session?: { id: number; type: string; target: string } } {
  const exploit = findExploit(game, exploitId);

  if (!exploit) {
    const message = game.t('msfconsole-exploit-not-found', { exploit: exploitId });
    record(game, { exploitId, success: false, timestamp: timestampOf(game), message });
    return { success: false, message };
  }

  // Check whether the target is in a state this exploit can succeed against
  if (!exploit.canExploit(game)) {
    const message = game.t('msfconsole-exploit-cannot', { exploit: exploit.name });
    record(game, { exploitId: exploit.id, success: false, timestamp: timestampOf(game), message });
    return { success: false, message };
  }

  // Check required options
  if (!options.RHOSTS) {
    const message = game.t('msfconsole-rhosts-required');
    record(game, { exploitId: exploit.id, success: false, timestamp: timestampOf(game), message });
    return { success: false, message };
  }

  // Point the exploit only where the recon saw something: once a scan is in
  // the state, a RHOSTS no scan ever answered to is a blind shot, recorded
  // as a failure like the other false leads.
  const scans = (game.state.scans ?? []) as { addresses: string[]; openSet: Record<string, number[]> }[];
  const seen = (rhosts: string) =>
    scans.some((s) => s.addresses.includes(rhosts) || Object.keys(s.openSet).includes(rhosts));
  if (scans.length > 0 && !seen(options.RHOSTS)) {
    const message = game.t('msfconsole-rhosts-unseen', { rhosts: options.RHOSTS });
    record(game, { exploitId: exploit.id, success: false, timestamp: timestampOf(game), message });
    return { success: false, message };
  }

  // And only where the exploit's own target check allows: the authorized
  // target, nothing else.
  if (exploit.rhostsOk && !exploit.rhostsOk(game, options.RHOSTS)) {
    const message = game.t('msfconsole-rhosts-mismatch', { exploit: exploit.name, rhosts: options.RHOSTS });
    record(game, { exploitId: exploit.id, success: false, timestamp: timestampOf(game), message });
    return { success: false, message };
  }

  // Simulate the exploit
  const successMessage = exploit.onSuccess(game);

  // Record the attempt
  record(game, {
    exploitId: exploit.id,
    success: true,
    timestamp: timestampOf(game),
    message: successMessage,
  });

  // Establish a session (ids come from a counter kept in the state) —
  // unless the exploit's success is not a shell (a service it crashed).
  const state = game.state.metasploit!;
  if (exploit.opensSession === false) {
    return { success: true, message: successMessage };
  }
  const sessionSeq = (state.sessionSeq ?? 0) + 1;
  state.sessionSeq = sessionSeq;
  const session = {
    id: sessionSeq,
    type: 'shell' as const,
    target: options.RHOSTS,
    establishedAt: timestampOf(game),
  };
  state.session = session;

  return { success: true, message: successMessage, session };
}

/** Format exploit list for display. */
export function formatExploitList(exploits: Exploit[], t: Translate): string {
  if (exploits.length === 0) return t('msfconsole-no-exploits');

  const lines: string[] = [t('msfconsole-exploits-list'), ''];
  for (const e of exploits) {
    lines.push(`  ${e.id}`);
    lines.push(`      ${t('msfconsole-field-name')}: ${e.name}`);
    lines.push(`      ${t('msfconsole-field-cve')}: ${e.cve}`);
    lines.push(`      ${t('msfconsole-field-target')}: ${e.target} ${e.targetVersion}`);
    lines.push(`      ${t('msfconsole-field-type')}: ${e.type}, ${t('msfconsole-field-platform')}: ${e.platform}`);
    lines.push(`      ${t('msfconsole-field-description')}: ${e.description}`);
    lines.push('');
  }
  return lines.join('\n');
}

/** Format exploit info for display. */
export function formatExploitInfo(exploit: Exploit, t: Translate): string {
  return `${t('msfconsole-field-exploit')}: ${exploit.id}
${t('msfconsole-field-name')}: ${exploit.name}
${t('msfconsole-field-cve')}: ${exploit.cve}
${t('msfconsole-field-target')}: ${exploit.target} ${exploit.targetVersion}
${t('msfconsole-field-type')}: ${exploit.type}
${t('msfconsole-field-platform')}: ${exploit.platform}

${t('msfconsole-field-description')}:
  ${exploit.description}

${t('msfconsole-options')}:
  RHOSTS (${t('msfconsole-required')}): ${t('msfconsole-option-rhosts')}
  RPORT: ${t('msfconsole-option-rport')}
  LHOST: ${t('msfconsole-option-lhost')}
  LPORT: ${t('msfconsole-option-lport')}`;
}

/** Get the current session info. */
export function getSession(game: Game): MetasploitState['session'] | undefined {
  const state = metasploitState(game);
  return state?.session;
}

/** Close the current session. */
export function closeSession(game: Game, t: Translate): string {
  const state = metasploitState(game);
  if (!state?.session) {
    return t('msfconsole-no-session');
  }

  const session = state.session;
  state.session = undefined;
  return t('msfconsole-session-closed', { id: session.id, type: session.type, target: session.target });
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
