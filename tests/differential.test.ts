// Differential test: the game's everyday commands against the real tools.
// The same small tree (tests/differential/fixture.json) is built in a game
// Shell and, by scripts/differential-record.mjs, on a real system, where the
// lines of tests/differential/cases.json ran (LANG=C, TZ=UTC, at the game's
// "now") and left what they wrote in tests/differential/expected/*.txt. Here
// each line runs in a fresh game and its screen (errors and output), and its
// exit code ($?), are compared with the snapshot.
//
// The game's terminal shows a command's errors before its output, where a
// real terminal interleaves them as they are written: the screen matches if
// it is the real one, or the real errors then the real output.
//
// tests/differential/accepted.json lists the deliberate differences (each in
// docs/SCENARIOS.md's table of differences): those cases must still differ,
// so the list stays honest when the game changes.
//
// Re-record after changing a case or the fixture: sudo npm run differential:record
// A report of every mismatch: DIFFERENTIAL_REPORT=/tmp/report.txt npx vitest run tests/differential.test.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Shell } from '../src/engine/shell';
import { d, f, type Chapter, type Directory, type Node } from '../src/engine/world';

const base = join(__dirname, 'differential');
interface Entry {
  path: string;
  type?: 'dir';
  link?: string;
  owner?: string;
  mode?: string;
  mtime?: string;
  content?: string;
  repeat?: { text: string; times: number };
}
const fixture: { now: string; entries: Entry[] } = JSON.parse(readFileSync(join(base, 'fixture.json'), 'utf8'));
interface CaseOptions {
  order?: 'lines';
}
const cases: [string, string, CaseOptions?][] = JSON.parse(readFileSync(join(base, 'cases.json'), 'utf8'));
// An accepted difference; `except`: the game's screen, once that difference is
// taken out, must be the real one (nothing else may differ).
const accepted: Record<string, { reason: string; except?: keyof typeof EXCEPT }> = JSON.parse(readFileSync(join(base, 'accepted.json'), 'utf8'));
const EXCEPT = {
  // ls's / after a place (it may widen a column: the spaces are squeezed).
  slash: (s: string) =>
    s
      .replace(/([^\s/])\/(?= |$)/gm, '$1')
      .split('\n')
      .map((l) => l.replace(/ +/g, ' ').trimEnd())
      .join('\n'),
  // grep's "(no line contains …)": the real grep prints nothing.
  'grep-nothing': (s: string) =>
    s
      .split('\n')
      .filter((l) => !/^\(no line contains ".*"\)$/.test(l))
      .join('\n'),
};

// 755 → rwxr-xr-x
const symbolic = (octal: string) =>
  [...octal].map((c) => ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'][Number(c)]).join('');

function world(): Directory {
  const home = d({}, undefined, { owner: 'you', group: 'you' });
  const at = (path: string): Directory => {
    let place = home;
    for (const part of path.split('/').slice(0, -1)) place = place.children[part] as Directory;
    return place;
  };
  for (const e of fixture.entries) {
    const name = e.path.split('/').at(-1)!;
    const owner = e.owner ?? 'you';
    const rights = { owner, group: owner, ...(e.mode ? { mode: symbolic(e.mode) } : {}) };
    let node: Node;
    if (e.type === 'dir') node = d({}, undefined, rights);
    else if (e.link) node = f('', { owner, group: owner, link: e.link });
    else {
      const content = e.repeat ? e.repeat.text.repeat(e.repeat.times) : (e.content ?? '');
      node = f(content, { ...rights, lines: true, ...(e.mtime ? { mtime: Date.parse(e.mtime) } : {}) });
    }
    at(e.path).children[name] = node;
  }
  return d({ home: d({ you: home }, undefined, { owner: 'root' }), tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }) }, undefined, { owner: 'root' });
}

const COMMANDS = [
  'ls', 'cat', 'head', 'tail', 'wc', 'grep', 'sort', 'uniq', 'cut', 'tr', 'sed', 'find', 'xargs', 'tar', 'du', 'df',
  'mkdir', 'rmdir', 'rm', 'mv', 'cp', 'touch', 'chmod', 'echo', 'printf', 'test', 'basename', 'dirname', 'true', 'false',
];
const chapter = (): Chapter =>
  ({ id: 'differential-test', number: 1, commands: COMMANDS, home: '/home/you', welcome: 'new', final: '', events: [], createWorld: world }) as unknown as Chapter;

interface Expected {
  status: number;
  stdout: string;
  stderr: string;
  terminal: string;
}
function expected(id: string): Expected {
  const text = readFileSync(join(base, 'expected', `${id}.txt`), 'utf8');
  const status = Number(/^status: (\d+)$/m.exec(text)![1]);
  const sections: Record<string, string> = {};
  const parts = text.split(/^=== /m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf('\n');
    const head = part.slice(0, nl);
    let body = part.slice(nl + 1);
    if (head.endsWith('(no final newline)')) body = body.slice(0, -1);
    sections[head.split(' ')[0]] = body;
  }
  // bash -c names its errors "bash: line N:", an interactive bash "-bash:".
  const fix = (s: string) => s.replace(/^bash: line \d+: /gm, '-bash: ');
  return { status, stdout: fix(sections.stdout), stderr: fix(sections.stderr), terminal: fix(sections.terminal) };
}

// A tab (ls on a terminal aligns its columns with them, cat -A, du…), as the screen shows it: up to the next multiple of 8.
function expandTabs(text: string): string {
  return text
    .split('\n')
    .map((l) => {
      let out = '';
      for (const c of l) out += c === '\t' ? ' '.repeat(8 - (out.length % 8)) : c;
      return out;
    })
    .join('\n');
}

