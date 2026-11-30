#!/usr/bin/env node
// Records what the real tools answer to the command lines of
// tests/differential/cases.json, run in the small tree of
// tests/differential/fixture.json, into tests/differential/expected/*.txt.
// tests/differential.test.ts then compares the game's answers with these
// snapshots, so CI needs none of the host's tools.
//
//   sudo npm run differential:record             # every case
//   sudo npm run differential:record -- grep-o   # some cases
//
// Needs: root (it rebuilds /home/you for each case and runs the line as the
// account `you`, created if missing), faketime (the line runs at the game's
// "now", 2027-01-01 00:00 UTC), script(1), bash and GNU tools. Run it on a Debian 13
// machine (or container) if you can: the snapshots' header names the system
// and versions they came from. Everything runs with LANG=C, TZ=UTC.
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, readFileSync, symlinkSync, chownSync, chmodSync, utimesSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = join(here, '..', 'tests', 'differential');
const fixture = JSON.parse(readFileSync(join(base, 'fixture.json'), 'utf8'));
const cases = JSON.parse(readFileSync(join(base, 'cases.json'), 'utf8'));
const HOME = '/home/you';
const NOW = fixture.now.replace('T', ' ').replace(/Z$/, '');

const fail = (message) => {
  console.error(`differential-record: ${message}`);
  process.exit(1);
};
if (process.getuid?.() !== 0) fail('run me as root (I rebuild /home/you and run the lines as the account you)');
if (spawnSync('faketime', ['--version']).error) fail('faketime is missing (apt-get install faketime)');
if (spawnSync('id', ['you']).status !== 0) execFileSync('useradd', ['-M', '-d', HOME, '-s', '/bin/bash', 'you']);
const uid = (name) => Number(execFileSync('id', ['-u', name]).toString());
const gid = (name) => Number(execFileSync('id', ['-g', name]).toString());

const contentOf = (e) => (e.repeat ? e.repeat.text.repeat(e.repeat.times) : (e.content ?? ''));

function build() {
  rmSync(HOME, { recursive: true, force: true });
  mkdirSync(HOME, { mode: 0o755 });
  chmodSync(HOME, 0o755);
  chownSync(HOME, uid('you'), gid('you'));
  const dirs = [HOME];
  for (const e of fixture.entries) {
    const p = join(HOME, e.path);
    const owner = e.owner ?? 'you';
    if (e.link) {
      symlinkSync(e.link, p);
      execFileSync('chown', ['-h', `${owner}:${owner}`, p]);
      continue;
    }
    if (e.type === 'dir') {
      mkdirSync(p);
      dirs.push(p);
    } else writeFileSync(p, contentOf(e));
    chmodSync(p, parseInt(e.mode ?? (e.type === 'dir' ? '755' : '644'), 8));
    chownSync(p, uid(owner), gid(owner));
    if (e.mtime) utimesSync(p, new Date(e.mtime), new Date(e.mtime));
  }
  // Directories (and the link) are as new as the game's now; deepest first.
  const now = new Date(fixture.now);
  for (const d of dirs.reverse()) utimesSync(d, now, now);
  execFileSync('touch', ['-h', '-d', fixture.now, join(HOME, 'link')]);
}

const ENV = {
  LANG: 'C',
  LC_ALL: 'C',
  TZ: 'UTC',
  HOME,
  USER: 'you',
  LOGNAME: 'you',
  SHELL: '/bin/bash',
  PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
  TERM: 'dumb',
};

// The line, its output and errors apart; or, on a terminal (a pseudo-tty of
// 80 columns made by script(1), as the game's screen is one), what the
// screen shows, errors and output in the order they were written.
function run(line, terminal) {
  build();
  const script = `cd ${HOME}\numask 022\n${terminal ? 'stty cols 80 rows 24\n' : ''}${line}\n`;
  // NO_FAKE_STAT: faketime moves the clock, not the files' dates.
  const env = Object.entries({ ...ENV, NO_FAKE_STAT: '1', DIFF_SCRIPT: script }).map(([k, v]) => `${k}=${v}`);
  const command = terminal
    ? ['script', '-qec', 'bash --norc --noprofile -c "$DIFF_SCRIPT"', '/dev/null']
    : ['bash', '--norc', '--noprofile', '-c', script];
  const r = spawnSync('runuser', ['-u', 'you', '--', 'env', '-i', ...env, 'faketime', NOW, ...command], {
    cwd: '/',
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (r.error) throw r.error;
  const stdout = terminal ? r.stdout.replace(/\r\n/g, '\n') : r.stdout;
  return { stdout, stderr: r.stderr, status: r.status };
}

const section = (name, text) => {
  if (text === '') return `=== ${name}\n`;
  return text.endsWith('\n') ? `=== ${name}\n${text}` : `=== ${name} (no final newline)\n${text}\n`;
};

const versions = () => {
  const os = /^PRETTY_NAME="?([^"\n]*)/m.exec(readFileSync('/etc/os-release', 'utf8'))?.[1] ?? '?';
  const v = (cmd) => spawnSync(cmd, ['--version'], { encoding: 'utf8' }).stdout.split('\n')[0];
  return `${os}; ${['ls', 'grep', 'find', 'tar', 'sed', 'bash'].map(v).join('; ')}`;
};

const wanted = process.argv.slice(2);
const out = join(base, 'expected');
mkdirSync(out, { recursive: true });
const header = versions();
let count = 0;
for (const [id, line] of cases) {
  if (wanted.length && !wanted.includes(id)) continue;
  const apart = run(line, false);
  const together = run(line, true);
  const text = [
    `# ${header}`,
    `line: ${line}`,
    `status: ${apart.status}`,
    section('stdout', apart.stdout) + section('stderr', apart.stderr) + section('terminal', together.stdout),
  ].join('\n');
  writeFileSync(join(out, `${id}.txt`), text);
  count++;
}
// Snapshots of cases that are gone.
if (!wanted.length) for (const f of readdirSync(out)) if (!cases.some(([id]) => `${id}.txt` === f)) rmSync(join(out, f));
rmSync(HOME, { recursive: true, force: true });
console.log(`differential-record: ${count} case(s) recorded in ${out}${existsSync(out) ? '' : ' (missing?)'}`);
