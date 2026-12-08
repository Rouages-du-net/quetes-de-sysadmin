// Story "Red Team" — an authorized penetration test, simulated end to end:
// the player sits at their own desk (redline) with a letter of engagement,
// and probes a real machine declared in the scope (redfort.internal,
// 192.0.2.29, see ../redfort.ts): Apache serves a misconfigured vhost (the
// application's snapshot left in the web root), the custom web application
// answers on port 8080 with a login that really builds its query by
// concatenation, Samba shares a folder to the anonymous user, sshd accepts
// root's password, and ufw never came up. The tools answer from that
// machine: nmap probes its ports through its own model, curl reaches its
// services, smbclient reads the share as nobody.
//   - Reconnaissance: read the letter, scan with nmap, enumerate what the
//     services serve (curl, smbclient), keep a record (-oN);
//   - Vulnerability research: the services fingerprinted in person (curl),
//     searchsploit against a fictitious database (CVE-2099-NNNN), one
//     entry's details examined (-x), findings written down;
//   - Exploitation: the service confirmed once more, msfconsole (simulated)
//     runs one exploit — the exploit only fires because the machine is
//     really misconfigured, and its success writes into the machine (a
//     session, a dropped file, a trace in the application's log) — the
//     access written down, whichever route opened it;
//   - Post-exploitation: the evidence of every phase reread, the session
//     closed, and the final report — findings ranked, remediation per
//     finding, the evidence named (the structure is checked, in any
//     language).
// Every CVE is fictitious; nothing leaves the simulated network.
// Tools: searchsploit.ts, metasploit.ts and their commands; nmap (scan.ts).

import { f, player, path, d, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { machineName } from '../machines';
import { searchsploitState, foundVulnerabilities, examinedVulnerabilities, type Vulnerability } from '../searchsploit';
import { metasploitState, type Exploit } from '../metasploit';
import { newSystemd, systemd, stop } from '../systemd';
import { redfortHost, redfortOf, redfortProbe, redfortServices, redfortCurl, redfortApp, addNoise, noiseFromCommands, noiseOf, deskBanned, banDesk, TARGET_IP, TARGET_NAME, NOW as REDFORT_NOW, DESK_IP, APP_PORT } from '../redfort';

const M = '/home/you';
const PASSWORD = 'scope-2027';
const NOW = REDFORT_NOW;

const root = { owner: 'root' };
const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });

// Fictitious CVE database for the story
const RED_TEAM_VULNS: Vulnerability[] = [
  {
    id: 'CVE-2099-5001',
    title: 'Apache HTTP Server Remote Code Execution',
    titleKey: 'red-team-cve-5001-title',
    service: 'apache',
    version: '2.4.65',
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

// Fictitious exploits for the story. Each one fires only because the
// machine (redfort.ts) is really in the state the CVE describes — and each
// reads that state again at the moment it runs.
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
    // The exploit only fires on a CVE a real search returned, AND because
    // the application on the target really builds its query by
    // concatenation (the machine's state, not a story's blessing).
    canExploit: (game: Game) =>
      foundVulnerabilities(game).includes('CVE-2099-5003') && redfortApp(redfortOf(game)!).flawed && !deskBanned(game),
    // On success the exploit lands on the machine: the proof of execution
    // (whoami as www-data) in /tmp, a trace in the application's log, the
    // session in the state. Nothing is invented on the side.
    onSuccess: (game: Game) => {
      const r = redfortOf(game)!;
      const app = redfortApp(r);
      app.owned = true;
      app.visits++;
      const proof = r.find('/tmp/.portal-updates');
      const whoami = 'uid=33(www-data) gid=33(www-data) groups=33(www-data)';
      if (proof?.type === 'file' && typeof proof.content === 'string') proof.content = proof.content + `\n${whoami}`;
      else r.place('exploit', '/tmp/.portal-updates', { type: 'file', content: whoami, owner: 'www-data', group: 'www-data', mode: 'rw-r--r--' });
      const log = r.find('/var/log/redfort-app/access.log');
      if (log?.type === 'file' && typeof log.content === 'string') {
        const at = new Date(REDFORT_NOW).toISOString().replace('T', ' ').slice(0, 19);
        log.content = `${log.content ? `${log.content}\n` : ''}${DESK_IP} - - [${at} +0000] "POST /login HTTP/1.1" 200 41 "-" "Metasploit/SMBRelay3"`;
      }
      return game.t('red-team-exploit-success-5003');
    },
  },
  {
    id: 'exploit/multi/http/apache_mod_cgi_bash_env_exec',
    name: 'Apache mod_cgi Bash Environment Variable Code Injection',
    description: 'Exploits Shellshock vulnerability in Apache mod_cgi',
    cve: 'CVE-2099-5001',
    target: 'apache',
    targetVersion: '2.4.65',
    type: 'remote',
    platform: 'unix',
    rhostsOk: (_game, rhosts) => [TARGET_IP, TARGET_NAME, 'redfort'].includes(rhosts),
    // The module the CVE needs (mod_cgi) is not even loaded on the target:
    // the machine answers for itself, and the attempt is recorded as the
    // failure it is.
    canExploit: (game: Game) =>
      foundVulnerabilities(game).includes('CVE-2099-5001') &&
      !!((redfortOf(game)?.state.apache as { load?: { modules?: string[] } } | undefined)?.load?.modules?.includes('cgi')),
    onSuccess: (game: Game) => game.t('red-team-exploit-success-5001'),
  },
  {
    // The false lead that bites: the module exists, the service runs — and
    // the module was built for another Samba. It "succeeds" and takes the
    // daemon down: no session, a service less on the target.
    id: 'exploit/linux/samba/cve_2099_5004',
    name: 'Samba Remote Code Execution',
    description: 'Exploits Samba vulnerability to gain remote code execution',
    cve: 'CVE-2099-5004',
    target: 'samba',
    targetVersion: '4.15.0',
    type: 'remote',
    platform: 'unix',
    rhostsOk: (_game, rhosts) => [TARGET_IP, TARGET_NAME, 'redfort'].includes(rhosts),
    opensSession: false,
    canExploit: (game: Game) =>
      foundVulnerabilities(game).includes('CVE-2099-5004') && systemd(redfortOf(game)!)?.services.smbd?.state === 'active',
    onSuccess: (game: Game) => {
      const r = redfortOf(game)!;
      stop(game, systemd(r)!, 'smbd');
      r.state.listening = (r.state.listening as { port: number }[]).filter((l) => l.port !== 445);
      return game.t('red-team-exploit-success-5004');
    },
  },
];

// The scan state: the target, as seen from the desk, and the authorized
// scope. The port states come from the machine itself (redfort.ts's probe);
// the versions are what nmap -sV reads on the services it finds.
const redScan = () => ({
  hosts: [
    {
      address: TARGET_IP,
      names: [TARGET_NAME, 'redfort'],
      local: false,
      services: redfortServices(),
      latency: 0.5,
      probe: redfortProbe,
    },
  ],
  scope: [TARGET_IP, 'redfort', TARGET_NAME],
});

