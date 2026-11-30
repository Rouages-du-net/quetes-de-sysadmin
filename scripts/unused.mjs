// An index of dead weight (npm run unused): writes docs/UNUSED.md, the texts,
// exports, files, manual pages, commands, CSS classes and public files that
// nothing seems to use. It removes nothing: the list is for the owner to read
// and decide (something unused today may be kept for a story to come). Each
// section of the report says how it was computed and its known false
// positives. Not part of npm test: a heuristic, not a rule.
//
//   npm run unused

import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, basename, extname } from 'node:path';
import ts from 'typescript';
import { FluentParser } from '@fluent/syntax';
import { createServer } from 'vite';
import { qdsTexts } from '../src/texts/plugin.mjs';
import { versionDefine } from '../src/version.mjs';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '..');
const OUT = 'docs/UNUSED.md';
const rel = (p) => relative(ROOT, p).split('\\').join('/');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

function walk(dir, keep = () => true) {
  const out = [];
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return out;
  for (const name of readdirSync(abs)) {
    const p = join(dir, name);
    if (statSync(join(ROOT, p)).isDirectory()) out.push(...walk(p, keep));
    else if (keep(p)) out.push(p.split('\\').join('/'));
  }
  return out.sort();
}

const CODE = /\.(ts|mjs|js|astro)$/;
const srcFiles = walk('src', (p) => CODE.test(p));
const testFiles = walk('tests', (p) => CODE.test(p));
const scriptFiles = walk('scripts', (p) => CODE.test(p)).filter((p) => p !== 'scripts/unused.mjs');
const configFiles = ['astro.config.mjs', 'vite.integration.config.ts', 'vitest.config.ts'].filter((p) => existsSync(join(ROOT, p)));
const lineOf = (text, offset) => text.slice(0, offset).split('\n').length;

// ---------------------------------------------------------------------------
// The code's string literals and dynamic patterns (TypeScript's parser).

// An .astro file: its frontmatter and <script>s are TypeScript; its markup is
// read as quoted strings and {…} expressions.
function codeParts(file) {
  const text = read(file);
  if (!file.endsWith('.astro')) return { code: [text], markup: '' };
  const code = [];
  let markup = text;
  const front = /^---\n([\s\S]*?)\n---/.exec(text);
  if (front) {
    code.push(front[1]);
    markup = text.slice(front[0].length);
  }
  for (const m of markup.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) code.push(m[1]);
  for (const m of markup.matchAll(/\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g)) code.push(m[1]);
  return { code, markup };
}

const parse = (name, text) => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, name.endsWith('.ts') || name.endsWith('.astro') ? ts.ScriptKind.TS : ts.ScriptKind.JS);

