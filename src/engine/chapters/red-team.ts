// Story "Red Team" — an authorized penetration test, simulated end to end:
// the player sits at their own desk (redline) with a letter of engagement,
// and probes a target declared in the scope (redfort.internal, 192.0.2.29).
//   - Reconnaissance: read the letter, scan with nmap, keep a record (-oN);
//   - Vulnerability research: searchsploit against a fictitious database
//     (CVE-2099-NNNN), findings written down;
//   - Exploitation: msfconsole (simulated) runs one exploit and opens a session;
//   - Post-exploitation: reread the evidence, write the report.
// Every CVE is fictitious; nothing leaves the simulated network.
// Tools: searchsploit.ts, metasploit.ts and their commands; nmap (scan.ts).

import { f, player, path, d, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { machineName } from '../machines';
import { searchsploitState, foundVulnerabilities, type Vulnerability } from '../searchsploit';
import { metasploitState, type Exploit } from '../metasploit';
import { newSystemd } from '../systemd';

const M = '/home/you';
const PASSWORD = 'scope-2027';
const TARGET_IP = '192.0.2.29';
const TARGET_NAME = 'redfort.internal';
const NOW = Date.UTC(2027, 0, 15, 9, 0, 0);

const root = { owner: 'root' };
const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });

// Fictitious CVE database for the story
const RED_TEAM_VULNS: Vulnerability[] = [
  {
    id: 'CVE-2099-5001',
    title: 'Apache HTTP Server Remote Code Execution',
    titleKey: 'red-team-cve-5001-title',
    service: 'apache',
    version: '2.4.53',
    type: 'remote',
    path: 'exploits/unix/remote/50001.rb',
    description: 'A vulnerability in Apache HTTP Server allows remote attackers to execute arbitrary code via crafted HTTP requests',
    descriptionKey: 'red-team-cve-5001-description',
    reference: 'EDB-ID:50001',
  },
  {
    id: 'CVE-2099-5002',
    title: 'OpenSSH User Enumeration',
    titleKey: 'red-team-cve-5002-title',
    service: 'openssh',
    version: '8.9',
    type: 'remote',
    path: 'exploits/linux/remote/50002.c',
    description: 'OpenSSH allows remote attackers to enumerate valid usernames via timing attacks',
    descriptionKey: 'red-team-cve-5002-description',
    reference: 'EDB-ID:50002',
  },
  {
    id: 'CVE-2099-5003',
    title: 'Custom Web Application SQL Injection',
    titleKey: 'red-team-cve-5003-title',
    service: 'custom-web-app',
    version: '1.0',
    type: 'web',
    path: 'exploits/linux/webapps/50003.py',
    description: 'The custom web application is vulnerable to SQL injection via the login parameter',
    descriptionKey: 'red-team-cve-5003-description',
    reference: 'EDB-ID:50003',
  },
  {
    id: 'CVE-2099-5004',
    title: 'Samba Remote Code Execution',
    titleKey: 'red-team-cve-5004-title',
    service: 'samba',
    version: '4.15.0',
    type: 'remote',
    path: 'exploits/linux/remote/50004.rb',
    description: 'A vulnerability in Samba allows remote code execution via specially crafted packets',
    descriptionKey: 'red-team-cve-5004-description',
    reference: 'EDB-ID:50004',
  },
];

// Fictitious exploits for the story
const RED_TEAM_EXPLOITS: Exploit[] = [
  {
    id: 'exploit/unix/webapp/cve_2099_5003',
    name: 'Custom Web Application SQL Injection',
    description: 'Exploits SQL injection vulnerability in custom web application to gain remote code execution',
    cve: 'CVE-2099-5003',
    target: 'custom-web-app',
    targetVersion: '1.0',
    type: 'remote',
    platform: 'unix',
    // The paper's scope is one target: a shot anywhere else fails, and the
    // failed attempt is recorded (an exploit is not a free pass).
    rhostsOk: (_game, rhosts) => [TARGET_IP, TARGET_NAME, 'redfort'].includes(rhosts),
    // The exploit only fires on a CVE a real search returned: the groundwork
    // (the research) is what opens the door, not running the tool.
    canExploit: (game: Game) => foundVulnerabilities(game).includes('CVE-2099-5003'),
    onSuccess: (game: Game) => game.t('red-team-exploit-success-5003'),
  },
  {
    id: 'exploit/multi/http/apache_mod_cgi_bash_env_exec',
    name: 'Apache mod_cgi Bash Environment Variable Code Injection',
    description: 'Exploits Shellshock vulnerability in Apache mod_cgi',
    cve: 'CVE-2099-5001',
    target: 'apache',
    targetVersion: '2.4.53',
    type: 'remote',
    platform: 'unix',
    rhostsOk: (_game, rhosts) => [TARGET_IP, TARGET_NAME, 'redfort'].includes(rhosts),
    canExploit: (game: Game) => foundVulnerabilities(game).includes('CVE-2099-5001'),
    onSuccess: (game: Game) => game.t('red-team-exploit-success-5001'),
  },
];