const scans = (j: Game): { addresses: string[] }[] => j.state.scans ?? [];
const probed = (j: Game) => scans(j).some((s) => s.addresses.includes(TARGET_IP) || s.addresses.includes('redfort') || s.addresses.includes(TARGET_NAME));
// What the desk touched on the machine: its web page (curl), its
// application, its Samba share (smbclient opens a session as nobody).
const touched = (j: Game) => {
  const r = redfortOf(j);
  if (!r) return false;
  const app = r.state.redfortApp as { visits?: number; webSeen?: boolean } | undefined;
  return (app?.visits ?? 0) > 0 || app?.webSeen === true || ((r.state.smbSessions ?? []) as unknown[]).length > 0;
};
const searched = (j: Game) => searchsploitState(j)?.searches ?? [];
const found = foundVulnerabilities;
const examined = examinedVulnerabilities;
// A service fingerprinted in person: its answer reached the desk (the
// machine's state again — Apache saw the request, or the app counted it).
const fingerprinted = (j: Game) => {
  const r = redfortOf(j);
  if (!r) return false;
  const app = r.state.redfortApp as { visits?: number; webSeen?: boolean } | undefined;
  return app?.webSeen === true || (app?.visits ?? 0) > 0;
};
// The report's structure counts, in any language: sections (a heading),
// the findings ranked (1., 2., …), and the evidence named — the shape a
// handover needs. (The same check the Blue Team's recovery report passes.)
const structured = (j: Game, key: string, evidence: string) => {
  const text = read(j, key);
  return /^#+ /m.test(text) && /^1[.)] /m.test(text) && /^2[.)] /m.test(text) && text.includes(evidence);
};
const session = (j: Game) => metasploitState(j)?.session;
// The manual route: the payload sent by hand (curl) made the flawed login
// open the session — the same flaw, exploited without the module.
const manualRoute = (j: Game) => {
  const r = redfortOf(j);
  return !!r && redfortApp(r).bypassed === true;
};
// The blind shots the desk made since the last command: each failed
// exploit attempt is noise the target's logs record.
const newFailures = (j: Game) => {
  const n = (metasploitState(j)?.attempts ?? []).filter((a) => !a.success).length;
  const seen = (j.state['seen-failures'] as number | undefined) ?? 0;
  if (n > seen) {
    addNoise(j, n - seen);
    j.state['seen-failures'] = n;
  }
};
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

// The desk: /etc (accounts, sudoers), the player's home, /tmp. The target
// rides along as a host of the story's network (hosts: below): nmap, curl
// and smbclient answer from its real state.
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
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss', 'nmap', 'curl', 'smbclient'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['letter', 'scan', 'trace', 'enumerate', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    scan: redScan(),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: [] },
    // The desk's curl reaches the target's services (redfort.ts).
    storyCurl: redfortCurl,
  }),
  // The target, as a machine of the story's network: a real world, the
  // engines' state, its own logs.
  hosts: { redfort: redfortHost() },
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
  // The notes are reread after each save — and the machine hears the noise
  // the desk makes: a full-port scan or an aggressive template is loud.
  afterCommand: (j) => {
    reviewed(j, 'notes.md');
    addNoise(j, noiseFromCommands(j));
  },
  events: [
    {
      id: 'letter',
      condition: (j) => j.last.commands.some((c) => c.some((a) => a.endsWith('scope.txt'))),
      message: (j) => j.t('red-team-recon-event-letter'),
    },
    { id: 'scan', condition: probed, message: (j) => j.t('red-team-recon-event-scan') },
    { id: 'trace', condition: traceOk, message: (j) => j.t('red-team-recon-event-trace') },
    // The state on the machine says what the desk already touched: its web
    // page (curl), its application, its Samba share (smbclient).
    { id: 'enumerate', condition: touched, message: (j) => j.t('red-team-recon-event-enumerate') },
    {
      // Pressure, first degree: the noise is noticed (an event, no harm yet).
      id: 'noise',
      condition: (j) => noiseOf(j) >= 2 && !deskBanned(j),
      message: (j) => j.t('red-team-recon-event-noise'),
    },
    {
      // Pressure, second degree: too loud, and the defenders answer — the
      // firewall comes up and the desk's address is dropped. The probes no
      // longer get through; only a quieter run (a restart) can go on.
      id: 'banned',
      condition: (j) => noiseOf(j) >= 4 && !deskBanned(j),
      action: (j) => banDesk(j),
      message: (j) => j.t('red-team-recon-event-banned'),
    },
    {
      id: 'end',
      condition: (j) => probed(j) && traceOk(j) && touched(j) && written(j, 'notes.md'),
      message: (j) => j.t('red-team-recon-debrief'),
    },
  ],
};

