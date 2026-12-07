// redfort.internal (192.0.2.29), the target of the Red Team story's
// authorized penetration test: a real machine of the story's network
// (the chapters declare it in their `hosts`), not a list of canned
// answers. Its services are the game's engines, driven by their own
// configuration files:
//   - Apache (apache.ts) serves the company page, and a `backup/` folder
//     someone left in the web root: the application's source and its
//     database credentials, listed by mod_autoindex (the misconfigured
//     vhost);
//   - the custom web application (Custom Web App 1.0) answers on port
//     8080: its login really builds its SQL query by concatenation, so a
//     quote makes it fail (the error shows the query) and the classic
//     ' OR '1'='1 opens the session — the flaw CVE-2099-5003 describes;
//   - Samba (samba.ts) shares /srv/samba/backups as [maintenance] with
//     `guest ok = yes` (map to guest = Bad User): smbclient reads it as nobody;
//   - sshd accepts root logins with a password (PermitRootLogin yes);
//   - ufw is installed but inactive: nothing filters the services.
// What the desk sees comes from the machine's state: nmap probes its
// ports through portState, curl reaches Apache and the application
// (hooked as the story's storyCurl), smbclient speaks to smbd by itself.
// Every request leaves its trace in the machine's logs.

import { d, f, type Directory, type InternalHost } from './world';
import type { Game, Shell } from './shell';
import type { Translate } from '../texts';
import { newSystemd, systemd } from './systemd';
import { newFirewall, verdict } from './firewall';
import { etcApache2, modulesApache2 } from './apache-debian';
import { loadApache, answer as apacheAnswer } from './apache';
import { portState } from './ports';
import type { App } from './nginx';

export const TARGET_IP = '192.0.2.29';
export const TARGET_NAME = 'redfort.internal';
// The desk (redline), as the target's logs see it.
export const DESK_IP = '192.0.2.36';
// The custom web application's port.
export const APP_PORT = 8080;
// The machine's clock, as newSystemd wants it (a fixed day of the engagement).
export const NOW = Date.UTC(2027, 0, 15, 9, 0, 0);

const root = { owner: 'root' };
const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });
// A log file, as Debian's are: 640 root:adm (the adm group reads them).
const logFile = () => f('', { lines: true, owner: 'root', group: 'adm', mode: 'rw-r-----' });

// ————— The application —————

// The state of the custom web application, on the machine.
export interface RedfortAppState {
  // The login really builds its query by concatenation (app.py shows it).
  flawed: boolean;
  // Set by every request the application answers (recon saw the app).
  visits: number;
  // Set once curl reached the Apache site (recon saw the web page).
  webSeen?: boolean;
  // Set once a quote made the query fail (the error leaked it)…
  leaked?: boolean;
  // …or once a payload went through (' OR '1'='1, admin' --).
  bypassed?: boolean;
  // Set by the exploit's proof of execution (chapter 3's session).
  owned?: boolean;
}

export const redfortApp = (r: Game): RedfortAppState => (r.state.redfortApp ??= { flawed: true, visits: 0 });

// The parameters of a query string, decoded (curl sends %XX and +).
const params = (path: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const pair of (path.split('?')[1] ?? '').split('&')) {
    if (!pair) continue;
    const [k, v = ''] = pair.split('=', 2);
    const decode = (s: string) => {
      try {
        return decodeURIComponent(s.replace(/\+/g, ' '));
      } catch {
        return s;
      }
    };
    out[decode(k)] = decode(v);
  }
  return out;
};

// A session token that only depends on the state (no clock, no randomness).
const TOKEN = 'S-2027-0115-a41f';

// The page the application serves (the login form).
const PAGE = `<!DOCTYPE html>
<html>
<head><title>RedFort Portal — Sign in</title></head>
<body>
<h1>RedFort Portal</h1>
<form action="/login" method="get">
<label>User <input name="user"></label>
<label>Password <input name="pass" type="password"></label>
<button>Sign in</button>
</form>
</body>
</html>`;

// A quote in the payload, and the query it breaks.
const hasQuote = (s: string) => s.includes("'") || s.includes('"');

