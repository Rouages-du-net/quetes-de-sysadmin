// Story "Blue Team" — one incident, the one the Red Team exercise left:
// the SOC analyst of blueshield gets console access to redfort.internal
// (192.0.2.29), the machine the "you broke in, now you find yourself"
// drill plays on. The world IS the machine (redfortWorld, redfortState):
// the same Apache, the same flawed application, the same logs the Red
// Team's commands wrote — the exercise's traces are in
// /var/log/redfort-app/access.log, the proof of execution in /tmp.
//   - Detection: read the application's access log, name the source
//     (192.0.2.36, the exercise desk) and the tool (Metasploit);
//   - Investigation: rkhunter --check reads the real machine (root login
//     allowed, the planted file in /tmp) and goes into scan-results.md;
//   - Containment: ufw on, the exercise desk's address blocked, the
//     planted file removed;
//   - Hardening: updates, sshd_config (no root login), final scan, report;
//   - Eradicate and recover: the persistence the scanner missed (the
//     exercise's cron drop-in, found by the timeline), the services verified
//     with ss, the final clean scan — the incident closes on the VERIFICATION
//     step (NIST SP 800-61's last phase), on a structured report.
// The tools read the machine's state, like on the Red Team's chapters.

import { f, player, path, d, type Chapter, type Directory } from '../world';
import type { Game, Shell } from '../shell';
import type { Translate } from '../../texts';
import type { Firewall } from '../firewall';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { digestOf } from '../commands/checksums';
import { loadApache } from '../apache';
import { DESK_IP, redfortWorld, redfortState, redfortAftermath } from '../redfort';

const M = '/home/you';
const PASSWORD = 'blueshield-2027';
// The incident's source: 192.0.2.36, the exercise desk the logs name.
const ATTACKER = DESK_IP;
// The proof of execution the exercise planted, root's scan finds and
// containment removes.
const PLANTED = '/tmp/.portal-updates';
// The persistence the scanner misses: the exercise's cron drop-in, found by
// the timeline (rkhunter never reads /etc/cron.d), removed by eradication.
const CRON = '/etc/cron.d/portal-updates';

const root = { owner: 'root' };
const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });

const scanned = (j: Game) => !!(j.state.rkhunter as { scanned?: boolean } | undefined)?.scanned;
// The ufw state (redfortState installs it): just what the chapters read here.
const firewall = (j: Game) => j.state.ufw as { enabled: boolean } | undefined;
const plantedGone = (j: Game) => !j.exists(PLANTED);

const read = (j: Game, key: string) => j.read(path(j.t, `${M}/${key}`)) ?? '';
// A notes file counts as written once it differs from the template it starts with.
const written = (j: Game, key: string) => j.state[`initial-${key}`] !== undefined && read(j, key) !== j.state[`initial-${key}`];
// A report counts when its STRUCTURE is there: sections (headings), the
// findings ranked (a numbered list), and the evidence named. The check is on
// the shape, not on the words — the analyst writes it in any language.
const structured = (j: Game, key: string, evidence: string) => {
  const text = read(j, key);
  return /^#+ /m.test(text) && /^1[.)] /m.test(text) && /^2[.)] /m.test(text) && text.includes(evidence);
};

// The machine the analyst works on: redfort.internal as the exercise left
// it, plus /etc/sudoers (the console access) and the SOC's documents in
// the analyst's home.
const socWorld = (t: Translate, home: Record<string, ReturnType<typeof f>>) => {
  const machine = redfortWorld(t);
  const etc = machine.children.etc as Directory;
  etc.children.sudoers = file('# See sudoers(5)\nroot ALL=(ALL:ALL) ALL\nyou ALL=(ALL:ALL) ALL', 'root', 'r--r-----');
  machine.children.home = d({ [player(t)]: d(home) });
  return machine;
};

const accounts = () => () => ({
  users: {
    root: { uid: 0, group: 'root', home: '/root' },
    you: { uid: 1000, group: 'you', home: M },
    'www-data': { uid: 33, group: 'www-data', home: '/var/www' },
    nobody: { uid: 65534, group: 'nogroup', home: '/nonexistent' },
  },
  groups: {
    root: { gid: 0, members: [] },
    sudo: { gid: 27, members: ['you'] },
    you: { gid: 1000, members: [] },
    // The console access comes with adm, like the first account of a
    // Debian operator: the logs stay 640 root:adm, and the analyst reads them.
    adm: { gid: 4, members: ['you'] },
    'www-data': { gid: 33, members: [] },
    nogroup: { gid: 65534, members: [] },
  },
});

const aptState = () => ({
  lists: true,
  installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
  updates: {},
});