// Chapter 2: Vulnerability research — fingerprint the services in person,
// searchsploit, examine one entry's details, then write the findings down.
export const vulnerabilityResearch: Chapter = {
  id: 'red-team-vuln-research',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'curl', 'searchsploit'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['fingerprint', 'search', 'examine', 'document', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: [] },
    storyCurl: redfortCurl,
  }),
  hosts: { redfort: redfortHost() },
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
    {
      // The version the scan claimed, confirmed by the service's own
      // answer: a banner read in person, before anything is searched.
      id: 'fingerprint',
      condition: fingerprinted,
      message: (j) => j.t('red-team-vuln-event-fingerprint'),
    },
    { id: 'search', condition: (j) => searched(j).length > 0, message: (j) => j.t('red-team-vuln-event-search') },
    {
      // One entry's details read before trusting it: the state records
      // what -x really opened.
      id: 'examine',
      condition: (j) => examined(j).length > 0,
      message: (j) => j.t('red-team-vuln-event-examine'),
    },
    // The notes must name a CVE a search actually returned (checked on the
    // state, not on the string 'CVE-2099'): a made-up identifier doesn't count.
    { id: 'document', condition: (j) => written(j, 'notes.md') && found(j).some((id) => read(j, 'notes.md').includes(id)), message: (j) => j.t('red-team-vuln-event-document') },
    {
      id: 'end',
      condition: (j) =>
        fingerprinted(j) && examined(j).length > 0 && found(j).length > 0 && written(j, 'notes.md') && found(j).some((id) => read(j, 'notes.md').includes(id)),
      message: (j) => j.t('red-team-vuln-debrief'),
    },
  ],
};

// Chapter 3: Exploitation — the service confirmed once more, the exploit
// (simulated) or the hand-made payload, the route written down.
export const exploitation: Chapter = {
  id: 'red-team-exploitation',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'nmap', 'msfconsole'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['prep', 'exploit', 'verify', 'document', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    scan: redScan(),
    apt: aptState(),
    // The research phase is done: its searches returned these CVEs. The
    // Samba module is in the database too — the false lead that crashes
    // the service is one `search samba` away.
    searchsploit: {
      vulnerabilities: RED_TEAM_VULNS,
      searches: ['apache 2.4.65', 'custom-web-app'],
      found: ['CVE-2099-5001', 'CVE-2099-5003', 'CVE-2099-5004'],
    },
    metasploit: { exploits: RED_TEAM_EXPLOITS, attempts: [] },
    storyCurl: redfortCurl,
  }),
  hosts: { redfort: redfortHost() },
  initialise: (j) => {
    // The notes the access will be written into (written() needs the
    // snapshot the template starts from).
    j.state['initial-notes.md'] = read(j, 'notes.md');
    j.state['read-notes.md'] = read(j, 'notes.md');
  },
  createWorld: (t) =>
    deskWorld(t, {
      'welcome.txt': f('red-team-exploit-welcome-txt', { lines: true }),
      'scope.txt': f('red-team-scope-txt', { lines: true }),
      'notes.md': f('red-team-notes-md', { lines: true, owner: player(t) }),
      'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
      'vulnerabilities.txt': f('red-team-vulnerabilities-txt', { lines: true }),
    }),
  // Blind shots are noise, here as in reconnaissance.
  afterCommand: (j) => {
    addNoise(j, noiseFromCommands(j));
    newFailures(j);
  },
  events: [
    {
      // The service confirmed once more, in person, before the shot: the
      // scanner answers from the machine, like the first chapter's did.
      id: 'prep',
      condition: probed,
      message: (j) => j.t('red-team-exploit-event-prep'),
    },
    { id: 'exploit', condition: (j) => (metasploitState(j)?.attempts?.length ?? 0) > 0, message: (j) => j.t('red-team-exploit-event-exploit') },
    {
      id: 'noise',
      condition: (j) => noiseOf(j) >= 2 && !deskBanned(j),
      message: (j) => j.t('red-team-exploit-event-noise'),
    },
    {
      id: 'banned',
      condition: (j) => noiseOf(j) >= 4 && !deskBanned(j),
      action: (j) => banDesk(j),
      message: (j) => j.t('red-team-exploit-event-banned'),
    },
    {
      // Two routes lead here: the module's session, or the payload sent by
      // hand (curl) that made the flawed login open the session.
      id: 'verify',
      condition: (j) => !!session(j) || manualRoute(j),
      message: (j) => j.t(session(j) ? 'red-team-exploit-event-verify' : 'red-team-exploit-event-verify-manual'),
    },
    {
      // The access written down, whichever route opened it: an entry in
      // the notes the report will build on.
      id: 'document',
      condition: (j) => (!!session(j) || manualRoute(j)) && written(j, 'notes.md'),
      message: (j) => j.t('red-team-exploit-event-document'),
    },
    {
      id: 'end',
      condition: (j) => probed(j) && (!!session(j) || manualRoute(j)) && written(j, 'notes.md'),
      message: (j) => j.t(session(j) ? 'red-team-exploit-debrief' : 'red-team-exploit-debrief-manual'),
    },
  ],
};