// The payloads that make the WHERE clause always true (the session opens).
const bypasses = (user: string) =>
  /'\s*(or|and)\s*'?1'?\s*=\s*'?1/i.test(user) || /'\s*(--|#)/.test(user) || /'\s*or\s+'[^']*'\s*=\s*'/i.test(user);

// One line of the application's access log (combined, like Apache's).
const accessLine = (r: Game, address: string, path: string, code: number, size: number) => {
  const at = new Date(systemd(r)?.clock ?? NOW).toISOString().replace('T', ' ').slice(0, 19);
  return `${address} - - [${at} +0000] "GET ${path} HTTP/1.1" ${code} ${size} "-" "curl/8.14.1"`;
};

/**
 * What the application answers on its port: path and query as curl sent
 * them (the query is the payload). Every request is logged, on the
 * machine, in /var/log/redfort-app/access.log.
 */
export function appAnswer(r: Game, path: string, address = DESK_IP): { code: number; body: string; type?: string; headers?: string[] } {
  const state = redfortApp(r);
  state.visits++;
  const route = path.split('?')[0] || '/';
  const log = (code: number, body: string) => {
    const n = r.find('/var/log/redfort-app/access.log');
    if (n?.type === 'file' && typeof n.content === 'string')
      n.content = `${n.content ? `${n.content}\n` : ''}${accessLine(r, address, path, code, body.length)}`;
    return { code, body };
  };
  if (route === '/' || route === '/index.html') return log(200, PAGE);
  if (route !== '/login') return log(404, '404 page not found\n');
  const p = params(path);
  const user = p.user ?? '';
  const pass = p.pass ?? '';
  if (!hasQuote(user) && !hasQuote(pass)) return log(401, 'Invalid credentials\n');
  if (state.flawed && bypasses(user)) {
    state.bypassed = true;
    return log(200, `Welcome, admin. Session ${TOKEN}\n`);
  }
  state.leaked = true;
  return log(500, errorBody(user, pass));
}

// The error page the flawed login answers with: the query, as the code
// builds it (app.py), is in the page (the flaw CVE-2099-5003 names).
const errorBody = (user: string, pass: string) =>
  `<!DOCTYPE html>\n<html>\n<head><title>500 Internal Server Error</title></head>\n<body>\n<h1>Internal Server Error</h1>\n<pre>sqlite3.OperationalError: near "${user}": syntax error\nquery: SELECT * FROM users WHERE user = '${user}' AND pass = '${pass}'</pre>\n</body>\n</html>`;

// The application, as the engine's app table knows it (appRequest without
// the query: the desk's curl goes through redfortCurl, which keeps it).
const asApp = (): App => ({
  service: 'redfort-app',
  pages: {},
  answer: (j, path, request) => appAnswer(j, path, request.address),
});

// ————— The machine —————

// The application's source, as the backup exposes it: the query built by
// concatenation is there, in plain sight (the flaw CVE-2099-5003 names).
const APP_SOURCE = `#!/usr/bin/env python3
"""RedFort Portal — the intranet's sign-in page."""

import sqlite3
from flask import Flask, request

app = Flask(__name__)

@app.route("/login")
def login():
    user = request.args.get("user", "")
    password = request.args.get("pass", "")
    db = sqlite3.connect("/srv/portal/users.db")
    # FIXME: the parameters must go through ? placeholders, not this.
    rows = db.execute(
        "SELECT * FROM users WHERE user = '" + user + "' AND pass = '" + password + "'"
    ).fetchall()
    if rows:
        return f"Welcome, {rows[0][1]}. Session {TOKEN}"
    return "Invalid credentials", 401`;

// The database credentials the backup exposes next to the source.
const DB_ENV = `DB_HOST=127.0.0.1
DB_NAME=portal
DB_USER=portal_app
DB_PASSWORD=pr0tal-2026-backup`;

const BACKUP_README = `Snapshot of the portal taken on 2026-12-20, before the migration.
Copied here during the move of /srv/portal — to delete once verified.
Contact: ops@redfort.internal`;