// The scan state: the target, as seen from the desk, and the authorized scope.
const redScan = () => ({
  hosts: [
    {
      address: TARGET_IP,
      names: [TARGET_NAME, 'redfort'],
      local: false,
      services: [
        { port: 22, service: 'ssh', product: 'OpenSSH 8.9' },
        { port: 80, service: 'http', product: 'Apache 2.4.53' },
        { port: 443, service: 'https', product: 'Apache 2.4.53' },
        { port: 445, service: 'microsoft-ds', product: 'Samba 4.15.0' },
      ],
      latency: 0.5,
    },
  ],
  scope: [TARGET_IP, 'redfort', TARGET_NAME],
});

const scans = (j: Game): { addresses: string[] }[] => j.state.scans ?? [];
const probed = (j: Game) => scans(j).some((s) => s.addresses.includes(TARGET_IP) || s.addresses.includes('redfort') || s.addresses.includes(TARGET_NAME));
const searched = (j: Game) => searchsploitState(j)?.searches ?? [];
const found = foundVulnerabilities;
const session = (j: Game) => metasploitState(j)?.session;
// The CVE the successful attempt exploited, from the state (the exploit table
// the state carries, not a string the chapter hardcodes).
const exploitedCve = (j: Game) => {
  const state = metasploitState(j);
  const success = state?.attempts?.find((a) => a.success);
  if (!success) return undefined;
  return state?.exploits.find((e) => e.id === success.exploitId)?.cve;
};

// The files of the home folder, with their text (the nmap record can have any name).
const texts = (j: Game): string[] => {
  const home = j.find((j as Shell).home);
  if (home?.type !== 'directory') return [];
  return Object.entries(home.children)
    .filter(([, n]) => n.type === 'file')
    .map(([n]) => j.read(`${(j as Shell).home}/${n}`) ?? '');
};
const traceOk = (j: Game) =>
  texts(j).some((t) => /nmap .*-sV/m.test(t) && t.includes(`Nmap scan report for ${TARGET_NAME}`) && /22\/tcp/.test(t) && /445\/tcp/.test(t));

const read = (j: Game, key: string) => j.read(path(j.t, `${M}/${key}`)) ?? '';
// A notes file counts as written once it differs from the template it starts with.
const written = (j: Game, key: string) => j.state[`initial-${key}`] !== undefined && read(j, key) !== j.state[`initial-${key}`];

// The desk: /etc (accounts, sudoers), the player's home, /tmp.
const deskWorld = (t: Parameters<Chapter['createWorld']>[0], home: Record<string, ReturnType<typeof f>>) =>
  d({
    etc: d(
      {
        hostname: file(machineName(t, 'redline')),
        hosts: file(`127.0.0.1\tlocalhost\n${TARGET_IP}\t${TARGET_NAME} redfort`),
        sudoers: file('# See sudoers(5)\nroot ALL=(ALL:ALL) ALL\n%sudo ALL=(ALL:ALL) ALL', 'root', 'r--r-----'),
        'sudoers.d': d({ README: file('# Files here are read unless their name has a dot or ends in ~.', 'root', 'r--r-----') }, undefined, root),
      },
      undefined,
      root,
    ),
    home: d({ [player(t)]: d(home) }),
    tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
  });

const aptState = () => ({
  lists: true,
  installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
  updates: {},
});

// The notes are reread after each save (the state keeps the last text read).
const reviewed = (j: Game, key: string) => {
  const text = read(j, key);
  if (text !== j.state[`read-${key}`]) j.state[`read-${key}`] = text;
};

// Chapter 1: Reconnaissance — read the letter, scan the target, keep the record.
export const reconnaissance: Chapter = {
  id: 'red-team-recon',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss', 'nmap'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['letter', 'scan', 'trace', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    scan: redScan(),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: [] },
  }),
  initialise: (j) => {
    j.state['initial-notes.md'] = read(j, 'notes.md');
    j.state['read-notes.md'] = read(j, 'notes.md');
  },
  createWorld: (t) =>
    deskWorld(t, {
      'welcome.txt': f('red-team-welcome-txt', { lines: true }),
      'scope.txt': f('red-team-scope-txt', { lines: true }),
      'notes.md': f('red-team-notes-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: (j) => reviewed(j, 'notes.md'),
  events: [
    {
      id: 'letter',
      condition: (j) => j.last.commands.some((c) => c.some((a) => a.endsWith('scope.txt'))),
      message: (j) => j.t('red-team-recon-event-letter'),
    },
    { id: 'scan', condition: probed, message: (j) => j.t('red-team-recon-event-scan') },
    { id: 'trace', condition: traceOk, message: (j) => j.t('red-team-recon-event-trace') },
    {
      id: 'end',
      condition: (j) => probed(j) && traceOk(j) && written(j, 'notes.md'),
      message: (j) => j.t('red-team-recon-debrief'),
    },
  ],
};

// Chapter 2: Vulnerability research — searchsploit, then write the findings down.
export const vulnerabilityResearch: Chapter = {
  id: 'red-team-vuln-research',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'searchsploit'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['search', 'document', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: [] },
  }),
  initialise: (j) => {
    j.state['initial-notes.md'] = read(j, 'notes.md');
    j.state['read-notes.md'] = read(j, 'notes.md');
  },
  createWorld: (t) =>
    deskWorld(t, {
      'welcome.txt': f('red-team-vuln-welcome-txt', { lines: true }),
      'scope.txt': f('red-team-scope-txt', { lines: true }),
      'notes.md': f('red-team-notes-md', { lines: true, owner: player(t) }),
      'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
    }),
  afterCommand: (j) => reviewed(j, 'notes.md'),
  events: [
    { id: 'search', condition: (j) => searched(j).length > 0, message: (j) => j.t('red-team-vuln-event-search') },
    // The notes must name a CVE a search actually returned (checked on the
    // state, not on the string 'CVE-2099'): a made-up identifier doesn't count.
    { id: 'document', condition: (j) => written(j, 'notes.md') && found(j).some((id) => read(j, 'notes.md').includes(id)), message: (j) => j.t('red-team-vuln-event-document') },
    {
      id: 'end',
      condition: (j) => found(j).length > 0 && written(j, 'notes.md') && found(j).some((id) => read(j, 'notes.md').includes(id)),
      message: (j) => j.t('red-team-vuln-debrief'),
    },
  ],
};

