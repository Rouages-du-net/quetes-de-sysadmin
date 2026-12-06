// Story "Blue Team" — incident response on a compromised server: the player
// is the analyst of blueshield.internal (192.0.2.32), attacked from
// 198.51.100.5 by an intruder who left the "hacker" account, hidden files in
// /tmp and a backdoor port.
//   - Detection: read /var/log (auth.log, syslog), note the indicators;
//   - Investigation: rkhunter --check (simulated) confirms the compromise;
//   - Containment: ufw on, attacker's address blocked, account and files removed;
//   - Hardening: updates, sshd_config (no root login), final scan, report.
// Everything is simulated; the attack plays out in the logs only.

import { f, player, path, d, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { machineName } from '../machines';
import type { RkhunterFinding } from '../rkhunter';

import { newSystemd } from '../systemd';

const M = '/home/you';
const PASSWORD = 'blueshield-2027';
const ATTACKER = '198.51.100.5';
const NOW = Date.UTC(2027, 0, 15, 10, 0, 0);

const root = { owner: 'root' };
const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });

const AUTH_LOG = [
  `Jan 15 09:58:01 blueshield sshd[1234]: Failed password for root from ${ATTACKER} port 12345 ssh2`,
  `Jan 15 09:58:31 blueshield sshd[1234]: Failed password for admin from ${ATTACKER} port 12346 ssh2`,
  `Jan 15 09:59:01 blueshield sshd[1234]: Failed password for user from ${ATTACKER} port 12347 ssh2`,
  `Jan 15 10:05:00 blueshield sshd[1235]: Accepted password for hacker from ${ATTACKER} port 12348 ssh2`,
  'Jan 15 10:05:01 blueshield su[1236]: Session opened for user hacker by (uid=0)',
].join('\n');
const SYSLOG = [
  'Jan 15 10:06:00 blueshield systemd[1]: Started suspicious.service',
  'Jan 15 10:06:01 blueshield cron[1237]: (hacker) CMD (/tmp/.malicious_script.sh)',
].join('\n');

// The compromise, as rkhunter reports it (hardening's final scan is clean).
const COMPROMISED: RkhunterFinding[] = [
  { id: 'SSH-ROOT-LOGIN', type: 'warning', test: 'SSH root login', description: 'PermitRootLogin yes in /etc/ssh/sshd_config', detail: 'Root login should be disabled' },
  { id: 'PROC-MALICIOUS', type: 'warning', test: 'Suspicious process', description: 'Suspicious process found: /tmp/.malicious_script.sh', detail: 'PID 12345, /bin/bash /tmp/.malicious_script.sh' },
  { id: 'FILE-HIDDEN', type: 'warning', test: 'Hidden file', description: 'Suspicious file found: /tmp/.hacker', detail: 'The file is hidden and may be malicious' },
  { id: 'USER-HACKER', type: 'warning', test: 'Suspicious account', description: 'Suspicious user account: hacker', detail: 'The account was created during the attack' },
  { id: 'PORT-BACKDOOR', type: 'warning', test: 'Listening port', description: 'Suspicious listening port: 31337', detail: 'A known backdoor port' },
];
const CLEAN: RkhunterFinding[] = [
  { id: 'SSH-ROOT-LOGIN', type: 'ok', test: 'SSH root login', description: 'PermitRootLogin no in /etc/ssh/sshd_config' },
  { id: 'FILE-HIDDEN', type: 'ok', test: 'Hidden file', description: 'No hidden file in /tmp' },
  { id: 'USER-HACKER', type: 'ok', test: 'Suspicious account', description: 'No suspicious user account' },
  { id: 'PORT-BACKDOOR', type: 'ok', test: 'Listening port', description: 'No suspicious listening port' },
];