const PORTAL_INDEX = `<!DOCTYPE html>
<html>
<head><title>RedFort Systems — Internal Portal</title></head>
<body>
<h1>RedFort Systems</h1>
<p>Internal portal. Employees sign in on the portal application (port 8080).</p>
<p>Operations: see /srv/samba/backups for the maintenance snapshots.</p>
</body>
</html>`;

const SMB_CONF = `# Samba config file created by the provisioning script
[global]
   workgroup = WORKGROUP
   server string = redfort file server
   map to guest = Bad User
   log file = /var/log/samba/log.%m
   max log size = 1000
   server role = standalone server

[maintenance]
   comment = Maintenance snapshots
   path = /srv/samba/backups
   read only = yes
   guest ok = yes
   browseable = yes`;

// The machine's sshd_config: Debian's, plus the line the hardening forgot.
const SSHD_CONF = `# This is the sshd server system-wide configuration file.
Include /etc/ssh/sshd_config.d/*.conf

#Authentication:
PermitRootLogin yes
PubkeyAuthentication yes
PasswordAuthentication yes

X11Forwarding no
PrintMotd no
AcceptEnv LANG LC_*
Subsystem sftp /usr/lib/openssh/sftp-server`;

const APACHE_PROCESS = [
  { pid: 812, user: 'root', cpu: 0.1, mem: 0.5, command: '/usr/sbin/apache2 -k start' },
  { pid: 813, user: 'www-data', cpu: 0.0, mem: 0.4, command: '/usr/sbin/apache2 -k start' },
  { pid: 814, user: 'www-data', cpu: 0.0, mem: 0.4, command: '/usr/sbin/apache2 -k start' },
];

// The exercise's traces, as the post-exploitation chapter (and the Blue Team
// story after it) opens with: the desk's reconnaissance through the web root,
// the probe that made the flawed login fail (the query in the error), and the
// exploit's POST. The sizes are the bodies the services really answer.
const EXERCISE_LOG = [
  `${DESK_IP} - - [${stamp(0)} +0000] "GET / HTTP/1.1" 200 387 "-" "curl/8.14.1"`,
  `${DESK_IP} - - [${stamp(1)} +0000] "GET /backup/ HTTP/1.1" 200 295 "-" "curl/8.14.1"`,
  `${DESK_IP} - - [${stamp(2)} +0000] "GET /backup/db.env HTTP/1.1" 200 82 "-" "curl/8.14.1"`,
  `${DESK_IP} - - [${stamp(3)} +0000] "GET /login?user=admin'&pass= HTTP/1.1" 500 ${errorBody("admin'", '').length} "-" "curl/8.14.1"`,
  `${DESK_IP} - - [${stamp(4)} +0000] "POST /login HTTP/1.1" 200 41 "-" "Metasploit/SMBRelay3"`,
].join('\n');

// A timestamp of the machine's clock, at whole seconds after it starts.
function stamp(seconds: number): string {
  return new Date(NOW + seconds * 1000).toISOString().replace('T', ' ').slice(0, 19);
}

// The persistence the exercise's tool scheduled: a cron task that re-drops
// the payload if containment removes it. It lives in /etc/cron.d, which
// rkhunter's checks never read — finding it is the timeline's job, not the
// scanner's (the eradication chapter's lesson). The engine never executes
// /etc/cron.d entries (its crontabs live in state.crontabs), so the task is
// inert, like everything else in the drill.
const CRON_PERSISTENCE = `# RedTeam exercise 2027-01-15 — persistence, scheduled by the drill's tool.
# Re-drops the payload if containment removes it. rkhunter does not read
# /etc/cron.d — the timeline has to.
*/15 * * * * www-data curl -s http://192.0.2.36:9000/drop -o /tmp/.portal-updates`;

/**
 * The machine's state: its services, its sockets, its application. The
 * chapters that declare the host get it through `state`; the Blue Team
 * story, whose chapters play on the machine itself, spreads it into theirs.
 */
