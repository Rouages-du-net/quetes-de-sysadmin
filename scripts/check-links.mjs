// Checks every external link the game and its site show (npm run links):
// the debriefs' links to the official documentation, the manual pages, the
// site's pages and footer, the links the interface builds (Les rouages du
// net, the teachers' pages, the issue form) and the repository's own
// documentation (README, CONTRIBUTING, docs/).
//
//   npm run links                    check every link
//   npm run links -- --list          list the links found, without fetching
//   npm run links -- --json out.json also write the results as JSON
//
// Each address is fetched once (HEAD, then GET when a server refuses HEAD),
// redirects followed by hand so that a permanent one (301, 308) can be
// reported: it still works, but the text had better point to where it
// leads. The exit code is 1 when a link is broken (4xx, 5xx, DNS, TLS,
// timeout); redirects, missing anchors and servers that refuse automated
// clients (401, 403, 429) are only warnings. Behind an HTTPS proxy (a
// sandbox), an address the proxy can't or won't reach is "not checked",
// never broken. Four requests at a time, never two to the same host, each
// failure tried twice more.
//
// Skipped, because they are fictional by design (CLAUDE.md, "Safe
// examples"): documentation names (.example, .internal, .test, .invalid,
// example.com…), localhost, IP addresses (RFC 5737, RFC 3849, private),
// hosts without a dot (the stories' machines: kiosk, kettle…), addresses
// with placeholders ($host, FORGE, POD_IP…), and the texts that are a
// simulated tool's output or a file of a story's world (WORLD_TEXTS below).

import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from '@fluent/syntax';

// Behind an HTTPS proxy (HTTPS_PROXY), Node's fetch only uses it with
// NODE_USE_ENV_PROXY=1 (Node 22.21 and later): the script runs again with
// it (at the end of this file).
const PROXY = process.env.HTTPS_PROXY || process.env.https_proxy;

// Texts that show a simulated tool's output or a file of a story's world:
// their addresses are part of the fiction (or copied from the real tool's
// output), not links the game offers.
const WORLD_TEXTS = new Set([
  'certificate-readme-live', // certbot's README in /etc/letsencrypt/live
  'mariadb-monitor-help', // the mariadb monitor's help
  'kubectl-usage', // kubectl's usage
]);

// The commands' hints (`.solution`) are lines to type, never links.
const worldText = (id) => WORLD_TEXTS.has(id.split('.')[0]) || /^hint-.*\.solution$/.test(id);

// XML namespaces are names, not pages.
const NAMESPACES = new Set(['http://www.w3.org/2000/svg', 'http://www.w3.org/2005/Atom']);

const ROOT = new URL('..', import.meta.url).pathname;
const AGENT = 'sysadmin-quests-link-check/1.0 (+https://sysadmin.rouages.net)';
const CONCURRENCY = 4;
const TIMEOUT = 20_000;
const MAX_HOPS = 10;

/** Where each address appears: url → [{ file, line, context }]. */
const found = new Map();

function add(url, file, line, context = '') {
  url = trim(url);
  if (!url || skipped(url) || NAMESPACES.has(url)) return;
  if (!found.has(url)) found.set(url, []);
  found.get(url).push({ file: relative(ROOT, file), line, context });
}

