// Small shell tools: splitting the command line, permissions,
// sizes, wildcards.

import type { File } from './world';
import type { Game } from './shell';
import { typography } from '../texts';

export const content = (n: File, game: Game) =>
  typeof n.content === 'function' ? n.content(game) : n.prose && !n.lines ? typography(n.content, game.t.language) : n.content;
/** chattr +i: nobody, root included, may change, rename or delete it. */
export const immutable = (n: { attributes?: string } | null | undefined) => !!n?.attributes?.includes('i');
/** chattr +a: it may only grow (>>), never be rewritten, renamed or deleted. */
export const appendOnly = (n: { attributes?: string } | null | undefined) => !!n?.attributes?.includes('a');
/**
 * A file's size in bytes: its simulated size, or its bytes. A text keeps no
 * final newline in the game (cat, wc -c and head -c add it), so a non-empty
 * text counts one byte more, the newline the real file ends with.
 */
export const sizeFor = (n: File, game: Game) => {
  if (n.size !== undefined) return n.size;
  const text = content(n, game);
  if (n.charset === 'binary') return text.length;
  return text === '' ? 0 : new TextEncoder().encode(text).length + 1;
};

// Wildcard pattern (*, ?) → regular expression.
export function wildcard(pattern: string): RegExp {
  return new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
}

// A redirection (man bash, "REDIRECTION"): > and >> (standard output, also
// written 1> and 1>>), 2> and 2>> (errors), &> and &>> (both), 2>&1 (errors
// where the output goes), >&2 (the output with the errors), < (a file as
// input) and <<< (a here-string).
export type Redirection = '>' | '>>' | '2>' | '2>>' | '&>' | '&>>' | '2>&1' | '>&2' | '<' | '<<<';
export const REDIRECTIONS: readonly string[] = ['>', '>>', '2>', '2>>', '&>', '&>>', '2>&1', '>&2', '<', '<<<'];
// The redirections followed by a file name (or, for <<<, a word).
export const takesTarget = (op: string) => op !== '2>&1' && op !== '>&2' && op !== '|';

/**
 * A shell pattern (man bash, "Pattern Matching") → regular expression: *, ?,
 * and bracket expressions [abc], [a-z], [!abc] or [^abc]. An unclosed [ is
 * an ordinary character.
 */
export function glob(pattern: string): RegExp {
  let re = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*') re += '.*';
    else if (c === '?') re += '.';
    else if (c === '[') {
      // The closing ], which may come first in the set ([]a] matches ] or a).
      let j = i + 1;
      if (pattern[j] === '!' || pattern[j] === '^') j++;
      if (pattern[j] === ']') j++;
      while (j < pattern.length && pattern[j] !== ']') j++;
      if (j >= pattern.length) {
        re += '\\[';
        continue;
      }
      let set = pattern.slice(i + 1, j);
      const negated = set.startsWith('!') || set.startsWith('^');
      if (negated) set = set.slice(1);
      re += `[${negated ? '^' : ''}${set.replace(/\\/g, '\\\\').replace(/\]/g, '\\]').replace(/\[/g, '\\[')}]`;
      i = j;
    } else re += c.replace(/[.+^${}()|\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

/** Whether a word holds a pattern the shell would expand. */
export const hasGlob = (word: string) => /[*?]/.test(word) || /\[[^\]]+\]/.test(word);

/**
 * Brace expansion (man bash, "Brace Expansion"): a{b,c}d → abd acd,
 * {1..3} → 1 2 3, {a..c}, nested braces; a brace with neither a comma nor a
 * range ({}, {x}) stays as typed.
 */
export function braces(word: string): string[] {
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== '{' || word[i - 1] === '$') continue;
    let depth = 0;
    const commas: number[] = [];
    let j = i;
    for (; j < word.length; j++) {
      if (word[j] === '{') depth++;
      else if (word[j] === '}' && --depth === 0) break;
      else if (word[j] === ',' && depth === 1) commas.push(j);
    }
    if (j >= word.length) return [word];
    const before = word.slice(0, i);
    const after = word.slice(j + 1);
    const inside = word.slice(i + 1, j);
    let parts: string[] | null = null;
    if (commas.length) parts = [...commas, j].map((c, k) => word.slice(k === 0 ? i + 1 : commas[k - 1] + 1, c));
    else {
      const range = /^(-?\d+)\.\.(-?\d+)(?:\.\.(-?\d+))?$/.exec(inside) ?? /^([a-zA-Z])\.\.([a-zA-Z])(?:\.\.(-?\d+))?$/.exec(inside);
      if (range) {
        const letters = !/\d/.test(range[1]);
        const a = letters ? range[1].charCodeAt(0) : Number(range[1]);
        const b = letters ? range[2].charCodeAt(0) : Number(range[2]);
        const step = Math.abs(Number(range[3] ?? 1)) || 1;
        // {01..10}: the numbers keep the width of the widest bound.
        const width = !letters && /^-?0\d/.test(range[1] + ' ' + range[2]) ? Math.max(range[1].length, range[2].length) : 0;
        parts = [];
        for (let v = a; a <= b ? v <= b : v >= b; v += a <= b ? step : -step) parts.push(letters ? String.fromCharCode(v) : String(v).padStart(width, '0'));
      }
    }
    if (!parts) continue;
    return parts.flatMap((p) => braces(before + p + after));
  }
  return [word];
}