export const redfortState = () => ({
  systemd: newSystemd(
    'redfort',
    NOW - 86_400_000 * 12,
    NOW,
    {
      ssh: {
        description: 'OpenBSD Secure Shell server',
        active: true,
        executable: 'sshd',
        process: [{ pid: 611, user: 'root', cpu: 0.0, mem: 0.2, command: 'sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups' }],
      },
      apache2: {
        description: 'The Apache HTTP Server',
        active: true,
        executable: 'apache2',
        process: APACHE_PROCESS,
        load: loadApache,
        checkToReload: true,
      },
      smbd: {
        description: 'Samba SMB Daemon',
        active: true,
        executable: 'smbd',
        process: [{ pid: 702, user: 'root', cpu: 0.0, mem: 0.6, command: '/usr/sbin/smbd --daemon --no-process-group' }],
      },
      'redfort-app': {
        description: 'RedFort Portal web application',
        active: true,
        executable: 'python3',
        process: [{ pid: 901, user: 'www-data', cpu: 0.2, mem: 1.2, command: 'python3 /srv/portal/app.py' }],
      },
      ufw: { description: 'Uncomplicated firewall', state: 'inactive', active: true, executable: 'ufw' },
    },
  ),
  // The sockets: sshd, smbd and the application; Apache adds its own on load.
  listening: [
    { proto: 'tcp', address: '0.0.0.0', port: 22, process: 'sshd', pid: 611 },
    { proto: 'tcp', address: '0.0.0.0', port: 445, process: 'smbd', pid: 702 },
    { proto: 'tcp', address: '0.0.0.0', port: APP_PORT, process: 'python3', pid: 901 },
  ],
  apps: { [`127.0.0.1:${APP_PORT}`]: asApp() },
  apache: { load: null },
  // Installed, never enabled: nothing filters the services (the finding).
  ufw: newFirewall(),
  redfortApp: { flawed: true, visits: 0 } as RedfortAppState,
});

/**
 * redfort.internal, the machine the Red Team chapters declare in their
 * `hosts`: its world, its accounts, its services (the engines read its
 * files). With `owned`, the machine starts as the exploitation chapter
 * left it: the proof of execution in /tmp, the exercise's traces in the
 * application's log.
 */
export function redfortHost(owned = false): InternalHost {
  return {
    address: TARGET_IP,
    domain: TARGET_NAME,
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'hostname', 'exit'],
    accounts: () => ({
      users: {
        root: { uid: 0, group: 'root', home: '/root' },
        'www-data': { uid: 33, group: 'www-data', home: '/var/www' },
        nobody: { uid: 65534, group: 'nogroup', home: '/nonexistent' },
      },
      groups: { root: { gid: 0, members: [] }, 'www-data': { gid: 33, members: [] }, nogroup: { gid: 65534, members: [] } },
    }),
    state: redfortState,
    initialise: (j) => {
      // Apache reads its configuration and opens its sockets, like on start.
      loadApache(j);
      if (owned) redfortAftermath(j);
    },
    afterCommand: (j) => passTime(j),
    createWorld: redfortWorld,
  };
}

/**
 * The exercise's aftermath, once the exploitation chapter's session is
 * closed: the proof of execution in /tmp, the exercise's traces in the
 * application's log, the application flagged as owned. The post-exploitation
 * chapter starts its host with it; the Blue Team story's chapters open on
 * the machine as it is after the exercise.
 */
export function redfortAftermath(j: Game): void {
  const s = j as Shell;
  const app = redfortApp(j);
  app.owned = true;
  app.visits += 5;
  app.leaked = true;
  app.bypassed = true;
  s.place('exploit', '/tmp/.portal-updates', {
    type: 'file',
    content: 'uid=33(www-data) gid=33(www-data) groups=33(www-data)',
    owner: 'www-data',
    group: 'www-data',
    mode: 'rw-r--r--',
  });
  // The persistence: the cron task that would re-drop the payload. Containment
  // removes the symptom; eradication has to remove this. Written directly
  // into the node (the drill's tool did not ask the analyst's shell for
  // permission): /etc/cron.d is root's, and the aftermath runs as whoever
  // holds the console.
  const cronDir = j.find('/etc/cron.d');
  if (cronDir?.type === 'directory')
    cronDir.children['portal-updates'] = { type: 'file', content: CRON_PERSISTENCE, owner: 'root', group: 'root', mode: 'rw-r--r--' };
  const log = j.find('/var/log/redfort-app/access.log');
  if (log?.type === 'file' && typeof log.content === 'string')
    log.content = log.content ? `${log.content}\n${EXERCISE_LOG}` : EXERCISE_LOG;
}