// The evidence clock: the planted file is the incident's proof. A copy in
// the SOC's home, its checksum in the notes — taken BEFORE the removal —
// keep it. Removing first leaves nothing to examine.
const PLANTED_CONTENT = 'uid=33(www-data) gid=33(www-data) groups=33(www-data)';
const evidencePreserved = (j: Game) => {
  const digest = j.state['evidence-digest'] as string | undefined;
  if (!digest || !read(j, 'containment-steps.md').includes(digest)) return false;
  const home = j.find((j as Shell).home);
  if (home?.type !== 'directory') return false;
  return Object.keys(home.children).some((n) => (j.read(`${(j as Shell).home}/${n}`) ?? '').includes(PLANTED_CONTENT));
};

const ran = (j: Game, ...names: string[]) => j.last.commands.some((c) => names.includes(c[0]) || (c[0] === 'sudo' && names.includes(c[1])));

// The SOC's notes bookkeeping: the template is snapshotted at start, and
// the latest read content is kept for the `written` checks.
const notes = (j: Game, key: string) => {
  j.state[`initial-${key}`] = read(j, key);
  j.state[`read-${key}`] = read(j, key);
};
const reRead = (key: string) => (j: Game) => {
  const text = read(j, key);
  if (text !== j.state[`read-${key}`]) j.state[`read-${key}`] = text;
};

// The machine boots like redfortHost's: Apache reads its configuration and
// opens its sockets, and the aftermath of the exercise is already there.
// With `contained`, the machine opens as the containment chapter left it:
// the planted file is gone and the firewall is on, the exercise desk's
// address denied (the hardening chapter plays on that state).
const boot = (j: Game, contained = false) => {
  loadApache(j);
  redfortAftermath(j);
  if (contained) {
    const tmp = j.find('/tmp') as Directory | null;
    if (tmp && tmp.children['.portal-updates']) delete tmp.children['.portal-updates'];
    const pf = j.state.ufw as Firewall;
    pf.enabled = true;
    pf.rules.push({ action: 'deny', to: j.t('ufw-everywhere'), ports: [], forEachOf: ATTACKER });
  }
};