// An address ends before trailing punctuation and unbalanced brackets.
function trim(url) {
  for (;;) {
    const last = url.at(-1);
    if (/[.,;:!?*'"»]/.test(last)) url = url.slice(0, -1);
    else if (last === ')' && count(url, '(') < count(url, ')')) url = url.slice(0, -1);
    else if (last === ']' && count(url, '[') < count(url, ']')) url = url.slice(0, -1);
    else if (last === '}' && count(url, '{') < count(url, '}')) url = url.slice(0, -1);
    else return url;
  }
}
const count = (s, c) => s.split(c).length - 1;

const DOC_TLDS = new Set(['example', 'internal', 'test', 'invalid', 'localhost', 'local', 'lan', 'home']);
const DOC_DOMAINS = /(^|\.)example\.(com|net|org)$/;

/** A documentation-only or fictional address, not checked. */
function skipped(url) {
  if (/[$<>…]|\{/.test(url)) return true;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return true;
  }
  const raw = url.replace(/^https?:\/\//, '').split(/[/?#]/)[0].replace(/:\d+$/, '');
  if (/[A-Z_]/.test(raw)) return true; // FORGE, POD_IP, HOST: placeholders
  const host = parsed.hostname;
  if (host.startsWith('[') || /^\d+(\.\d+){3}$/.test(host)) return true;
  if (!host.includes('.')) return true;
  if (DOC_TLDS.has(host.split('.').at(-1)) || DOC_DOMAINS.test(host)) return true;
  return false;
}

const URLS = /https?:\/\/(?:\[[0-9a-fA-F:.]+\]|[^\s"'<>`\\/\])]+)[^\s"'<>`\\]*/g;

function scan(text, file, offset = 0, context = '') {
  for (const m of text.matchAll(URLS)) {
    const line = text.slice(0, m.index).split('\n').length + offset;
    add(m[0], file, line, context);
  }
}

const walk = (dir, keep) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, keep);
    return keep(path) ? [path] : [];
  });

function collect() {
  // The texts, every language: each message and attribute on its own, so
  // that the world's texts can be told apart.
  for (const file of walk(join(ROOT, 'src/texts'), (p) => p.endsWith('.ftl'))) {
    const source = readFileSync(file, 'utf8');
    for (const entry of parse(source, { withSpans: true }).body) {
      if (!entry.id) continue;
      const parts = [[entry.id.name, entry.value], ...(entry.attributes ?? []).map((a) => [`${entry.id.name}.${a.id.name}`, a.value])];
      for (const [id, pattern] of parts) {
        if (!pattern || worldText(id)) continue;
        const before = source.slice(0, pattern.span.start).split('\n').length - 1;
        scan(source.slice(pattern.span.start, pattern.span.end), file, before, id);
      }
    }
  }
  // The site's pages, layout and components.
  for (const file of walk(join(ROOT, 'src'), (p) => p.endsWith('.astro'))) scan(readFileSync(file, 'utf8'), file);
  // The interface and the modules that build links: their string literals
  // only (the comments cite the documentation, they show nothing).
  const builders = [
    ...walk(join(ROOT, 'src/interface'), (p) => p.endsWith('.ts')),
    ...walk(join(ROOT, 'src/pwa'), (p) => /\.(ts|js)$/.test(p)),
    ...['src/element.ts', 'src/feeds.ts', 'src/engine/feedback.ts', 'src/engine/feed.ts', 'src/engine/rouages.ts', 'src/engine/start-here.ts', 'src/engine/reminder.ts'].map((p) => join(ROOT, p)),
  ];
  for (const file of builders) {
    const source = readFileSync(file, 'utf8');
    for (const m of source.matchAll(/(['"`])(https?:\/\/[^'"`$\s]+)/g)) {
      add(m[2], file, source.slice(0, m.index).split('\n').length);
    }
  }
  // The addresses the interface puts together.
  const rouages = join(ROOT, 'src/engine/rouages.ts');
  const pages = readFileSync(rouages, 'utf8');
  const base = pages.match(/ROUAGES = '([^']+)'/)[1];
  for (const m of pages.matchAll(/^\s*'[\w-]+': '(\/[^']*)',/gm)) {
    add(base + m[1], rouages, pages.slice(0, m.index).split('\n').length, 'ROUAGES_PAGES');
  }
  const startHere = join(ROOT, 'src/engine/start-here.ts');
  const teachers = readFileSync(startHere, 'utf8').match(/TEACHERS_PAGE[^{]*\{([^}]*)\}/)[1];
  for (const m of teachers.matchAll(/'(\/[^']+)'/g)) add(`https://sysadmin.rouages.net${m[1]}`, startHere, 54, 'TEACHERS_PAGE');
  const languages = Object.keys(JSON.parse(readFileSync(join(ROOT, 'src/texts/languages.json'), 'utf8')).languages);
  for (const l of languages) add(`https://sysadmin.rouages.net/${l}/`, join(ROOT, 'src/interface/reminder-dialog.ts'), 36, 'reminder');
  // The repository's documentation.
  const docs = [
    ...readdirSync(ROOT).filter((f) => /^(README|CONTRIBUTING).*\.md$/.test(f)).map((f) => join(ROOT, f)),
    ...walk(join(ROOT, 'docs'), (p) => p.endsWith('.md')),
  ];
  for (const file of docs) scan(readFileSync(file, 'utf8'), file);
}

/** One request, without following redirects. */
async function request(url, method) {
  return fetch(url, {
    method,
    redirect: 'manual',
    headers: { 'user-agent': AGENT, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' },
    signal: AbortSignal.timeout(TIMEOUT),
  });
}

const RETRY_WITH_GET = new Set([400, 403, 404, 405, 406, 409, 410, 429, 500, 501, 502, 503]);
const REFUSED = new Set([401, 403, 429, 999]);

/** Fetches an address, following its redirects; reads the body when an anchor needs checking. */
async function check(url) {
  const [address, fragment] = url.split('#');
  const wantBody = fragment && !fragment.startsWith(':~:');
  const chain = [];
  let current = address;
  for (let hop = 0; hop < MAX_HOPS; hop++) {
    let response;
    let error;
    for (const method of wantBody ? ['GET'] : ['HEAD', 'GET']) {
      try {
        response = await request(current, method);
        error = undefined;
        if (method === 'HEAD' && RETRY_WITH_GET.has(response.status)) continue;
        break;
      } catch (e) {
        error = e;
      }
    }
    // Behind a proxy, a failed connection or an error the proxy made itself
    // (without the Date header that origin servers send) says nothing of the site.
    if (!response) return { url, result: PROXY ? 'not-checked' : 'broken', error: describe(error), chain };
    if (PROXY && response.status >= 400 && !response.headers.get('date')) {
      response.body?.cancel();
      return { url, result: 'not-checked', status: response.status, error: `HTTP ${response.status} from the proxy`, chain };
    }
    const { status } = response;
    if (status >= 300 && status < 400 && response.headers.get('location')) {
      const next = new URL(response.headers.get('location'), current).href;
      chain.push({ status, to: next });
      response.body?.cancel();
      current = next;
      continue;
    }
    const permanent = chain.some((c) => c.status === 301 || c.status === 308) && !alias(address, current);
    const final = fragment && !current.includes('#') ? `${current}#${fragment}` : current;
    const moved = permanent ? final : undefined;
    if (status >= 200 && status < 300) {
      let anchor;
      if (wantBody && /html/.test(response.headers.get('content-type') ?? '')) {
        const html = await response.text();
        const id = decodeURIComponent(fragment).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // GitHub prefixes the ids of a rendered file's headings.
        anchor = new RegExp(`(id|name)=["']?(user-content-)?${id}["'\\s>]`).test(html);
      } else response.body?.cancel();
      return { url, result: 'ok', status, chain, moved, anchorMissing: anchor === false };
    }
    response.body?.cancel();
    if (REFUSED.has(status)) return { url, result: 'refused', status, chain, moved };
    return { url, result: 'broken', status, chain, moved };
  }
  return { url, result: 'broken', error: 'too many redirects', chain };
}

// Permanent redirects that keep the page, with nothing to update: the RFC
// Editor's citation form /rfc/rfcN to /info/rfcN/, and Microsoft Learn
// choosing the reader's locale (/en-us/) and version (?view=).
function alias(from, to) {
  const a = new URL(from);
  const b = new URL(to);
  if (a.host !== b.host) return false;
  if (a.host === 'www.rfc-editor.org') return /^\/rfc\/rfc\d+$/.test(a.pathname) && b.pathname === `${a.pathname.replace('/rfc/', '/info/')}/`;
  if (a.host === 'learn.microsoft.com') {
    const bare = (u) => u.pathname.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/)/, '').replace(/\/$/, '');
    return bare(a) === bare(b);
  }
  return false;
}

const describe = (e) => [e?.cause?.code, e?.cause?.message ?? e?.message].filter(Boolean).join(' ');

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Checks an address, twice more after a pause when the network or the server failed. */
async function checkAgain(url) {
  let result;
  for (const wait of [0, 5000, 15000]) {
    if (wait) await pause(wait);
    result = await check(url);
    const failed = result.result === 'not-checked' || (result.result === 'broken' && (!result.status || result.status >= 500));
    if (!failed) break;
  }
  return result;
}

async function run(urls) {
  // Four requests at a time, never two to the same host.
  const queue = [...urls];
  const busy = new Set();
  const results = [];
  let done = 0;
  async function worker() {
    while (queue.length) {
      const index = queue.findIndex((u) => !busy.has(new URL(u).host));
      if (index < 0) {
        await pause(100);
        continue;
      }
      const [url] = queue.splice(index, 1);
      const host = new URL(url).host;
      busy.add(host);
      results.push(await checkAgain(url));
      busy.delete(host);
      done++;
      if (process.stderr.isTTY) process.stderr.write(`\r${done}/${urls.length}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (process.stderr.isTTY) process.stderr.write('\n');
  return results.sort((a, b) => a.url.localeCompare(b.url));
}

const where = (url) => found.get(url).map((o) => `    ${o.file}:${o.line}${o.context ? ` (${o.context})` : ''}`).join('\n');
const github = process.env.GITHUB_ACTIONS === 'true';
function annotate(level, url, message) {
  if (!github) return;
  const first = found.get(url)[0];
  console.log(`::${level} file=${first.file},line=${first.line}::${message}`);
}

async function main() {
  const args = process.argv.slice(2);
  collect();
  const urls = [...found.keys()].sort();
  if (args.includes('--list')) {
    for (const url of urls) console.log(url);
    console.log(`${urls.length} addresses`);
    return;
  }
  console.log(`Checking ${urls.length} addresses…`);
  const results = await run(urls);
  const of = (kind) => results.filter((r) => r.result === kind);
  const broken = of('broken');
  const refused = of('refused');
  const notChecked = of('not-checked');
  const moved = results.filter((r) => r.moved && r.result !== 'broken');
  const anchors = results.filter((r) => r.anchorMissing);

  const section = (title, list, line, level) => {
    if (!list.length) return;
    console.log(`\n${title} (${list.length})`);
    for (const r of list) {
      console.log(`  ${line(r)}\n${where(r.url)}`);
      if (level) annotate(level, r.url, `${title}: ${line(r)}`);
    }
  };
  const reason = (r) => (r.status ? `HTTP ${r.status}` : r.error);
  section('Broken', broken, (r) => `${r.url} → ${reason(r)}`, 'error');
  section('Permanent redirects', moved, (r) => `${r.url} → ${r.moved}`, 'warning');
  section('Missing anchors', anchors, (r) => r.url, 'warning');
  section('Refused to an automated client', refused, (r) => `${r.url} → HTTP ${r.status}`, 'warning');
  section('Not checked', notChecked, (r) => `${r.url} → ${reason(r)}`);
  console.log(`\n${urls.length} addresses: ${of('ok').length} ok, ${broken.length} broken, ${moved.length} permanent redirects, ${anchors.length} missing anchors, ${refused.length} refused, ${notChecked.length} not checked.`);

  const json = args.indexOf('--json');
  if (json >= 0) writeFileSync(args[json + 1], JSON.stringify(results.map((r) => ({ ...r, found: found.get(r.url) })), null, 2));
  if (broken.length) process.exitCode = 1;
}

if (PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const child = spawn(process.execPath, process.argv.slice(1), {
    stdio: 'inherit',
    env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' },
  });
  child.on('exit', (code) => process.exit(code ?? 1));
} else {
  await main();
}