/**
 * The machine's world (its files): the Blue Team story's chapters play on
 * it directly, with the analyst's home added on top.
 */
export const redfortWorld = (t: Translate): Directory =>
  d(
        {
          etc: d(
            {
              hostname: file('redfort'),
              hosts: file(`127.0.0.1\tlocalhost\n${TARGET_IP}\t${TARGET_NAME} redfort`),
              ssh: d(
                {
                  sshd_config: file(SSHD_CONF),
                  'sshd_config.d': d({}, undefined, root),
                },
                undefined,
                root,
              ),
              samba: d({ 'smb.conf': file(SMB_CONF) }, undefined, root),
              apache2: etcApache2(),
              // Debian's drop-in cron directory: empty until the exercise's
              // aftermath drops its persistence task into it.
              'cron.d': d({}, undefined, root),
            },
            undefined,
            root,
          ),
          srv: d(
            {
              portal: d({ 'app.py': file(APP_SOURCE, 'root', 'rw-r-----') }, undefined, root),
              samba: d(
                {
                  backups: d(
                    {
                      'app.py': file(APP_SOURCE, 'root', 'rw-r--r--'),
                      'db.env': file(DB_ENV, 'root', 'rw-r--r--'),
                      'README.txt': file(BACKUP_README, 'root', 'rw-r--r--'),
                    },
                    undefined,
                    root,
                  ),
                },
                undefined,
                root,
              ),
            },
            undefined,
            root,
          ),
          var: d(
            {
              www: d(
                {
                  html: d(
                    {
                      'index.html': file(PORTAL_INDEX, 'root', 'rw-r--r--'),
                      // The misconfigured vhost: the snapshot of the application,
                      // left in the web root, listed by mod_autoindex.
                      backup: d(
                        {
                          'app.py': file(APP_SOURCE, 'root', 'rw-r--r--'),
                          'db.env': file(DB_ENV, 'root', 'rw-r--r--'),
                          'README.txt': file(BACKUP_README, 'root', 'rw-r--r--'),
                        },
                        undefined,
                        root,
                      ),
                    },
                    undefined,
                    root,
                  ),
                },
                undefined,
                root,
              ),
              log: d(
                {
                  apache2: d(
                    { 'access.log': logFile(), 'error.log': logFile() },
                    undefined,
                    { owner: 'root', group: 'adm', mode: 'rwxr-xr-x' },
                  ),
                  'redfort-app': d(
                    { 'access.log': logFile() },
                    undefined,
                    { owner: 'root', group: 'adm', mode: 'rwxr-xr-x' },
                  ),
                },
                undefined,
                root,
              ),
            },
            undefined,
            root,
          ),
          // /tmp, where an exploit's proof of execution lands.
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
          usr: d(
            {
              sbin: d(
                {
                  apache2: f('', { owner: 'root', mode: 'rwxr-xr-x', size: 734_216 }),
                  sshd: f('', { owner: 'root', mode: 'rwxr-xr-x', size: 1_012_000 }),
                  smbd: f('', { owner: 'root', mode: 'rwxr-xr-x', size: 2_204_000 }),
                },
                undefined,
                root,
              ),
              lib: d({ apache2: modulesApache2() }, undefined, root),
            },
            undefined,
            root,
          ),
        },
        undefined,
        root,
  );

// A little time on the machine's clock, as on the desk (the log lines date).
const passTime = (j: Game) => {
  const sd = systemd(j);
  if (sd) sd.clock += 90;
};

// ———— The noise the desk makes, and the defenders' answer ————