// Chapter 1: Detection — the application's log tells the story; it names
// the source (the exercise desk) and the tool.
export const detection: Chapter = {
  id: 'blue-team-detection',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['check-logs', 'survey', 'identify-threats', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(),
  state: () => ({ ...redfortState(), rkhunter: { findings: [], scanned: false }, apt: aptState() }),
  initialise: (j) => {
    boot(j);
    notes(j, 'incident-log.md');
  },
  createWorld: (t) =>
    socWorld(t, {
      'welcome.txt': f('blue-team-detection-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: reRead('incident-log.md'),
  events: [
    {
      id: 'check-logs',
      condition: (j) => j.last.commands.some((c) => c.some((a) => a.includes('/var/log') || a.includes('access.log'))),
      message: (j) => j.t('blue-team-detection-event-check-logs'),
    },
    {
      // Know the machine you defend: what listens, as the machine says it.
      id: 'survey',
      condition: (j) => ran(j, 'ss'),
      message: (j) => j.t('blue-team-detection-event-survey'),
    },
    {
      id: 'identify-threats',
      condition: (j) => read(j, 'incident-log.md').includes(ATTACKER),
      message: (j) => j.t('blue-team-detection-event-identify-threats'),
    },
    {
      id: 'document',
      condition: (j) => written(j, 'incident-log.md') && /Metasploit|portal-updates/.test(read(j, 'incident-log.md')),
      message: (j) => j.t('blue-team-detection-event-document'),
    },
    {
      id: 'end',
      condition: (j) =>
        written(j, 'incident-log.md') && read(j, 'incident-log.md').includes(ATTACKER) && /Metasploit|portal-updates/.test(read(j, 'incident-log.md')),
      message: (j) => j.t('blue-team-detection-debrief'),
    },
  ],
};

// Chapter 2: Investigation — rkhunter reads the machine, the findings go
// into scan-results.md.
export const investigation: Chapter = {
  id: 'blue-team-investigation',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['run-scan', 'analyze-results', 'persistence', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(),
  state: () => ({ ...redfortState(), rkhunter: { findings: [], scanned: false }, apt: aptState() }),
  initialise: (j) => {
    boot(j);
    notes(j, 'scan-results.md');
  },
  createWorld: (t) =>
    socWorld(t, {
      'welcome.txt': f('blue-team-investigation-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
      'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: reRead('scan-results.md'),
  events: [
    { id: 'run-scan', condition: scanned, message: (j) => j.t('blue-team-investigation-event-run-scan') },
    {
      id: 'analyze-results',
      condition: (j) => scanned(j) && (ran(j, 'ls') || ran(j, 'grep')),
      message: (j) => j.t('blue-team-investigation-event-analyze-results'),
    },
    {
      // Where persistence hides: the drop-in cron directory. The scanner
      // never reads it — the analyst's own eyes have to (the eradication
      // chapter's finding is here in plain sight).
      id: 'persistence',
      condition: (j) => j.last.commands.some((c) => c.some((a) => a.includes('cron'))),
      message: (j) => j.t('blue-team-investigation-event-persistence'),
    },
    {
      id: 'document',
      condition: (j) => written(j, 'scan-results.md') && /portal-updates|PermitRootLogin/.test(read(j, 'scan-results.md')),
      message: (j) => j.t('blue-team-investigation-event-document'),
    },
    {
      id: 'end',
      // The notes name the findings, like the `document` step asks.
      condition: (j) => scanned(j) && written(j, 'scan-results.md') && /portal-updates|PermitRootLogin/.test(read(j, 'scan-results.md')),
      message: (j) => j.t('blue-team-investigation-debrief'),
    },
  ],
};

// Chapter 3: Containment — firewall on, the exercise desk's address
// blocked, the planted file removed. The evidence clock runs: the copy and
// its checksum must come before the rm, or the proof is gone.
export const containment: Chapter = {
  id: 'blue-team-containment',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'cp', 'sha256sum', 'ufw', 'userdel', 'rm', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['isolate', 'preserve', 'remove-threats', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(),
  state: () => ({ ...redfortState(), rkhunter: { findings: [], scanned: false }, apt: aptState() }),
  initialise: (j) => {
    boot(j);
    // The proof's checksum is computed once, from the file as it lies now:
    // it is what `sha256sum` prints, and what the notes must record.
    const planted = j.find(PLANTED);
    if (planted?.type === 'file') j.state['evidence-digest'] = digestOf(j as Shell, planted);
    notes(j, 'containment-steps.md');
  },
  createWorld: (t) =>
    socWorld(t, {
      'welcome.txt': f('blue-team-containment-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
      'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: player(t) }),
      'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: reRead('containment-steps.md'),
  events: [
    { id: 'isolate', condition: (j) => !!firewall(j)?.enabled, message: (j) => j.t('blue-team-containment-event-isolate') },
    {
      // The ordered containment, second step: the proof is kept before
      // anything is removed (the same check the evidence clock reads).
      id: 'preserve',
      condition: evidencePreserved,
      message: (j) => j.t('blue-team-containment-event-preserve'),
    },
    { id: 'remove-threats', condition: plantedGone, message: (j) => j.t('blue-team-containment-event-remove-threats') },
    {
      // The order lesson, when it is broken: the file is gone while the
      // machine is still wide open. Not a dead end — the containment still
      // holds — but the debrief and the report will say it.
      id: 'order',
      condition: (j) => plantedGone(j) && !firewall(j)?.enabled,
      message: (j) => j.t('blue-team-containment-event-order'),
    },
    {
      // The evidence clock, lost: the file is gone and nothing can say
      // what it was. The containment still holds; the investigation is
      // crippled, and the debrief says so.
      id: 'evidence-lost',
      condition: (j) => plantedGone(j) && !evidencePreserved(j),
      message: (j) => j.t('blue-team-containment-event-evidence-lost'),
    },
    {
      // The notes name what was done — and something was actually done:
      // the firewall is on, or the planted file is gone.
      id: 'document',
      condition: (j) =>
        written(j, 'containment-steps.md') && /ufw|deny|rm/.test(read(j, 'containment-steps.md')) && (!!firewall(j)?.enabled || plantedGone(j)),
      message: (j) => j.t('blue-team-containment-event-document'),
    },
    {
      id: 'end',
      condition: (j) => !!firewall(j)?.enabled && plantedGone(j),
      message: (j) => j.t(evidencePreserved(j) ? 'blue-team-containment-debrief' : 'blue-team-containment-debrief-evidence-lost'),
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
  accounts: accounts(),
  state: () => ({ ...redfortState(), rkhunter: { findings: [], scanned: false }, apt: { ...aptState(), updates: { openssl: '3.0.0-1' } } }),
  initialise: (j) => {
    boot(j, true);
    notes(j, 'hardening-report.md');
  },
  createWorld: (t) =>
    socWorld(t, {
      'welcome.txt': f('blue-team-hardening-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
      'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: player(t) }),
      'hardening-report.md': f('blue-team-hardening-report-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: reRead('hardening-report.md'),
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
      // (Its template already carries the structure; the structural check
      // is the recovery chapter's report, whose template does not.)
      id: 'document',
      condition: (j) =>
        written(j, 'hardening-report.md') &&
        /PermitRootLogin|ufw|apt/.test(read(j, 'hardening-report.md')) &&
        (j.read('/etc/ssh/sshd_config') ?? '').includes('PermitRootLogin no'),
      message: (j) => j.t('blue-team-hardening-event-document'),
    },
    {
      id: 'end',
      condition: (j) => (j.read('/etc/ssh/sshd_config') ?? '').includes('PermitRootLogin no') && written(j, 'hardening-report.md'),
      message: (j) => j.t('blue-team-hardening-debrief'),
    },
  ],
};

// Chapter 5: Eradicate and recover — the phase the drill ends on: the
// persistence containment never saw, the services verified, the final
// clean scan. The VERIFICATION step closes the incident (NIST SP 800-61's
// last phase), not the report alone.
export const recovery: Chapter = {
  id: 'blue-team-recovery',
  number: 5,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss', 'rm', 'rkhunter'],
  home: M,
  welcome: 'welcome.txt',
  names: true,
  final: 'end',
  steps: ['timeline', 'eradicate', 'recover', 'verify', 'document', 'end'],
  password: PASSWORD,
  accounts: accounts(),
  state: () => ({ ...redfortState(), rkhunter: { findings: [], scanned: false }, apt: aptState() }),
  initialise: (j) => {
    // The machine as hardening left it: contained (firewall on, the desk
    // denied, the planted file gone) AND hardened (root login off, updates
    // done). The exercise's persistence is still there — the scanner
    // missed it; the timeline finds it.
    boot(j, true);
    const sshd = j.find('/etc/ssh/sshd_config');
    if (sshd?.type === 'file' && typeof sshd.content === 'string') sshd.content = sshd.content.replace('PermitRootLogin yes', 'PermitRootLogin no');
    notes(j, 'timeline.md');
    notes(j, 'recovery-report.md');
  },
  createWorld: (t) =>
    socWorld(t, {
      'welcome.txt': f('blue-team-recovery-welcome-txt', { lines: true }),
      'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: player(t) }),
      'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: player(t) }),
      'timeline.md': f('blue-team-recovery-timeline-md', { lines: true, owner: player(t) }),
      'recovery-report.md': f('blue-team-recovery-report-md', { lines: true, owner: player(t) }),
    }),
  afterCommand: (j) => {
    reRead('recovery-report.md')(j);
    // The timeline's flag: the analyst has actually looked into the cron
    // drop-in (the file exists from the boot — reading it is the step).
    if (j.last.commands.some((c) => c.some((a) => a.includes('cron'))) && (j.read(CRON) ?? '') !== '') j.state['cron-read'] = true;
  },
  events: [
    {
      // The timeline, reconstructed by hand: the log gives the when, the
      // cron drop-in gives the what-stayed. Reading the task is the step.
      id: 'timeline',
      condition: (j) => j.state['cron-read'] === true,
      message: (j) => j.t('blue-team-recovery-event-timeline'),
    },
    {
      // Eradication: the persistence is removed, not just the symptom
      // containment already took away.
      id: 'eradicate',
      condition: (j) => !j.exists(CRON),
      message: (j) => j.t('blue-team-recovery-event-eradicate'),
    },
    {
      // Recovery: the services the incident touched are up, verified in
      // person with ss (the machine's own answer, not a hope).
      id: 'recover',
      condition: (j) => {
        const sd = j.state.systemd as { services: Record<string, { state: string }> } | undefined;
        const up = sd ? ['ssh', 'apache2', 'smbd', 'redfort-app'].every((n) => sd.services[n]?.state === 'active') : false;
        return up && ran(j, 'ss');
      },
      message: (j) => j.t('blue-team-recovery-event-recover'),
    },
    {
      // Verification closes the incident: the final scan, on the machine
      // the persistence is gone from.
      id: 'verify',
      condition: (j) => scanned(j) && !j.exists(CRON),
      message: (j) => j.t('blue-team-recovery-event-verify'),
    },
    {
      // The report's structure counts: sections, ranked findings, the
      // evidence named — the shape a handover needs, in any language.
      id: 'document',
      condition: (j) => written(j, 'recovery-report.md') && structured(j, 'recovery-report.md', CRON),
      message: (j) => j.t('blue-team-recovery-event-document'),
    },
    {
      id: 'end',
      condition: (j) => !j.exists(CRON) && scanned(j) && written(j, 'recovery-report.md') && structured(j, 'recovery-report.md', CRON),
      message: (j) => j.t('blue-team-recovery-debrief'),
    },
  ],
};

export const blueTeam = [detection, investigation, containment, hardening, recovery];