// The game's screen has no final newline; a real output's last one goes.
const screen = (s: string) => s.replace(/\n$/, '');
// find, grep -r, tar and cp -r walk a directory in its own order on a real
// system, by name in the game (docs/SCENARIOS.md, find and grep): the lines
// are compared sorted for those cases.
const sorted = (s: string) => s.split('\n').sort().join('\n');

function play(line: string): { screen: string; status: number } {
  const s = new Shell(chapter(), 'en');
  s.colours = false;
  const out = s.execute(line) ?? '';
  return { screen: out, status: s.lastStatus };
}

type Verdict = 'identical' | 'order' | 'different';
function verdict(id: string, line: string, options: CaseOptions) {
  const want = expected(id);
  const got = play(line);
  // Tabs as the screen shows them (8 columns apart), in both.
  const norm = options.order === 'lines' ? (s: string) => sorted(expandTabs(s)) : expandTabs;
  const real = screen(want.terminal);
  const errorsFirst = [screen(want.stderr), screen(want.stdout)].filter(Boolean).join('\n');
  const v: Verdict =
    got.status !== want.status ? 'different' : norm(got.screen) === norm(real) ? 'identical' : norm(got.screen) === norm(errorsFirst) ? 'order' : 'different';
  return { v, want, got, real };
}

const results = cases.map(([id, line, options = {}]) => ({ id, line, ...verdict(id, line, options) }));

if (process.env.DIFFERENTIAL_REPORT) {
  const count = (v: Verdict) => results.filter((r) => r.v === v).length;
  const lines = [
    `identical: ${count('identical')}, errors before output only: ${count('order')}, different: ${count('different')} (accepted: ${Object.keys(accepted).length})`,
    `errors before output: ${results.filter((r) => r.v === 'order').map((r) => r.id).join(', ')}`,
    '',
  ];
  for (const r of results.filter((x) => x.v === 'different')) {
    lines.push(`### ${r.id}${accepted[r.id] ? ` (accepted: ${accepted[r.id].reason})` : ''}: ${r.line}`);
    lines.push(`status: game ${r.got.status}, real ${r.want.status}`);
    lines.push('--- game', r.got.screen, '--- real', r.real, '');
  }
  writeFileSync(process.env.DIFFERENTIAL_REPORT, lines.join('\n'));
}

describe('differential: the game against the real tools', () => {
  for (const r of results) {
    const a = accepted[r.id];
    if (a) {
      it(`${r.id}: ${r.line} (accepted difference: ${a.reason})`, () => {
        expect(r.v, 'this case now matches: remove it from tests/differential/accepted.json').toBe('different');
        if (a.except) expect({ screen: EXCEPT[a.except](expandTabs(r.got.screen)), status: r.got.status }).toEqual({ screen: EXCEPT[a.except](expandTabs(r.real)), status: r.want.status });
      });
      continue;
    }
    it(`${r.id}: ${r.line}`, () => {
      expect({ screen: r.got.screen, status: r.got.status }).toEqual({ screen: r.v === 'different' ? r.real : r.got.screen, status: r.want.status });
    });
  }
  it('every accepted difference is a case', () => {
    expect(Object.keys(accepted).filter((id) => !cases.some(([c]) => c === id))).toEqual([]);
  });
});

// The messages corrected from these cases, in the other languages (coreutils' and tar's catalogues).
describe('differential: the corrected messages in French, Spanish and German', () => {
  const run = (language: 'fr' | 'es' | 'de', line: string) => {
    const s = new Shell(chapter(), language);
    s.colours = false;
    return { out: s.execute(line) ?? '', status: s.lastStatus };
  };
  it('head, sort, touch, mkdir, cp, chmod, wc, tar, df', () => {
    expect(run('fr', 'head nope').out).toBe("head: impossible d'ouvrir 'nope' en lecture: Aucun fichier ou dossier de ce nom");
    expect(run('fr', 'sort nope')).toEqual({ out: 'sort: impossible de lire: nope: Aucun fichier ou dossier de ce nom', status: 2 });
    expect(run('fr', 'touch nodir/x').out).toBe("touch: impossible de faire un touch 'nodir/x': Aucun fichier ou dossier de ce nom");
    expect(run('fr', 'mkdir x/y').out).toBe("mkdir: impossible de créer le répertoire 'x/y': Aucun fichier ou dossier de ce nom");
    expect(run('fr', 'cp notes.txt').out).toBe("cp: opérande de fichier cible manquant après 'notes.txt'\nSaisissez « cp --help » pour plus d'informations.");
    expect(run('fr', 'chmod 644').out).toBe("chmod: opérande manquant après '644'\nSaisissez « chmod --help » pour plus d'informations.");
    expect(run('de', 'wc -l notes.txt fruits.txt').out).toBe(' 6 notes.txt\n 7 fruits.txt\n13 insgesamt');
    expect(run('es', 'tar tzf nope.tgz')).toEqual({
      out: 'tar (child): nope.tgz: No se puede efectuar open: No existe el fichero o el directorio\ntar (child): Error is not recoverable: exiting now\ntar: Child returned status 2\ntar: Error is not recoverable: exiting now',
      status: 2,
    });
    expect(run('fr', "df | head -1 | tr -s ' '").out).toBe('Sys. de fichiers blocs de 1K Utilisé Disponible Uti% Monté sur');
  });
});