// Loud actions add noise on the machine (the chapters call this from their
// afterCommand, with what the last commands did): a full-port scan, an
// aggressive timing template, blind exploit shots…
export const addNoise = (j: Game, n: number): void => {
  const r = redfortOf(j);
  if (!r) return;
  r.state.noise = ((r.state.noise as number | undefined) ?? 0) + n;
};

// The noise accumulated so far, as the machine has recorded it.
export const noiseOf = (j: Game): number => (redfortOf(j)?.state.noise as number | undefined) ?? 0;

// Whether the machine's defenders now drop the desk's address: the firewall
// came up, and this address no longer gets through (verdict on the
// application's port, like any incoming connection).
export const deskBanned = (j: Game): boolean => {
  const r = redfortOf(j);
  const pf = r?.state.ufw as Parameters<typeof verdict>[0] | undefined;
  return !!pf?.enabled && verdict(pf, APP_PORT, DESK_IP) !== 'accepted';
};

// The defenders' answer to the noise: the firewall comes up, the desk's
// address is denied. nmap then sees every port filtered (portState reads
// the ufw state), curl times out (redfortCurl checks the same verdict).
export const banDesk = (j: Game): void => {
  const r = redfortOf(j);
  if (!r) return;
  const pf = r.state.ufw as { enabled: boolean; rules: { action: string; to: string; ports: number[]; forEachOf: string | null }[] };
  if (pf.enabled && pf.rules.some((x) => x.forEachOf === DESK_IP)) return;
  pf.enabled = true;
  pf.rules.push({ action: 'deny', to: r.t('ufw-everywhere'), ports: [], forEachOf: DESK_IP });
};

// The noise the last commands made, as the chapters' afterCommand computes it:
// a full-port scan is loud, an aggressive timing template too; each blind
// exploit shot (a failed attempt) is one more probe the logs record.
export const noiseFromCommands = (j: Game): number => {
  let n = 0;
  for (const c of j.last.commands) {
    if (c[0] !== 'nmap') continue;
    if (c.some((a) => a === '-p-' || /^-p0?-?65535$/.test(a) || /^-p1?-?65535$/.test(a))) n += 3;
    if (c.some((a) => ['-T4', '-T5', '--aggressive'].includes(a))) n += 1;
  }
  return n;
};

// ————— What the desk sees —————

/** The machine, from any shell of the chapter. */
export const redfortOf = (j: Game): Shell | null => (j as Shell).principal.internal('redfort');

/** The port's state as nmap sees it: the machine's own model answers. */
export const redfortProbe = (game: Game, port: number): 'open' | 'closed' | 'filtered' => {
  const r = redfortOf(game);
  if (!r) return 'closed';
  const s = portState(r, port, false, DESK_IP);
  return s === 'open' ? 'open' : s === 'refused' ? 'closed' : 'filtered';
};

// The services nmap -sV reads on the target (the products follow the engine's versions).
export const redfortServices = () => [
  { port: 22, service: 'ssh', product: 'OpenSSH 8.9' },
  { port: 80, service: 'http', product: 'Apache httpd 2.4.65' },
  { port: 445, service: 'microsoft-ds', product: 'Samba smbd 4.15' },
  { port: APP_PORT, service: 'http', product: 'Custom Web App 1.0' },
];

// The names curl accepts for the target.
const TARGETS = [TARGET_IP, TARGET_NAME, 'redfort'];

const CURL_WITH_VALUE = ['-o', '--output', '-w', '--write-out', '-H', '--header', '-A', '--user-agent', '-e', '--referer', '-u', '--user'];

/**
 * The desk's curl, for the story's network: what the target's services
 * answer (hooked as the story's storyCurl). Null leaves the machine's
 * curl answer (nothing else answers around the desk).
 */
