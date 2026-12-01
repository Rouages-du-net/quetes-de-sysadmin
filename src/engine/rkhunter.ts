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

/** Run a scan and return findings based on the system state. */
export function runScan(game: Game): RkhunterFinding[] {
  const findings: RkhunterFinding[] = [];

  // Check for suspicious SSH configuration
  const sshConfig = game.read('/etc/ssh/sshd_config');
  if (sshConfig && sshConfig.includes('PermitRootLogin yes')) {
    findings.push({
      id: 'SSH-ROOT-LOGIN',
      type: 'warning',
      test: 'Root login allowed',
      description: 'SSH is configured to allow root login',
      detail: 'Root login should be disabled for security',
    });
  }

  // Check for suspicious processes
  const processes = game.state.processes as Record<string, { command?: string }> | undefined;
  if (processes) {
    for (const [pid, proc] of Object.entries(processes)) {
      const procName = proc.command?.toLowerCase() || '';
      // Check for known malicious process names
      const suspiciousNames = ['backdoor', 'hacker', 'malware', 'exploit', 'shellcode'];
      if (suspiciousNames.some((name) => procName.includes(name))) {
        findings.push({
          id: `PROC-${pid}`,
          type: 'warning',
          test: 'Suspicious process',
          description: `Suspicious process found: ${proc.command}`,
          detail: `PID: ${pid}, Command: ${proc.command}`,
        });
      }
    }
  }

  // Check for suspicious files
  const suspiciousFiles = ['/tmp/.hacker', '/var/tmp/backdoor', '/etc/cron.d/malicious'];
  for (const file of suspiciousFiles) {
    if (game.exists(file)) {
      findings.push({
        id: `FILE-${file.replace(/\//g, '-')}`,
        type: 'warning',
        test: 'Suspicious file',
        description: `Suspicious file found: ${file}`,
        detail: `File exists and may be malicious`,
      });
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
        findings.push({
          id: `USER-${username}`,
          type: 'warning',
          test: 'Suspicious user account',
          description: `Suspicious user account found: ${username}`,
          detail: 'This account may have been created by an attacker',
        });
      }
    }
  }

  // Check for suspicious network connections
  const listening = game.state.listening;
  if (listening) {
    for (const [portStr, service] of Object.entries(listening)) {
      const port = parseInt(portStr);
      // Check for unusual ports
      const suspiciousPorts = [31337, 4444, 6667, 5555, 9999];
      if (suspiciousPorts.includes(port)) {
        findings.push({
          id: `PORT-${port}`,
          type: 'warning',
          test: 'Suspicious listening port',
          description: `Suspicious port open: ${port}`,
          detail: `Service: ${service}`,
        });
      }
    }
  }

  // Check for modified system binaries
  const systemBinaries = ['/bin/ls', '/bin/ps', '/bin/netstat', '/usr/bin/ssh'];
  for (const binary of systemBinaries) {
    if (game.exists(binary)) {
      const content = game.read(binary);
      if (content && (content.includes('malicious') || content.includes('backdoor'))) {
        findings.push({
          id: `BIN-${binary.replace(/\//g, '-')}`,
          type: 'warning',
          test: 'Modified system binary',
          description: `System binary may be tampered: ${binary}`,
          detail: 'Binary contains suspicious content',
        });
      }
    }
  }

  // If no findings, add some OK checks
  if (findings.length === 0) {
    findings.push(
      { id: 'SSH-CONFIG', type: 'ok', test: 'SSH configuration', description: 'SSH configuration appears secure' },
      { id: 'PROCESSES', type: 'ok', test: 'Process list', description: 'No suspicious processes detected' },
      { id: 'FILES', type: 'ok', test: 'File system', description: 'No suspicious files found' },
      { id: 'USERS', type: 'ok', test: 'User accounts', description: 'No suspicious user accounts found' },
      { id: 'NETWORK', type: 'ok', test: 'Network', description: 'No suspicious network activity detected' },
    );
  }

  return findings;
}

/** Format the scan results for display. */
export function formatResults(findings: RkhunterFinding[]): string {
  const lines: string[] = [
    '[ Rootkit Hunter version ' + VERSION_RKHUNTER + ' ]',
    '',
    'Checking system...',
    '',
  ];

  let warningCount = 0;
  let suspiciousCount = 0;
  let okCount = 0;

  for (const f of findings) {
    const prefix = f.type === 'warning' ? '[ WARNING ]' : f.type === 'suspicious' ? '[ SUSPICIOUS ]' : '[ OK ]';
    lines.push(`${prefix} ${f.test}: ${f.description}`);
    if (f.detail) {
      lines.push(`        Detail: ${f.detail}`);
    }
    
    if (f.type === 'warning') warningCount++;
    else if (f.type === 'suspicious') suspiciousCount++;
    else okCount++;
  }

  lines.push('');
  lines.push(`Scan Summary: ${okCount} OK, ${suspiciousCount} Suspicious, ${warningCount} Warnings`);

  return lines.join('\n');
}

/** Get the summary of the last scan. */
export function getSummary(game: Game): { warnings: number; suspicious: number; ok: number } | undefined {
  const state = rkhunterState(game);
  return state?.summary;
}