// For one file: exact literals, and patterns (a template literal's fixed parts
// around its ${…}, a literal that ends in "-": the start of a key).
function literalsOf(file) {
  const literals = [];
  const patterns = [];
  const { code, markup } = codeParts(file);
  const text = read(file);
  for (const part of code) {
    const base = text.indexOf(part);
    const sf = parse(file, part);
    const at = (node) => lineOf(text, Math.max(0, base) + node.getStart(sf));
    const visit = (node) => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        literals.push(node.text);
        if (/^[A-Za-z][\w.-]*-$/.test(node.text)) patterns.push({ fixed: [node.text, ''], line: at(node) });
      } else if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node) || ts.isMethodDeclaration(node) || ts.isPropertySignature(node)) && ts.isIdentifier(node.name)) {
        // An object's key is a name too: the world's places (Beach: d(…)), a table's commands.
        literals.push(node.name.text);
      } else if (ts.isTemplateExpression(node)) {
        const fixed = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
        patterns.push({ fixed, line: at(node) });
        for (const f of fixed) literals.push(f);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  for (const m of markup.matchAll(/(["'`])([^"'`\n]*)\1/g)) literals.push(m[2]);
  return { literals, patterns: patterns.map((p) => ({ ...p, file })) };
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A pattern is kept when its fixed text says something (at least four
// characters with a letter): `${a}-${b}` or `i${n}` would match anything.
function compile(p) {
  const fixed = p.fixed.join('');
  if (fixed.replace(/[^A-Za-z]/g, '').length < 3 || fixed.length < 4) return null;
  const source = '^' + p.fixed.map(escape).join('[\\w.-]+') + '(\\..+)?$';
  return { ...p, shown: p.fixed.join('${…}'), regex: new RegExp(source) };
}

function gather(files) {
  const literals = new Set();
  const words = new Set();
  const patterns = [];
  for (const f of files) {
    const { literals: ls, patterns: ps } = literalsOf(f);
    for (const l of ls) {
      literals.add(l);
      for (const w of l.split(/[\s/,:;=()[\]{}<>"'`|]+/)) if (w) words.add(w);
    }
    patterns.push(...ps);
  }
  return { literals, words, patterns };
}

const SRC = gather(srcFiles);
const OTHERS = gather([...testFiles, ...scriptFiles, ...configFiles]);
const keptPatterns = SRC.patterns.map(compile).filter(Boolean);
const genericPatterns = SRC.patterns.length - keptPatterns.length;
// A template literal's path segments, for the names of places and files
// (`${base}/scans/register_${n}.png` gives register_${…}.png).
const segmentPatterns = SRC.patterns
  .flatMap((p) => p.fixed.join('\0').split('/').filter((seg) => seg.includes('\0')).map((seg) => ({ ...p, fixed: seg.split('\0') })))
  .map(compile)
  .filter(Boolean)
  .map((p) => ({ ...p, regex: new RegExp(p.regex.source.replace(/\(\\\.\.\+\)\?\$$/, '$')) }));
// A literal that a function completes with "-…" (sectionsMd(j, text, 'follow-up-section', …)).
const prefixLiterals = [...SRC.literals].filter((l) => /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/.test(l) && l.length >= 6);

// ---------------------------------------------------------------------------
// The engine, loaded as the tests load it: the command table, the stories.

const server = await createServer({
  configFile: false,
  root: ROOT,
  plugins: [qdsTexts()],
  define: { ...versionDefine(), __QDS_EMBED__: 'false' },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});
let COMMANDS, PAGES, STORIES, EVERYDAY, COMPANIONS, desk;
try {
  ({ COMMANDS } = await server.ssrLoadModule('/src/engine/commands/index.ts'));
  ({ PAGES } = await server.ssrLoadModule('/src/engine/commands/pages.ts'));
  ({ STORIES } = await server.ssrLoadModule('/src/engine/chapters/index.ts'));
  ({ EVERYDAY } = await server.ssrLoadModule('/src/engine/availability.ts'));
  ({ COMPANIONS } = await server.ssrLoadModule('/src/engine/shell.ts'));
  ({ workstation: desk } = await server.ssrLoadModule('/src/engine/workstation.ts'));
} finally {
  await server.close();
}
const commandNames = Object.keys(COMMANDS);
const FAMILY = JSON.parse(read('src/engine/families.json'));
const chapters = STORIES.flatMap((s) => s.chapters.map((c) => ({ story: s.id, ...c })));

// What some chapter makes available: its own commands, its internal hosts',
// the workstation's, the companions they bring, what every chapter has.
const ALWAYS_THERE = JSON.parse(/const ALWAYS_THERE = (\[[^\]]*\])/.exec(read('src/engine/shell.ts'))[1].replace(/'/g, '"'));
const ALWAYS = ['man', 'apropos', 'whatis', 'clear', 'exit', 'history', 'help', 'aide', ...ALWAYS_THERE, ...EVERYDAY];
const offered = new Set(ALWAYS);
const offer = (list) => {
  for (const c of list ?? []) {
    offered.add(c);
    for (const k of COMPANIONS[c] ?? []) offered.add(k);
  }
};
for (const c of chapters) {
  offer(c.commands);
  for (const h of Object.values(c.hosts ?? {})) offer(h.commands);
}
offer(desk([]).commands);
for (const c of EVERYDAY) for (const k of COMPANIONS[c] ?? []) offered.add(k);
// The commands reached through another shell: PowerShell's cmdlets, Windows
// programs and IBM i's CL commands are not filtered by Chapter.commands.
const shellOf = (name) => (COMMANDS[name]?.cmdlet ? 'cmdlet' : COMMANDS[name]?.winexe ? 'winexe' : COMMANDS[name]?.cl ? 'cl' : null);
const topic = (name) => [5, 7].includes(COMMANDS[name]?.section ?? 1);

// Where a command is defined: its entry in src/engine/commands/ (the manual's
// examples and options aside), else anywhere in src/engine/.
const isCommandFile = (f) => f.startsWith('src/engine/commands/') && !/\/(examples|pages)\.ts$/.test(f);
const definitionTexts = walk('src/engine', (p) => p.endsWith('.ts'))
  .filter((f) => !/\/(examples|pages)\.ts$/.test(f))
  .sort((a, b) => Number(isCommandFile(b)) - Number(isCommandFile(a)))
  .map((f) => [f, read(f)]);
function whereDefined(name) {
  const key = `(?:'${escape(name)}'|"${escape(name)}"${/^[A-Za-z_$][\w$]*$/.test(name) ? `|${escape(name)}` : ''})`;
  const loose = new RegExp(`^\\s*${key}\\s*:`, 'm');
  const strict = new RegExp(`^\\s*${key}\\s*:\\s*[{(]`, 'm');
  for (const [f, text] of definitionTexts) {
    const m = (isCommandFile(f) ? loose : strict).exec(text);
    if (m) return `${f}:${lineOf(text, m.index + m[0].search(/\S/))}`;
  }
  // A cmdlet: { name: 'Get-Item', … } in a table of cmdlets.
  const cmdlet = new RegExp(`\\{\\s*name:\\s*'${escape(name)}'`);
  for (const [f, text] of definitionTexts) {
    const m = cmdlet.exec(text);
    if (m) return `${f}:${lineOf(text, m.index)}`;
  }
  return FAMILY[name] ? `src/engine/families.json (${FAMILY[name][0]})` : '?';
}

// ---------------------------------------------------------------------------
// 1. Texts.

const parser = new FluentParser({ withSpans: true });
const texts = []; // { id, file, line, value, refs }
const references = new Set(); // messages and terms referenced from other messages
const textFiles = readdirSync(join(ROOT, 'src/texts/en')).filter((f) => f.endsWith('.ftl')).sort();
for (const f of textFiles) {
  const source = read(`src/texts/en/${f}`);
  const resource = parser.parse(source);
  for (const entry of resource.body) {
    if (entry.type !== 'Message' && entry.type !== 'Term') continue;
    const id = (entry.type === 'Term' ? '-' : '') + entry.id.name;
    const value = entry.value?.elements.map((e) => (e.type === 'TextElement' ? e.value : '')).join('') ?? '';
    texts.push({ id, file: `src/texts/en/${f}`, line: lineOf(source, entry.span.start), value: value.trim() });
    const visit = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'MessageReference') references.add(node.id.name);
      if (node.type === 'TermReference') references.add('-' + node.id.name);
      for (const v of Object.values(node)) if (v && typeof v === 'object' && v !== node.span) Array.isArray(v) ? v.forEach(visit) : visit(v);
    };
    visit(entry.value);
    entry.attributes.forEach((a) => visit(a.value));
  }
}

const literal = (set, id) => set.literals.has(id) || [...['.lead', '.summary', '.solution', '.synopsis']].some((a) => set.literals.has(id + a));
const literalWith = (set, id) => literal(set, id) || set.words.has(id);
const pageOf = (name) => `man-${name.replace(/\./g, '_')}`;
const pages = new Map(commandNames.map((n) => [pageOf(n), n]));
// pages.ts only completes entries of the table: a name it has and the table lacks has no page.
const pageOnly = new Set(Object.keys(PAGES).filter((n) => !COMMANDS[n]).map(pageOf));
const eventKeys = new Set(chapters.flatMap((c) => c.events.map((e) => `hint-${c.id}-${e.id}`)));
const chapterIds = new Set(chapters.map((c) => c.id));
const storyIds = new Set(STORIES.map((s) => s.id));

// A key's verdict: [kind, why].
function verdict(t) {
  const { id, file, value } = t;
  if (literalWith(SRC, id)) return ['used'];
  if (references.has(id)) return ['used'];
  if (id.startsWith('man-')) {
    const base = id.replace(/-(bsd|solaris)$/, '');
    if (pages.has(id) || pages.has(base)) return ['used'];
    return ['unused', pageOnly.has(id) ? 'pages.ts names it, but the command table has no entry for pages.ts to complete' : 'no command of that name in the command table'];
  }
  const hintChapter = [...chapterIds].find((c) => id.startsWith(`hint-${c}-`));
  if (hintChapter) return eventKeys.has(id) ? ['used'] : ['unused', `no event of chapter ${hintChapter} has that id`];
  if (/^chapter-/.test(id) && chapterIds.has(id.slice(8))) return ['used'];
  if (/^story-/.test(id) && storyIds.has(id.slice(6))) return ['used'];
  const segment = (v) => segmentPatterns.find((p) => p.regex.test(v));
  const bySegment = (v, what) => {
    const m = segment(v);
    return m ? ['dynamic', `${what} matches \`${m.shown}\` (${m.file}:${m.line})`] : ['unused', `${what} appears in no literal`];
  };
  if (file.endsWith('/names.ftl')) return SRC.words.has(value) ? ['used'] : bySegment(value, `the English name "${value}"`);
  if (file.endsWith('/machines.ftl') && /^machine-[\w-]+$/.test(id) && SRC.words.has(id.slice(8))) return ['used'];
  if (file.endsWith('/passwords.ftl')) return SRC.words.has(id.slice(9)) ? ['used'] : bySegment(id.slice(9), `the password "${id.slice(9)}"`);
  const match = keptPatterns.find((p) => p.regex.test(id));
  if (match) return ['dynamic', `\`${match.shown}\` (${match.file}:${match.line})`];
  const prefix = prefixLiterals.find((l) => id.startsWith(l + '-'));
  if (prefix) return ['dynamic', `the literal \`'${prefix}'\`, completed with "-…"`];
  if (literalWith(OTHERS, id)) return ['tests', 'named only by tests/ or scripts/'];
  return ['unused'];
}
const textVerdicts = texts.map((t) => ({ ...t, v: verdict(t) }));
const byKind = (kind) => textVerdicts.filter((t) => t.v[0] === kind);

// ---------------------------------------------------------------------------
// 2. Exports and files.

const moduleFiles = [...srcFiles, ...testFiles, ...scriptFiles, ...configFiles];
const EXTENSIONS = ['', '.ts', '.tsx', '.mjs', '.js', '.astro', '/index.ts', '/index.mjs'];
function resolveSpec(from, spec) {
  if (!spec.startsWith('.') && !spec.startsWith('/')) return null;
  const clean = spec.replace(/\?.*$/, '');
  const base = spec.startsWith('/') ? join(ROOT, clean) : resolve(dirname(join(ROOT, from)), clean);
  const tries = [...EXTENSIONS.map((e) => base + e), base.replace(/\.js$/, '.ts')];
  for (const p of tries) if (existsSync(p) && statSync(p).isFile()) return rel(p);
  return null;
}
function globFiles(from, pattern) {
  const dir = resolve(dirname(join(ROOT, from)), dirname(pattern));
  const re = new RegExp('^' + escape(basename(pattern)).replace(/\\\*/g, '.*') + '$');
  return existsSync(dir) ? readdirSync(dir).filter((n) => re.test(n)).map((n) => rel(join(dir, n))) : [];
}

// Each module's exports: name → { line, kind, local }, and its re-exports.
const exportsOf = new Map();
const reexports = new Map(); // file → [{ from, names: Map<exported, original> | '*' }]
const importers = new Map(); // file → Set(importing files)
const usedNames = new Map(); // file → Map(name → Set(user kinds 'src' | 'tests'))
const wholeModule = new Map(); // file → Set(user kinds) for import(), import * used whole, glob
const sources = new Map();

const kindOfUser = (f) => (f.startsWith('src/') || configFiles.includes(f) ? 'src' : 'tests');
const addTo = (map, key, value) => (map.get(key) ?? map.set(key, new Set()).get(key)).add(value);
const markName = (file, name, user) => {
  const m = usedNames.get(file) ?? usedNames.set(file, new Map()).get(file);
  addTo(m, name, kindOfUser(user));
};

for (const file of moduleFiles) {
  const { code } = codeParts(file);
  const exp = new Map();
  const rex = [];
  for (const part of code) {
    const sf = parse(file, part);
    if (!file.endsWith('.astro')) sources.set(file, sf);
    const text = read(file);
    const at = (node) => lineOf(text, Math.max(0, text.indexOf(part)) + node.getStart(sf));
    const exported = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) && !node.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
    const imported = (spec, user, node) => {
      const target = resolveSpec(file, spec);
      if (target) addTo(importers, target, user);
      return target;
    };
    for (const st of sf.statements) {
      if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st) || ts.isEnumDeclaration(st)) && st.name && exported(st))
        exp.set(st.name.text, { line: at(st.name), kind: ts.isFunctionDeclaration(st) ? 'function' : ts.isClassDeclaration(st) ? 'class' : 'enum', local: st.name.text });
      else if (ts.isVariableStatement(st) && exported(st))
        for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) exp.set(d.name.text, { line: at(d.name), kind: 'const', local: d.name.text });
      if (ts.isExportDeclaration(st) && !st.isTypeOnly) {
        const from = st.moduleSpecifier && ts.isStringLiteral(st.moduleSpecifier) ? imported(st.moduleSpecifier.text, file) : null;
        if (st.moduleSpecifier && !from) continue;
        if (!st.exportClause) rex.push({ from, names: '*' });
        else if (ts.isNamedExports(st.exportClause)) {
          const names = new Map(st.exportClause.elements.filter((e) => !e.isTypeOnly).map((e) => [e.name.text, (e.propertyName ?? e.name).text]));
          if (from) rex.push({ from, names });
          else for (const [name, local] of names) exp.set(name, { line: at(st), kind: 'const', local });
        }
      }
      if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier)) {
        const target = imported(st.moduleSpecifier.text, file);
        const clause = st.importClause;
        if (!target || !clause) continue;
        const b = clause.namedBindings;
        if (b && ts.isNamedImports(b)) for (const e of b.elements) markName(target, (e.propertyName ?? e.name).text, file);
        if (b && ts.isNamespaceImport(b)) {
          const ns = b.name.text;
          const text = read(file);
          for (const m of text.matchAll(new RegExp(`\\b${escape(ns)}\\.(\\w+)`, 'g'))) markName(target, m[1], file);
          if (new RegExp(`\\b${escape(ns)}\\b(?!\\.)`).test(text.replace(new RegExp(`\\*\\s+as\\s+${escape(ns)}\\b`), ''))) addTo(wholeModule, target, kindOfUser(file));
        }
      }
    }
    // import('…'), import.meta.glob('…'), vi.mock('…'), new URL('…', import.meta.url).
    const visit = (node) => {
      if (ts.isCallExpression(node) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
        const spec = node.arguments[0].text;
        const callee = node.expression.getText(sf);
        if (node.expression.kind === ts.SyntaxKind.ImportKeyword || /^vi\.(mock|importActual)$/.test(callee)) {
          const target = imported(spec, file);
          if (target) addTo(wholeModule, target, kindOfUser(file));
        } else if (callee === 'import.meta.glob')
          for (const target of globFiles(file, spec)) {
            addTo(importers, target, file);
            addTo(wholeModule, target, kindOfUser(file));
          }
      }
      if (ts.isNewExpression(node) && node.expression.getText(sf) === 'URL' && node.arguments?.[0] && ts.isStringLiteralLike(node.arguments[0])) {
        const target = resolveSpec(file, node.arguments[0].text);
        if (target) addTo(importers, target, file);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  // <script src="…"> and import "…" in an .astro's markup.
  if (file.endsWith('.astro'))
    for (const m of read(file).matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/g)) {
      const target = resolveSpec(file, m[1]);
      if (target) addTo(importers, target, file);
    }
  exportsOf.set(file, exp);
  reexports.set(file, rex);
}

// A name used through a module that re-exports it reaches its origin.
function origins(file, name, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  if (exportsOf.get(file)?.has(name)) return [[file, name]];
  const out = [];
  for (const r of reexports.get(file) ?? []) {
    if (r.names === '*') out.push(...origins(r.from, name, seen));
    else if (r.names.has(name)) out.push(...origins(r.from, r.names.get(name), seen));
  }
  return out;
}
const reached = new Map(); // `${file}#${name}` → Set(kinds)
for (const [file, names] of usedNames)
  for (const [name, kinds] of names) for (const [f, n] of origins(file, name)) for (const k of kinds) addTo(reached, `${f}#${n}`, k);
for (const [file, kinds] of wholeModule) {
  const stack = [file];
  const seen = new Set();
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const n of exportsOf.get(f)?.keys() ?? []) for (const k of kinds) addTo(reached, `${f}#${n}`, k);
    for (const r of reexports.get(f) ?? []) stack.push(r.from);
  }
}

// Uses inside the declaring file: identifiers with the name, other than its declarations.
function localUses(file, name) {
  const sf = sources.get(file);
  if (!sf) return 0;
  let n = 0;
  const visit = (node) => {
    if (ts.isIdentifier(node) && node.text === name) {
      const p = node.parent;
      const declaration = (p && (ts.isFunctionDeclaration(p) || ts.isClassDeclaration(p) || ts.isEnumDeclaration(p) || ts.isVariableDeclaration(p)) && p.name === node) || (p && ts.isExportSpecifier(p));
      if (!declaration) n++;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return n;
}

const exportRows = { unused: [], tests: [], local: [] };
for (const file of srcFiles) {
  if (file.endsWith('.astro') || file.startsWith('src/pages/')) continue;
  for (const [name, info] of exportsOf.get(file) ?? []) {
    const kinds = reached.get(`${file}#${name}`) ?? new Set();
    const row = { file, name, ...info };
    if (kinds.has('src')) continue;
    const local = localUses(file, info.local);
    if (kinds.has('tests')) exportRows.tests.push(row);
    else if (local > 0) exportRows.local.push(row);
    else exportRows.unused.push(row);
  }
}

// Files nothing imports: the pages and entries aside, and those named by
// their path in a configuration, a script or a page (read with fs, built by Vite).
const ENTRY = (f) => f.startsWith('src/pages/') || /^src\/[^/]+\.d\.ts$/.test(f) || f.endsWith('.d.ts');
const allText = [...srcFiles, ...testFiles, ...scriptFiles, ...configFiles, 'package.json'].map((f) => [f, read(f)]);
const namedBy = (file) =>
  allText
    .filter(([f, text]) => f !== file && (text.includes(file) || text.includes(file.replace(/^src\//, '')) || new RegExp(`['"\`/]${escape(basename(file))}['"\`]`).test(text)))
    .map(([f]) => f);
const orphanFiles = [];
const testOnlyFiles = [];
const nameOnlyFiles = [];
for (const file of srcFiles) {
  if (ENTRY(file)) continue;
  const users = [...(importers.get(file) ?? [])].filter((u) => u !== file);
  if (users.some((u) => kindOfUser(u) === 'src')) continue;
  if (users.length) {
    testOnlyFiles.push({ file, users });
    continue;
  }
  const names = namedBy(file);
  if (names.length) nameOnlyFiles.push({ file, users: names });
  else orphanFiles.push({ file });
}

// ---------------------------------------------------------------------------
// 3 and 4. Manual pages and commands no chapter offers.

const manualSource = read('src/texts/en/manual.ftl');
const manLine = new Map(texts.filter((t) => t.file.endsWith('/manual.ftl')).map((t) => [t.id, t.line]));
const notOffered = commandNames.filter((n) => !offered.has(n) && !topic(n));
const plainNotOffered = notOffered.filter((n) => !shellOf(n));
const shellNotOffered = notOffered.filter((n) => shellOf(n));
const pagesNotOffered = plainNotOffered.filter((n) => manLine.has(pageOf(n)) || manLine.has(`${pageOf(n)}-bsd`));
const flavourPages = [...manLine.keys()].filter((k) => /-(bsd|solaris)$/.test(k) && pages.has(k.replace(/-(bsd|solaris)$/, '')) && !offered.has(pages.get(k.replace(/-(bsd|solaris)$/, ''))));
const orphanPages = [...manLine.keys()].filter((k) => k.startsWith('man-') && !pages.has(k) && !pages.has(k.replace(/-(bsd|solaris)$/, '')));
const topics = commandNames.filter((n) => topic(n));

// ---------------------------------------------------------------------------
// 5. CSS classes.

const cssFiles = ['src/interface/styles.css', 'src/styles/site.css'];
const cssRows = [];
const cssSearch = [...srcFiles, ...walk('public', () => true).filter((p) => /\.(html|js|svg|webmanifest)$/.test(p))].map((f) => [f, read(f)]);
const classPrefixes = new Set(SRC.patterns.map((p) => p.fixed[0]).filter((s) => /^[a-z][\w-]*-$/.test(s)));
for (const css of cssFiles) {
  const text = read(css).replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  const seen = new Map();
  for (const m of text.matchAll(/([^{};]+)\{/g)) {
    const prelude = m[1];
    if (prelude.trim().startsWith('@')) continue;
    for (const c of prelude.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) if (!seen.has(c[1])) seen.set(c[1], lineOf(text, m.index + c.index));
  }
  for (const [name, line] of seen) {
    const re = new RegExp(`(?<![\\w-])${escape(name)}(?![\\w-])`);
    if (cssSearch.some(([f, t]) => re.test(t))) continue;
    const prefix = [...classPrefixes].find((p) => name.startsWith(p));
    cssRows.push({ css, name, line, prefix });
  }
}

// ---------------------------------------------------------------------------
// 6. Public files.

const publicFiles = walk('public', () => true).filter((p) => !p.endsWith('/.htaccess'));
const publicSearch = [...srcFiles, ...configFiles, ...scriptFiles, 'public/.htaccess', ...walk('public', (p) => /\.(svg|webmanifest|html|js|txt)$/.test(p))].map((f) => [f, read(f)]);
const testSearch = testFiles.map((f) => [f, read(f)]);
const publicRows = [];
for (const file of publicFiles) {
  const inPublic = file.replace(/^public\//, '');
  const names = [inPublic, basename(file)];
  const hit = (list) => list.filter(([f, t]) => f !== file && names.some((n) => t.includes(n))).map(([f]) => f);
  if (hit(publicSearch).length) continue;
  publicRows.push({ file, tests: hit(testSearch) });
}

// ---------------------------------------------------------------------------
// The report.

const out = [];
const w = (...lines) => out.push(...lines);
// Rows grouped by file, one line each: "file: name (line), name (line)".
const grouped = (rows) => {
  const files = new Map();
  for (const r of rows) (files.get(r.file) ?? files.set(r.file, []).get(r.file)).push(`\`${r.name}\` :${r.line}`);
  return files.size ? [...files].map(([f, names]) => `- ${f}: ${names.join(', ')}`) : ['None.'];
};
const list = (rows, fmt) => (rows.length ? rows.map((r) => `- ${fmt(r)}`) : ['None.']);
const commandRow = (n) => `\`${n}\`: ${whereDefined(n)}${manLine.has(pageOf(n)) ? `, page src/texts/en/manual.ftl:${manLine.get(pageOf(n))}` : ', no manual page'}${FAMILY[n] ? ` (family ${FAMILY[n][0]})` : ''}`;
const certain = byKind('unused');
const dynamic = byKind('dynamic');
const testsOnly = byKind('tests');

w(
  '# Unused: an index of dead weight',
  '',
  'Generated by `npm run unused` (`scripts/unused.mjs`); do not edit by hand.',
  'Nothing listed here has been removed: this is an index for deciding, not',
  'a to-do list. Every section is a heuristic; read its "how" and "false',
  'positives" before deleting anything. Run it again after a change.',
  '',
  '| Section | Count |',
  '| --- | --: |',
  `| 1. Text keys certainly unused | ${certain.length} |`,
  `| 1. Text keys possibly dynamic | ${dynamic.length} |`,
  `| 1. Text keys named only by tests or scripts | ${testsOnly.length} |`,
  `| 2. Exports used nowhere | ${exportRows.unused.length} |`,
  `| 2. Exports used only by tests | ${exportRows.tests.length} |`,
  `| 2. Exports used only in their own file | ${exportRows.local.length} |`,
  `| 2. Files nothing imports | ${orphanFiles.length} |`,
  `| 3. Manual pages of commands no chapter offers | ${pagesNotOffered.length} |`,
  `| 3. Manual pages without a command | ${orphanPages.length} |`,
  `| 4. Commands no chapter offers | ${plainNotOffered.length} |`,
  `| 4. Cmdlets, Windows programs, CL commands no chapter names | ${shellNotOffered.length} |`,
  `| 5. CSS classes found in no source | ${cssRows.length} |`,
  `| 6. Public files referenced nowhere | ${publicRows.length} |`,
  '',
);

w(
  '## 1. Text keys',
  '',
  `How: every message and term of \`src/texts/en/*.ftl\` (${texts.length}, read with`,
  '`@fluent/syntax`) is looked for in the code of `src/` (string literals',
  'and template parts read with the TypeScript parser, quoted strings of the',
  "`.astro` pages' markup, an object's keys). A key is used when a literal is the key (or the",
  'key with an attribute, such as `.lead`), when a literal contains it as a',
  'word, or when another message references it (`{ key }`, `{ -term }`).',
  'Some families are checked exactly: `man-X` against the command table',
  '(with its `-bsd`/`-solaris` flavours), `hint-<chapter>-<event>` against the',
  "chapters' events, `chapter-<id>` and `story-<id>` against the stories,",
  "`names.ftl` by its English name in a literal (`path()`, `name()`),",
  '`passwords.ftl` by the password, `machines.ftl` by the machine.',
  'A key left over is "possibly dynamic" when it matches a pattern of the',
  'code: a template literal with its `${…}` as a wildcard (`chapter-${id}`),',
  'a literal ending in `-` (a prefix read by a loop or a concatenation), or a',
  "literal that the key continues with `-…` (a prefix passed to a function, `sectionsMd(j, text, 'follow-up-section', …)`);",
  'a place, file or password name may match a path segment of a template.',
  `Patterns with too little fixed text (\`\${a}-\${b}\`, \`i\${n}\`) are ignored: ${genericPatterns} of ${SRC.patterns.length}.`,
  '',
  'False positives: a key built in a way the patterns miss (from data',
  "tables, `.join('-')`, a key read from another file) shows as certainly",
  'unused; a key whose text also appears in a literal for another reason',
  '(a word, a file name) shows as used. Keys used by the texts plugin itself',
  '(`src/texts/plugin.mjs`, inside `src/`) count as used.',
  '',
  `### Certainly unused (${certain.length})`,
  '',
  ...list(certain, (t) => `\`${t.id}\`: ${t.file}:${t.line}${t.v[1] ? ` (${t.v[1]})` : ''}`),
  '',
  `### Named only by tests or scripts (${testsOnly.length})`,
  '',
  ...list(testsOnly, (t) => `\`${t.id}\`: ${t.file}:${t.line}`),
  '',
  `### Possibly dynamic (${dynamic.length})`,
  '',
  'The pattern that may build each key, and where it is.',
  '',
  ...list(dynamic, (t) => `\`${t.id}\`: ${t.file}:${t.line}, ${t.v[1]}`),
  '',
);

w(
  '## 2. Exports and files',
  '',
  "How: TypeScript's parser reads every module of `src/`, `tests/`,",
  '`scripts/` and the configurations (and the frontmatter and scripts of the',
  '`.astro` pages). Exported functions, constants, classes and enums (not',
  'types) are followed through `import { … }`, `import * as` (its `ns.name`',
  'uses), `export … from` and `export *`; `import()`, `import.meta.glob()`',
  'and `vi.mock()` count as a use of the whole module. An export is "used',
  'nowhere" when no other module imports it and its own file never names it',
  'outside its declaration; "used only in its own file" when the `export`',
  'keyword alone is unneeded.',
  '',
  'False positives: an export read through an object built at run time',
  '(a table spread into another, `Object.values(ns)`), by a string (Vite',
  "plugins, the service worker's template) or by a page's markup only. A",
  'type import (`import type`) is not counted. Default exports are not',
  'listed.',
  '',
  `### Used nowhere (${exportRows.unused.length})`,
  '',
  ...list(exportRows.unused, (r) => `\`${r.name}\` (${r.kind}): ${r.file}:${r.line}`),
  '',
  `### Used only by tests (${exportRows.tests.length})`,
  '',
  'Often on purpose (`levelsOf()`, `prerequisites()` are there for the tests). By file, each name with its line.',
  '',
  ...grouped(exportRows.tests),
  '',
  `### Used only in their own file (${exportRows.local.length})`,
  '',
  'The code is used; only the `export` is not. By file, each name with its line.',
  '',
  ...grouped(exportRows.local),
  '',
  `### Files nothing imports (${orphanFiles.length})`,
  '',
  "Neither imported nor named by their path in any other file (the pages of `src/pages/` and declaration files aside).",
  '',
  ...list(orphanFiles, (r) => r.file),
  '',
  `### Files imported only by tests or scripts (${testOnlyFiles.length})`,
  '',
  ...list(testOnlyFiles, (r) => `${r.file} (${r.users.join(', ')})`),
  '',
  `### Files only named by their path (${nameOnlyFiles.length})`,
  '',
  'Not imported, but another file names them (a configuration, a build step reading them): probably used.',
  '',
  ...list(nameOnlyFiles, (r) => `${r.file} (${r.users.slice(0, 3).join(', ')}${r.users.length > 3 ? '…' : ''})`),
  '',
);

w(
  '## 3. Manual pages',
  '',
  `How: a command is offered when some chapter lists it (\`Chapter.commands\`,`,
  "its internal hosts' `commands`, the workstation's), when a listed command",
  'brings it (`COMPANIONS` in `src/engine/shell.ts`), or when every chapter',
  'has it (`ALWAYS_THERE`, `EVERYDAY` in `src/engine/availability.ts`, `man`,',
  '`clear`, `exit`, `history`, help). The stories and the command table',
  `(\`src/engine/commands/index.ts\`, with \`families.json\`) are loaded with Vite as the tests load them: ${commandNames.length} entries, ${offered.size} names offered.`,
  "A page `man-X` is listed when X is in the command table and no chapter",
  `offers it. Section 5 and 7 pages (\`fstab\`, \`gitattributes\`…, ${topics.length} of them)`,
  'are readable in every chapter and left out; so are cmdlets, Windows',
  'programs and CL commands, reached through their shell (section 4).',
  '',
  'False positives: a command a chapter offers in a way this script does',
  'not read (a chapter adding commands at run time, `Shell.known()`',
  "overrides); the page still serves `man -k`, which searches every page.",
  '',
  `### Pages of commands no chapter offers (${pagesNotOffered.length})`,
  '',
  ...list(pagesNotOffered, (n) => `\`${pageOf(n)}\`: src/texts/en/manual.ftl:${manLine.get(pageOf(n)) ?? manLine.get(`${pageOf(n)}-bsd`)}`),
  '',
  `### BSD and Solaris pages of commands no chapter offers (${flavourPages.length})`,
  '',
  ...list(flavourPages, (k) => `\`${k}\`: src/texts/en/manual.ftl:${manLine.get(k)}`),
  '',
  `### Pages without a command (${orphanPages.length})`,
  '',
  'No entry of the command table has this name: `man` cannot open them.',
  '',
  ...list(orphanPages, (k) => `\`${k}\`: src/texts/en/manual.ftl:${manLine.get(k)}${pageOnly.has(k) ? ' (named in src/engine/commands/pages.ts, which only completes existing entries)' : ''}`),
  '',
);

w(
  '## 4. Commands no chapter offers',
  '',
  'How: the entries of the command table (section 3) minus the offered',
  'names; their definition is found by the entry `name: {` in',
  '`src/engine/` (or `families.json` for a family).',
  '',
  'False positives: aliases kept for the real name (`mysql` for `mariadb`),',
  'commands the shell answers itself before the table (`REPLACED`,',
  '`OTHER_EDITORS` in `shell.ts`), commands that only scripts, cron or',
  'Ansible run (they go through the table without `known()`), commands',
  "kept for a story's machine that answers \"not found\" on purpose.",
  '',
  `### Commands (${plainNotOffered.length})`,
  '',
  ...list(plainNotOffered, commandRow),
  '',
  `### Cmdlets, Windows programs and CL commands no chapter names (${shellNotOffered.length})`,
  '',
  "PowerShell, cmd.exe and the 5250 session do not filter them by",
  '`Chapter.commands` (a cmdlet only by `Cmdlet.available`): they are',
  'reachable wherever their shell is; no chapter names them for its sheet.',
  '',
  ...list(shellNotOffered, (n) => `${commandRow(n)} [${shellOf(n)}]`),
  '',
);

w(
  '## 5. CSS classes',
  '',
  `How: every class of a selector in ${cssFiles.map((c) => `\`${c}\``).join(' and ')} is`,
  'looked for as a whole word (letters, digits, `-` and `_` around it stop',
  'the match) in every file of `src/` and the HTML, JavaScript and SVG files',
  'of `public/`, the CSS files themselves aside. A class whose start is the',
  'fixed part of a template literal (`qds-${…}`) is marked "prefix".',
  '',
  'False positives: classes built from pieces (`"qds-" + kind`, an array',
  "joined), set by a library, or by the browser's own markup. False",
  'negatives: a class named like a common word (`open`, `hidden`) is found',
  'in any text and never listed.',
  '',
  ...list(cssRows, (r) => `\`.${r.name}\`: ${r.css}:${r.line}${r.prefix ? ` (prefix \`${r.prefix}\${…}\` in the code)` : ''}`),
  '',
);

w(
  '## 6. Public files',
  '',
  'How: every file of `public/` (`.htaccess` aside) is looked for by its',
  'path under `public/` or its file name in `src/`, the configurations, the',
  'scripts, `public/.htaccess` and the text files of `public/`.',
  '',
  'False positives: a file a browser asks for by itself (`/favicon.ico`,',
  '`/robots.txt`), or one linked from outside the site.',
  '',
  ...list(publicRows, (r) => `${r.file}${r.tests.length ? ` (named by ${r.tests.join(', ')})` : ''}`),
  '',
);

writeFileSync(join(ROOT, OUT), out.join('\n'));
console.log(`${OUT}: ${certain.length} text keys certainly unused, ${dynamic.length} possibly dynamic, ${exportRows.unused.length} exports used nowhere, ${orphanFiles.length} files nothing imports, ${pagesNotOffered.length} manual pages and ${plainNotOffered.length} commands no chapter offers, ${cssRows.length} CSS classes, ${publicRows.length} public files.`);