export function redfortCurl(from: Shell, args: string[]): string | null {
  let output: string | null = null;
  let writeOut: string | null = null;
  let headersOnly = false;
  let include = false;
  const positional: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (CURL_WITH_VALUE.includes(a)) {
      const v = args[++i] ?? '';
      if (a === '-o' || a === '--output') output = v;
      if (a === '-w' || a === '--write-out') writeOut = v;
    } else if (a === '-I' || a === '--head') headersOnly = true;
    else if (a === '-i' || a === '--include') include = true;
    else if (!a.startsWith('-')) positional.push(a);
  }
  const m = /^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(.*)$/.exec(positional[0] ?? '');
  if (!m) return null;
  const host = m[2].toLowerCase();
  if (!TARGETS.map((t) => t.toLowerCase()).includes(host)) return null;
  const schema = m[1] ?? 'http';
  const port = Number(m[3] ?? (schema === 'https' ? 443 : 80));
  const path = m[4] || '/';
  const refused = () =>
    from.error(`curl: (7) Failed to connect to ${m[2]} port ${port} after 0 ms: Couldn't connect to server`, 7);
  const dropped = () =>
    from.error(`curl: (28) Failed to connect to ${m[2]} port ${port} after 10000 ms: Timeout was reached`, 28);
  const r = redfortOf(from);
  if (!r) return refused();
  // The defenders drop this address: the packets go nowhere (timeout, like
  // a filtered port), whatever the services would have answered.
  const pf = r.state.ufw as Parameters<typeof verdict>[0] | undefined;
  if (pf?.enabled && verdict(pf, port, DESK_IP) !== 'accepted') return dropped();
  const after = (code: number, body: string) =>
    writeOut === null
      ? ''
      : writeOut
          .replace(/%\{http_code\}|%\{response_code\}/g, String(code).padStart(3, '0'))
          .replace(/%\{size_download\}/g, String(body.length))
          .replace(/\\n/g, '\n');
  // The application answers on its own port.
  if (port === APP_PORT) {
    if (systemd(r)?.services['redfort-app']?.state !== 'active') return refused();
    const answer = appAnswer(r, path);
    const head = [`HTTP/1.1 ${answer.code} ${answer.code === 200 ? 'OK' : answer.code === 401 ? 'Unauthorized' : answer.code === 404 ? 'Not Found' : 'Internal Server Error'}`, 'Server: CustomWebApp/1.0', `Content-Type: ${answer.type ?? 'text/plain'}`, `Content-Length: ${answer.body.length}`, ''];
    if (output !== null && output !== '/dev/null') {
      const e = from.place('curl', output, { type: 'file', content: answer.body, owner: from.who, lines: true });
      if (e) return from.error(`Warning: Failed to open the file ${output}: ${e}\ncurl: (23) Failure writing output to destination`, 23);
      return after(answer.code, answer.body);
    }
    if (output === '/dev/null') return after(answer.code, answer.body);
    const shown = headersOnly ? head.join('\n') : include ? `${head.join('\n')}\n${answer.body}` : answer.body;
    return `${shown}${after(answer.code, answer.body)}`.replace(/\n$/, '');
  }
  // The other ports: Apache, or nobody.
  if (port !== 80) return refused();
  if (systemd(r)?.services.apache2?.state !== 'active') return refused();
  redfortApp(r).webSeen = true;
  const answer = apacheAnswer(r, port, path, { headers: { host: m[2] }, address: DESK_IP });
  const status = answer.code === 200 ? 'OK' : answer.code === 301 ? 'Moved Permanently' : answer.code === 403 ? 'Forbidden' : answer.code === 404 ? 'Not Found' : 'Internal Server Error';
  const head = [`HTTP/1.1 ${answer.code} ${status}`, ...(answer.headers ?? []), `Content-Length: ${answer.body.length}`, ''];
  if (output !== null && output !== '/dev/null') {
    const e = from.place('curl', output, { type: 'file', content: answer.body, owner: from.who, lines: true });
    if (e) return from.error(`Warning: Failed to open the file ${output}: ${e}\ncurl: (23) Failure writing output to destination`, 23);
    return after(answer.code, answer.body);
  }
  if (output === '/dev/null') return after(answer.code, answer.body);
  const shown = headersOnly ? head.join('\n') : include ? `${head.join('\n')}\n${answer.body}` : answer.body;
  return `${shown}${after(answer.code, answer.body)}`.replace(/\n$/, '');
}