// Chapter 3: Exploitation — msfconsole (simulated) runs one exploit, a session opens.
export const exploitation: Chapter = {
  id: 'red-team-exploitation',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'nmap', 'msfconsole'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['exploit', 'verify', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    scan: redScan(),
    apt: aptState(),
    // The research phase is done: its searches returned these CVEs.
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: ['apache 2.4.53', 'custom-web-app'], found: ['CVE-2099-5001', 'CVE-2099-5003'] },
    metasploit: { exploits: RED_TEAM_EXPLOITS, attempts: [] },
  }),
  createWorld: (t) =>
    deskWorld(t, {
      'welcome.txt': f('red-team-exploit-welcome-txt', { lines: true }),
      'scope.txt': f('red-team-scope-txt', { lines: true }),
      'notes.md': f('red-team-notes-md', { lines: true, owner: player(t) }),
      'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
      'vulnerabilities.txt': f('red-team-vulnerabilities-txt', { lines: true }),
    }),
  events: [
    { id: 'exploit', condition: (j) => (metasploitState(j)?.attempts?.length ?? 0) > 0, message: (j) => j.t('red-team-exploit-event-exploit') },
    { id: 'verify', condition: (j) => !!session(j), message: (j) => j.t('red-team-exploit-event-verify') },
    { id: 'end', condition: (j) => !!session(j), message: (j) => j.t('red-team-exploit-debrief') },
  ],
};

// The report names the findings the state records: the exploited CVE (the
// successful attempt in the history) and the vulnerable service it targeted.
const named = (j: Game) => {
  const cve = exploitedCve(j);
  const text = read(j, 'report.md');
  return cve !== undefined && text.includes(cve) && text.includes('custom-web-app');
};

// Chapter 4: Post-exploitation — reread the evidence, write the report.
export const postExploitation: Chapter = {
  id: 'red-team-post-exploit',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['document', 'report', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: ['apache 2.4.53', 'custom-web-app'], found: ['CVE-2099-5001', 'CVE-2099-5003'] },
    metasploit: {
      exploits: RED_TEAM_EXPLOITS,
      attempts: [
        {
          exploitId: 'exploit/unix/webapp/cve_2099_5003',
          success: true,
          timestamp: '2027-01-15T10:30:00Z',
          message: 'Successfully exploited CVE-2099-5003!',
        },
      ],
      session: { id: 1, type: 'shell', target: TARGET_IP, establishedAt: '2027-01-15T10:30:00Z' },
    },
  }),
  initialise: (j) => {
    j.state['initial-report.md'] = read(j, 'report.md');
    j.state['read-report.md'] = read(j, 'report.md');
  },
  createWorld: (t) =>
    deskWorld(t, {
      'welcome.txt': f('red-team-post-welcome-txt', { lines: true }),
      'scope.txt': f('red-team-scope-txt', { lines: true }),
      'notes.md': f('red-team-notes-md', { lines: true, owner: player(t) }),
      'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
      'vulnerabilities.txt': f('red-team-vulnerabilities-txt', { lines: true }),
      'exploitation-results.txt': f('red-team-exploitation-results-txt', { lines: true }),
      'report.md': f('red-team-report-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: (j) => reviewed(j, 'report.md'),
  events: [
    {
      id: 'document',
      condition: (j) => j.last.commands.some((c) => c.some((a) => /results\.txt$/.test(a))),
      message: (j) => j.t('red-team-post-event-document'),
    },
    // The report must name the findings the state records: the exploited CVE
    // (the successful attempt in the history) and the vulnerable service.
    { id: 'report', condition: (j) => written(j, 'report.md') && named(j), message: (j) => j.t('red-team-post-event-report') },
    { id: 'end', condition: (j) => written(j, 'report.md') && named(j), message: (j) => j.t('red-team-post-debrief') },
  ],
};

export const redTeam = [reconnaissance, vulnerabilityResearch, exploitation, postExploitation];