export interface Word {
  text: string;
  // Inside quotes: no wildcards, no operators.
  city: boolean;
  // Shell operator: pipe or redirection.
  op?: '|' | Redirection;
}

/** The redirection operator that starts at position i of the line (outside quotes), if any. */
export function redirectionAt(line: string, i: number, wordStart: boolean): Redirection | null {
  const rest = line.slice(i);
  // A file descriptor's number only counts at the start of a word (a2>b is a word, then >b).
  if (wordStart) {
    const m = /^(?:2>&1|1>&2|2>>|2>|1>>|1>|&>>|&>)/.exec(rest);
    if (m) return (m[0] === '1>&2' ? '>&2' : m[0].replace(/^1/, '')) as Redirection;
  }
  const m = /^(?:>&2|>>|>|<<<|<)/.exec(rest);
  return m ? (m[0] as Redirection) : null;
}

// Splits a line into words, like the shell: spaces separate words,
// except inside quotes ("…" or '…'); | and the redirections are operators.
// cr: a carriage return is part of a word (a script saved on Windows: IFS is space, tab, newline).
export function split(line: string, cr = false): Word[] {
  const words: Word[] = [];
  let active: Word | null = null;
  let quote = '';
  const finish = () => {
    if (active) words.push(active);
    active = null;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    // A backslash (man bash, "QUOTING"): outside quotes, the next character as it is
    // (\; \( \* are words, not operators nor patterns); inside double quotes, only
    // before $ ` " \ (elsewhere it stays).
    if (c === '\\' && quote !== "'" && i + 1 < line.length && (quote !== '"' || /[$`"\\]/.test(line[i + 1]))) {
      active ??= { text: '', city: false };
      if (!quote && /[*?[\]{}~]/.test(line[i + 1])) active.city = true;
      active.text += line[++i];
      continue;
    }
    if (quote) {
      if (c === quote) quote = '';
      else active!.text += c;
    } else if (c === '"' || c === "'") {
      quote = c;
      active ??= { text: '', city: true };
      active.city = true;
    } else if (c === ' ' || c === '\t' || c === '\n' || (!cr && /\s/.test(c))) {
      finish();
    } else if (c === '|') {
      finish();
      words.push({ text: '|', city: false, op: '|' });
    } else if ((c === '>' || c === '<' || ((c === '2' || c === '1' || c === '&') && !active)) && redirectionAt(line, i, !active)) {
      const op = redirectionAt(line, i, !active)!;
      finish();
      // 1>&2 is written >&2, 1> is >: the length typed is skipped.
      i += /^(1>&2|1>>|1>)/.test(line.slice(i)) && !op.startsWith('1') ? op.length : op.length - 1;
      words.push({ text: op, city: false, op });
    } else {
      active ??= { text: '', city: false };
      active.text += c;
    }
  }
  finish();
  return words;
}

// A command list, like bash's (man bash, "Lists"): pipelines separated by
// ";", "&&" or "||". "&&" and "||" have equal precedence and group from the
// left; ";" only separates. Each item keeps the operator written before it.
export type ListOperator = ';' | '&&' | '||';
export interface ListItem {
  command: string;
  // The operator before this item (null for the first one).
  before: ListOperator | null;
}

/**
 * Splits a line into a command list, at the ";", "&&" and "||" that are
 * outside quotes, not escaped by a backslash, nor inside $(…) or `…`. A
 * missing command gives bash's syntax error: `token` is the unexpected
 * operator, or null for a line that ends on "&&" or "||" (bash would wait
 * for the rest on a continuation line).
 */
export function splitList(line: string): { items: ListItem[] } | { error: true; token: string | null } {
  const items: ListItem[] = [];
  let active = '';
  let before: ListOperator | null = null;
  let quote = '';
  // Depth of $( … ) and whether we are inside `…`.
  let depth = 0;
  let backtick = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote === "'") {
      if (c === "'") quote = '';
      active += c;
      continue;
    }
    if (c === '\\' && i + 1 < line.length) {
      active += c + line[i + 1];
      i++;
      continue;
    }
    if (quote === '"') {
      if (c === '"') quote = '';
      else if (c === '$' && line[i + 1] === '(') {
        depth++;
        active += '$(';
        i++;
        continue;
      }
      active += c;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      active += c;
      continue;
    }
    if (c === '`') backtick = !backtick;
    else if (c === '$' && line[i + 1] === '(') {
      depth++;
      active += '$(';
      i++;
      continue;
    } else if (c === ')' && depth > 0) depth--;
    if (depth > 0 || backtick) {
      active += c;
      continue;
    }
    const two = line.slice(i, i + 2);
    const op: ListOperator | null = two === '&&' || two === '||' ? two : c === ';' ? ';' : null;
    if (!op) {
      active += c;
      continue;
    }
    // ";;" is case's terminator: an error outside case.
    if (two === ';;') return { error: true, token: ';;' };
    if (!active.trim()) return { error: true, token: op };
    items.push({ command: active, before });
    before = op;
    active = '';
    i += op.length - 1;
  }
  if (active.trim()) items.push({ command: active, before });
  // "a &&" with nothing after: bash waits for the rest of the list.
  else if (before === '&&' || before === '||') return { error: true, token: null };
  return { items };
}

/** Whether an item of a list runs, given the exit code of the last command that ran. */
export const listRuns = (before: ListOperator | null, status: number) => (before === '&&' ? status === 0 : before === '||' ? status !== 0 : true);

// "755", "2775" or "u+x", "o-w", "go=r", "g+s", "+t"… → new
// rwxrwxrwx mode, where special bits take the place of the x, like ls -l:
// s/S (setuid, setgid: x present or not), t/T (sticky).
// Deliberate difference: without u/g/o/a, it applies to everyone (a) without
// taking the mask (umask) into account.
export function applyMode(current: string, rights: string): string | null {
  // The rwx permissions on one side, the special bits on the other.
  const bits = [...current].map((c, i) => (i % 3 === 2 ? (/[xst]/.test(c) ? 'x' : '-') : c));
  const specials = { u: /[sS]/.test(current[2] ?? ''), g: /[sS]/.test(current[5] ?? ''), t: /[tT]/.test(current[8] ?? '') };
  if (/^[0-7]{3,4}$/.test(rights)) {
    const digits = rights.padStart(4, '0');
    const special = Number(digits[0]);
    [...digits.slice(1)].forEach((c, i) => {
      const v = Number(c);
      bits[i * 3] = v & 4 ? 'r' : '-';
      bits[i * 3 + 1] = v & 2 ? 'w' : '-';
      bits[i * 3 + 2] = v & 1 ? 'x' : '-';
    });
    // Like GNU chmod: 3 digits don't remove a directory's setgid, 4 digits set everything.
    if (rights.length === 4) Object.assign(specials, { u: !!(special & 4), g: !!(special & 2), t: !!(special & 1) });
  } else
    for (const clause of rights.split(',')) {
      const m = /^([ugoa]*)([+\-=])([rwxst]*)$/.exec(clause);
      if (!m) return null;
      const who = (m[1] || 'a').replace('a', 'ugo');
      for (const [i, c] of ['u', 'g', 'o'].entries()) {
        if (!who.includes(c)) continue;
        ['r', 'w', 'x'].forEach((d, j) => {
          const k = i * 3 + j;
          if (m[2] === '=') bits[k] = m[3].includes(d) ? d : '-';
          else if (m[3].includes(d)) bits[k] = m[2] === '+' ? d : '-';
        });
      }
      const put = (key: 'u' | 'g' | 't', concerns: boolean, request: boolean) => {
        if (!concerns) return;
        if (m[2] === '=') specials[key] = request;
        else if (request) specials[key] = m[2] === '+';
      };
      put('u', who.includes('u'), m[3].includes('s'));
      put('g', who.includes('g'), m[3].includes('s'));
      put('t', !m[1] || m[1].includes('a') || m[1].includes('o'), m[3].includes('t'));
    }
  const withValue = (k: number, enabled: boolean, small: string) => {
    if (enabled) bits[k] = bits[k] === 'x' ? small : small.toUpperCase();
  };
  withValue(2, specials.u, 's');
  withValue(5, specials.g, 's');
  withValue(8, specials.t, 't');
  return bits.join('');
}

/** The octal mode ("2775", "644") of an rwxrwxrwx mode. */
export function octal(mode: string): string {
  const digit = (i: number) => (mode[i] === 'r' ? 4 : 0) + (mode[i + 1] === 'w' ? 2 : 0) + (/[xst]/.test(mode[i + 2]) ? 1 : 0);
  const special = (/[sS]/.test(mode[2]) ? 4 : 0) + (/[sS]/.test(mode[5]) ? 2 : 0) + (/[tT]/.test(mode[8]) ? 1 : 0);
  return `${special || ''}${digit(0)}${digit(3)}${digit(6)}`;
}

/** The mode of a new file (base 666) or directory (base 777), minus the mask (umask, e.g. "0022"). */
export function modeWithMask(directory: boolean, mask: string): string {
  const m = parseInt(mask, 8);
  const base = directory ? 0o777 : 0o666;
  const v = base & ~m;
  return [6, 3, 0].map((d) => ((v >> d) & 4 ? 'r' : '-') + ((v >> d) & 2 ? 'w' : '-') + ((v >> d) & 1 ? 'x' : '-')).join('');
}

// Readable size: 1536 → "1,5K", like du -h or ls -lh (base 1024),
// with the language's decimal separator.
export function readable(bytes: number, language = 'fr'): string {
  const units = ['', 'K', 'M', 'G'];
  let v = bytes;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u++;
  }
  const decimal = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false });
  const text = u === 0 ? String(v) : v < 10 ? decimal.format(v) : String(Math.round(v));
  return text + units[u];
}

// Grouped short options: "-czf" → c, z, f. Returns the letters and the
// arguments that are not options.
// Sorts names like ls in French (a single Collator: much faster than localeCompare on thousands of names).
export const compareNames = new Intl.Collator('fr').compare;

export function options(args: string[]): { letters: Set<string>; rest: string[] } {
  const letters = new Set<string>();
  const rest: string[] = [];
  for (const a of args) {
    if (/^-[a-zA-Z]+$/.test(a)) for (const l of a.slice(1)) letters.add(l);
    else rest.push(a);
  }
  return { letters, rest };
}