// The report names the findings the state records: the exploited CVE (the
// successful attempt in the history) and the vulnerable service it targeted.
const named = (j: Game) => {
  const cve = exploitedCve(j);
  const text = read(j, 'report.md');
  return cve !== undefined && text.includes(cve) && text.includes('custom-web-app');
};
// Every phase's evidence file was read from the desk (the afterCommand marks).
const allRead = (j: Game) =>
  ['scan-results.txt', 'vulnerabilities.txt', 'exploitation-results.txt'].every((name) => j.state[`read-${name}`] === true);

// Chapter 4: Post-exploitation — the evidence reread, the notes updated,
// the session closed, and the final report: findings ranked, remediation
// per finding, the evidence named. The structure a handover needs.
export const postExploitation: Chapter = {
  id: 'red-team-post-exploit',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'msfconsole'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['collect', 'document', 'cleanup', 'report', 'end'],
  password: PASSWORD,
  state: () => ({
    systemd: newSystemd('redline', NOW - 86_400_000, NOW, {}),
    apt: aptState(),
    searchsploit: { vulnerabilities: RED_TEAM_VULNS, searches: ['apache 2.4.65', 'custom-web-app'], found: ['CVE-2099-5001', 'CVE-2099-5003'] },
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
    storyCurl: redfortCurl,
  }),
  // The machine starts as the exploitation left it: the session is open on
  // it, the proof of execution is in /tmp, the trace in the log.
  hosts: { redfort: redfortHost(true) },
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
  afterCommand: (j) => {
    reviewed(j, 'report.md');
    // The evidence of every phase, reread from the desk: each results file
    // the chapter's home carries leaves its mark in the state.
    for (const name of ['scan-results.txt', 'vulnerabilities.txt', 'exploitation-results.txt'])
      if (j.last.commands.some((c) => c.some((a) => a.endsWith(name)))) j.state[`read-${name}`] = true;
  },
  events: [
    {
      // Every phase's evidence, reread: the scan, the research, the
      // exploitation — the report is built on all three, not on memory.
      id: 'collect',
      condition: allRead,
      message: (j) => j.t('red-team-post-event-collect'),
    },
    {
      id: 'document',
      condition: (j) => j.last.commands.some((c) => c.some((a) => /results\.txt$/.test(a))),
      message: (j) => j.t('red-team-post-event-document'),
    },
    {
      // The session closed: the engagement leaves the target as it found
      // it (the welcome text's "leave no trace", now an actual step).
      id: 'cleanup',
      condition: (j) => !session(j),
      message: (j) => j.t('red-team-post-event-cleanup'),
    },
    // The report must name the findings the state records: the exploited CVE
    // (the successful attempt in the history) and the vulnerable service —
    // and carry the structure a handover needs (ranked findings, the
    // evidence referenced). The template carries none of it.
    { id: 'report', condition: (j) => written(j, 'report.md') && named(j) && structured(j, 'report.md', exploitedCve(j) ?? ''), message: (j) => j.t('red-team-post-event-report') },
    { id: 'end', condition: (j) => !session(j) && allRead(j) && written(j, 'report.md') && named(j) && structured(j, 'report.md', exploitedCve(j) ?? ''), message: (j) => j.t('red-team-post-debrief') },
  ],
};

export const redTeam = [reconnaissance, vulnerabilityResearch, exploitation, postExploitation];
