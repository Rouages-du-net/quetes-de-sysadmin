// rkhunter simulated (https://rkhunter.sourceforge.io/): a read-only
// tool that checks for signs of rootkits and malicious activity on a system.
// It does not modify anything: it only reads the system state and reports
// findings.
//
// Differences from the real rkhunter:
//   - Only checks a simulated set of indicators (no real file system scans)
//   - Results are determined by the chapter's state
//   - Simplified output format
//   - No --update, --propupd, or --checksk options

import type { Game } from './shell';
import type { Translate } from '../texts';

export const VERSION_RKHUNTER = '1.4.0';

export interface RkhunterFinding {
  id: string;
  type: 'warning' | 'suspicious' | 'ok';
  test: string;
  description: string;
  detail?: string;
}

export interface RkhunterState {
  // Findings from the scan
  findings: RkhunterFinding[];
  // Whether a scan has been run
  scanned?: boolean;
  // Scan results summary
  summary?: {
    warnings: number;
    suspicious: number;
    ok: number;
  };
}

/** The rkhunter state for this game, or undefined if not set. */
export function rkhunterState(game: Game): RkhunterState | undefined {
  return game.state.rkhunter;
}

// A scan's finding stores the text keys of the tool's texts ('rkhunter-finding-…')
// and the variables they take; the display translates them. A finding that a
// chapter seeded with plain text (no such key) still shows that text.
const finding = (id: string, type: RkhunterFinding['type'], key: string, vars: Record<string, string | number> = {}): RkhunterFinding =>
  ({
    id,
    type,
    test: key,
    description: `${key}-description`,
    ...(Object.keys(vars).length ? { detail: `${key}-detail`, ...vars } : {}),
  }) as RkhunterFinding;

/** Run a scan and return findings based on the system state. */
export function runScan(game: Game): RkhunterFinding[] {
  const findings: RkhunterFinding[] = [];

  // Check for suspicious SSH configuration
  const sshConfig = game.read('/etc/ssh/sshd_config');
  if (sshConfig && sshConfig.includes('PermitRootLogin yes')) {
    findings.push(finding('SSH-ROOT-LOGIN', 'warning', 'rkhunter-finding-root-login'));
  }

  // Check for suspicious processes
  const processes = game.state.processes as Record<string, { command?: string }> | undefined;
  if (processes) {
    for (const [pid, proc] of Object.entries(processes)) {
      const procName = proc.command?.toLowerCase() || '';
      // Check for known malicious process names
      const suspiciousNames = ['backdoor', 'hacker', 'malware', 'exploit', 'shellcode'];
      if (suspiciousNames.some((name) => procName.includes(name))) {
        findings.push(finding(`PROC-${pid}`, 'warning', 'rkhunter-finding-process', { pid: String(pid), command: proc.command ?? '' }));
      }
    }
  }

  // Check for suspicious files
  const suspiciousFiles = ['/tmp/.hacker', '/tmp/.portal-updates', '/var/tmp/backdoor', '/etc/cron.d/malicious'];
  for (const file of suspiciousFiles) {
    if (game.exists(file)) {
      findings.push(finding(`FILE-${file.replace(/\//g, '-')}`, 'warning', 'rkhunter-finding-file', { file }));
    }
  }

  // Check for unauthorized users
  const passwd = game.read('/etc/passwd');
  if (passwd) {
    const suspiciousUsers = ['hacker', 'attacker', 'intruder', 'backdoor'];
    for (const line of passwd.split('\n')) {
      if (line.trim() === '') continue;
      const username = line.split(':')[0];
      if (suspiciousUsers.includes(username)) {
        findings.push(finding(`USER-${username}`, 'warning', 'rkhunter-finding-user', { user: username }));
      }
    }
  }

  // Check for suspicious network connections. The listening state is either
  // the sockets table (one entry per port, as ss reports it) or an older
  // port → service record; both are read here.
  const listening = game.state.listening as
    | { port: number; process?: string }[]
    | Record<string, string>
    | undefined;
  const sockets: { port: number; service: string }[] = Array.isArray(listening)
    ? listening.map((l) => ({ port: l.port, service: l.process ?? '' }))
    : Object.entries(listening ?? {}).map(([portStr, service]) => ({ port: parseInt(portStr), service: String(service) }));
  for (const { port, service } of sockets) {
    // Check for unusual ports
    const suspiciousPorts = [31337, 4444, 6667, 5555, 9999];
    if (suspiciousPorts.includes(port)) {
      // The numbers go as strings: Fluent would group the digits (31,337).
      findings.push(finding(`PORT-${port}`, 'warning', 'rkhunter-finding-port', { port: String(port), service }));
    }
  }

  // Check for modified system binaries
  const systemBinaries = ['/bin/ls', '/bin/ps', '/bin/netstat', '/usr/bin/ssh'];
  for (const binary of systemBinaries) {
    if (game.exists(binary)) {
      const content = game.read(binary);
      if (content && (content.includes('malicious') || content.includes('backdoor'))) {
        findings.push(finding(`BIN-${binary.replace(/\//g, '-')}`, 'warning', 'rkhunter-finding-binary', { binary }));
      }
    }
  }

  // If no findings, add some OK checks
  if (findings.length === 0) {
    findings.push(
      finding('SSH-CONFIG', 'ok', 'rkhunter-finding-ok-ssh'),
      finding('PROCESSES', 'ok', 'rkhunter-finding-ok-processes'),
      finding('FILES', 'ok', 'rkhunter-finding-ok-files'),
      finding('USERS', 'ok', 'rkhunter-finding-ok-users'),
      finding('NETWORK', 'ok', 'rkhunter-finding-ok-network'),
    );
  }

  return findings;
}

/** A finding's field, translated when it is a key of the tool's texts. */
const field = (f: RkhunterFinding, t: Translate, name: 'test' | 'description' | 'detail'): string => {
  const value = f[name];
  if (!value) return '';
  return t.exists(value) ? t(value, f as unknown as Record<string, never>) : value;
};

/** Format the scan results for display. */
export function formatResults(findings: RkhunterFinding[], t: Translate): string {
  const lines: string[] = [
    t('rkhunter-header', { version: VERSION_RKHUNTER }),
    '',
    t('rkhunter-checking'),
    '',
  ];

  let warningCount = 0;
  let suspiciousCount = 0;
  let okCount = 0;

  for (const f of findings) {
    const prefix = t(f.type === 'warning' ? 'rkhunter-prefix-warning' : f.type === 'suspicious' ? 'rkhunter-prefix-suspicious' : 'rkhunter-prefix-ok');
    lines.push(`${prefix} ${field(f, t, 'test')}: ${field(f, t, 'description')}`);
    const detail = field(f, t, 'detail');
    if (detail) {
      lines.push(`        ${t('rkhunter-detail')}: ${detail}`);
    }

    if (f.type === 'warning') warningCount++;
    else if (f.type === 'suspicious') suspiciousCount++;
    else okCount++;
  }

  lines.push('');
  lines.push(t('rkhunter-summary', { ok: okCount, suspicious: suspiciousCount, warnings: warningCount }));

  return lines.join('\n');
}

/** Get the summary of the last scan. */
export function getSummary(game: Game): { warnings: number; suspicious: number; ok: number } | undefined {
  const state = rkhunterState(game);
  return state?.summary;
}