const scanned = (j: Game) => !!(j.state.rkhunter as { scanned?: boolean } | undefined)?.scanned;
// The ufw state the command works on (see commands/firewall): just what the
// chapters read here (the firewall module stays out, its import would drag
// another story's texts into the catalogue).
const newUfw = () => ({ enabled: false, incoming: 'deny' as const, outgoing: 'allow' as const, rules: [] as never[] });
const firewall = (j: Game) => j.state.ufw as { enabled: boolean } | undefined;
const hackerGone = (j: Game) => !j.accounts.users['hacker'] && !j.exists('/tmp/.hacker') && !j.exists('/tmp/.malicious_script.sh');

const read = (j: Game, key: string) => j.read(path(j.t, `${M}/${key}`)) ?? '';
// A notes file counts as written once it differs from the template it starts with.
const written = (j: Game, key: string) => j.state[`initial-${key}`] !== undefined && read(j, key) !== j.state[`initial-${key}`];

// The compromised server: /etc (accounts with the intruder's), /var/log, /tmp.
const blueshieldWorld = (t: Parameters<Chapter['createWorld']>[0], home: Record<string, ReturnType<typeof f>>, o: { tmp?: Record<string, ReturnType<typeof f>>; hacker?: boolean; sshd?: string } = {}) =>
  d({
    etc: d(
      {
        hostname: file(machineName(t, 'blueshield')),
        sudoers: file('# See sudoers(5)\nroot ALL=(ALL:ALL) ALL\nyou ALL=(ALL:ALL) ALL', 'root', 'r--r-----'),
        ssh: d({ sshd_config: file('PermitRootLogin yes\nPasswordAuthentication yes', 'root', 'rw-r--r--') }, undefined, root),
      },
      undefined,
      root,
    ),
    home: d({ [player(t)]: d(home), ...(o.hacker ? { hacker: d({}, undefined, { owner: 'hacker', mode: 'rwx------' }) } : {}) }),
    tmp: d(o.tmp ?? {}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
    var: d({ log: d({ 'auth.log': file(AUTH_LOG), syslog: file(SYSLOG) }, undefined, root) }, undefined, root),
  });

const accounts = (hacker: boolean) => () => ({
  users: {
    root: { uid: 0, group: 'root', home: '/root' },
    you: { uid: 1000, group: 'you' },
    ...(hacker ? { hacker: { uid: 1001, group: 'hacker', home: '/home/hacker' } } : {}),
  },
  groups: { root: { gid: 0, members: [] }, sudo: { gid: 27, members: ['you'] }, you: { gid: 1000, members: [] }, ...(hacker ? { hacker: { gid: 1001, members: ['hacker'] } } : {}) },
});

const aptState = () => ({
  lists: true,
  installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
  updates: {},
});

const ran = (j: Game, ...names: string[]) => j.last.commands.some((c) => names.includes(c[0]) || (c[0] === 'sudo' && names.includes(c[1])));

// Chapter 1: Detection — the logs tell the story; the log names the indicators.
export const detection: Chapter = {
  id: 'blue-team-detection',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['check-logs', 'identify-threats', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(true),
  state: () => ({
    systemd: newSystemd('blueshield', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    listening: [
      { proto: 'tcp', address: '0.0.0.0', port: 22, process: 'sshd', pid: 612 },
      { proto: 'tcp', address: '0.0.0.0', port: 80, process: 'nginx', pid: 701 },
      { proto: 'tcp', address: '0.0.0.0', port: 31337, process: '.malicious', pid: 12345 },
    ],
    ufw: newUfw(),
  }),
  initialise: (j) => {
    j.state['initial-incident-log.md'] = read(j, 'incident-log.md');
    j.state['read-incident-log.md'] = read(j, 'incident-log.md');
  },
  createWorld: (t) =>
    blueshieldWorld(t, {
      'welcome.txt': f('blue-team-detection-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: (j) => {
    const text = read(j, 'incident-log.md');
    if (text !== j.state['read-incident-log.md']) j.state['read-incident-log.md'] = text;
  },
  events: [
    {
      id: 'check-logs',
      condition: (j) => j.last.commands.some((c) => c.some((a) => a.includes('auth.log') || a.includes('syslog'))),
      message: (j) => j.t('blue-team-detection-event-check-logs'),
    },
    {
      id: 'identify-threats',
      condition: (j) => read(j, 'incident-log.md').includes(ATTACKER),
      message: (j) => j.t('blue-team-detection-event-identify-threats'),
    },
    {
      id: 'document',
      condition: (j) => written(j, 'incident-log.md') && read(j, 'incident-log.md').includes('hacker'),
      message: (j) => j.t('blue-team-detection-event-document'),
    },
    {
      id: 'end',
      condition: (j) => written(j, 'incident-log.md') && read(j, 'incident-log.md').includes(ATTACKER) && read(j, 'incident-log.md').includes('hacker'),
      message: (j) => j.t('blue-team-detection-debrief'),
    },
  ],
};

// Chapter 2: Investigation — rkhunter confirms, the log goes into scan-results.md.
export const investigation: Chapter = {
  id: 'blue-team-investigation',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['run-scan', 'analyze-results', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(true),
  state: () => ({
    systemd: newSystemd('blueshield', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    rkhunter: { findings: COMPROMISED, scanned: false },
    listening: [
      { proto: 'tcp', address: '0.0.0.0', port: 22, process: 'sshd', pid: 612 },
      { proto: 'tcp', address: '0.0.0.0', port: 31337, process: '.malicious', pid: 12345 },
    ],
  }),
  initialise: (j) => {
    j.state['initial-scan-results.md'] = read(j, 'scan-results.md');
    j.state['read-scan-results.md'] = read(j, 'scan-results.md');
  },
  createWorld: (t) =>
    blueshieldWorld(
      t,
      {
        'welcome.txt': f('blue-team-investigation-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
        'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: player(t) }),
      },
      {
        hacker: true,
        tmp: {
          '.hacker': f('blue-team-hacker-file', { lines: true, owner: 'hacker' }),
          '.malicious_script.sh': f('blue-team-malicious-script', { lines: true, owner: 'hacker' }),
        },
      },
    ),
  afterCommand: (j) => {
    const text = read(j, 'scan-results.md');
    if (text !== j.state['read-scan-results.md']) j.state['read-scan-results.md'] = text;
  },
  events: [
    { id: 'run-scan', condition: scanned, message: (j) => j.t('blue-team-investigation-event-run-scan') },
    {
      id: 'analyze-results',
      condition: (j) => scanned(j) && (ran(j, 'ls') || ran(j, 'grep')),
      message: (j) => j.t('blue-team-investigation-event-analyze-results'),
    },
    {
      id: 'document',
      condition: (j) => written(j, 'scan-results.md') && /31337|hacker/.test(read(j, 'scan-results.md')),
      message: (j) => j.t('blue-team-investigation-event-document'),
    },
    {
      id: 'end',
      condition: (j) => scanned(j) && written(j, 'scan-results.md'),
      message: (j) => j.t('blue-team-investigation-debrief'),
    },
  ],
};

// Chapter 3: Containment — firewall on, attacker's address blocked, threat removed.
export const containment: Chapter = {
  id: 'blue-team-containment',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ufw', 'userdel', 'rm', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['isolate', 'remove-threats', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(true),
  state: () => ({
    systemd: newSystemd('blueshield', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    ufw: newUfw(),
    rkhunter: { findings: COMPROMISED, scanned: false },
    listening: [
      { proto: 'tcp', address: '0.0.0.0', port: 22, process: 'sshd', pid: 612 },
      { proto: 'tcp', address: '0.0.0.0', port: 31337, process: '.malicious', pid: 12345 },
    ],
  }),
  initialise: (j) => {
    j.state['initial-containment-steps.md'] = read(j, 'containment-steps.md');
    j.state['read-containment-steps.md'] = read(j, 'containment-steps.md');
  },
  createWorld: (t) =>
    blueshieldWorld(
      t,
      {
        'welcome.txt': f('blue-team-containment-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
        'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: player(t) }),
        'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: player(t) }),
      },
      {
        hacker: true,
        tmp: {
          '.hacker': f('blue-team-hacker-file', { lines: true, owner: 'hacker' }),
          '.malicious_script.sh': f('blue-team-malicious-script', { lines: true, owner: 'hacker' }),
        },
      },
    ),
  afterCommand: (j) => {
    const text = read(j, 'containment-steps.md');
    if (text !== j.state['read-containment-steps.md']) j.state['read-containment-steps.md'] = text;
  },
  events: [
    { id: 'isolate', condition: (j) => !!firewall(j)?.enabled, message: (j) => j.t('blue-team-containment-event-isolate') },
    { id: 'remove-threats', condition: hackerGone, message: (j) => j.t('blue-team-containment-event-remove-threats') },
    {
      // The notes name what was done — and something was actually done:
      // the firewall is on, or the intruder's traces are gone.
      id: 'document',
      condition: (j) => written(j, 'containment-steps.md') && /ufw|deny|userdel/.test(read(j, 'containment-steps.md')) && (!!firewall(j)?.enabled || hackerGone(j)),
      message: (j) => j.t('blue-team-containment-event-document'),
    },
    {
      id: 'end',
      condition: (j) => !!firewall(j)?.enabled && hackerGone(j),
      message: (j) => j.t('blue-team-containment-debrief'),
    },
  ],
};

// Chapter 4: Hardening — updates, sshd_config, a clean scan, the report.
export const hardening: Chapter = {
  id: 'blue-team-hardening',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'apt', 'ufw', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['update', 'configure', 'verify', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(false),
  state: () => ({
    systemd: newSystemd('blueshield', NOW - 86_400_000, NOW, {}),
    apt: { lists: true, installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])), updates: { openssl: '3.0.0-1' } },
    ufw: newUfw(),
    rkhunter: { findings: CLEAN, scanned: false },
    listening: [{ proto: 'tcp', address: '0.0.0.0', port: 22, process: 'sshd', pid: 612 }],
  }),
  initialise: (j) => {
    j.state['initial-hardening-report.md'] = read(j, 'hardening-report.md');
    j.state['read-hardening-report.md'] = read(j, 'hardening-report.md');
  },
  createWorld: (t) =>
    blueshieldWorld(t, {
      'welcome.txt': f('blue-team-hardening-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
      'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: player(t) }),
      'hardening-report.md': f('blue-team-hardening-report-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: (j) => {
    const text = read(j, 'hardening-report.md');
    if (text !== j.state['read-hardening-report.md']) j.state['read-hardening-report.md'] = text;
  },
  events: [
    { id: 'update', condition: (j) => ran(j, 'apt') && j.last.commands.some((c) => c.includes('upgrade')), message: (j) => j.t('blue-team-hardening-event-update') },
    {
      id: 'configure',
      condition: (j) => (j.read('/etc/ssh/sshd_config') ?? '').includes('PermitRootLogin no'),
      message: (j) => j.t('blue-team-hardening-event-configure'),
    },
    { id: 'verify', condition: scanned, message: (j) => j.t('blue-team-hardening-event-verify') },
    {
      // The report names what was done — and sshd_config actually says it.
      id: 'document',
      condition: (j) => written(j, 'hardening-report.md') && /PermitRootLogin|ufw|apt/.test(read(j, 'hardening-report.md')) && (j.read('/etc/ssh/sshd_config') ?? '').includes('PermitRootLogin no'),
      message: (j) => j.t('blue-team-hardening-event-document'),
    },
    {
      id: 'end',
      condition: (j) => (j.read('/etc/ssh/sshd_config') ?? '').includes('PermitRootLogin no') && written(j, 'hardening-report.md'),
      message: (j) => j.t('blue-team-hardening-debrief'),
    },
  ],
};

export const blueTeam = [detection, investigation, containment, hardening];
