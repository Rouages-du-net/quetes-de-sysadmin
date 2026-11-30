// ssh: connect to another machine of the simulated network (machines.ts).
// Like OpenSSH (https://man.openbsd.org/ssh, https://man.openbsd.org/ssh_config):
//   1. ~/.ssh/config (Host, HostName, User, Port, IdentityFile);
//   2. name resolution through /etc/hosts;
//   3. connection to the port: those the remote sshd listens on (22 by default);
//   4. host key: checked in ~/.ssh/known_hosts, otherwise the
//      "yes/no/[fingerprint]" question (trust on first use); on a
//      port other than 22, the host is recorded as "[name]:port"; a key
//      different from the known one stops everything (reinstalled machine,
//      or someone impersonating it);
//   5. key authentication only (like PasswordAuthentication no);
//      a private key readable by others is ignored, like the real ssh.
// The session itself is opened by the console (console.ts).
// Differences: no agent, no password, no remote command;
// shortened usage message. OpenSSH is not translated: its messages
// stay in English.

import { pfVerdict, type PfState } from '../freebsd';
import type { File } from '../world';
import type { Shell } from '../shell';
import { hostKey, privateKey, condensed, fingerprint, keyFingerprint, machineByAddress, machineName, WORKSTATION, type Machine } from '../machines';
import { allowed, methods, portsSshd } from '../sshd';
import { KEYS_BY_DEFAULT, configuration, pass, generateKey, prepare } from '../access';
import { verdict, type Firewall } from '../firewall';
import { allowedFor, digestText, isPrivateKey, principalsFor, readSignature, sign, type SshSignature } from '../sshsig';
import type { Command } from './index';

const USAGE = 'usage: ssh [-i identity_file] [-p port] destination [command [argument ...]]';

interface Destination {
  user: string;
  host: string;
  port: string;
  identities: string[];
  // The name under which known_hosts knows the host: "name", or "[name]:port" off port 22.
  known: string;
}

function resolve(game: Shell, host: string): string | null {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host;
  for (const line of (game.read('/etc/hosts') ?? '').split('\n')) {
    const [address, ...names] = line.replace(/#.*/, '').trim().split(/\s+/);
    if (names.includes(host)) return address;
  }
  return null;
}

// Mode "rw-------" → "0600".
const octal = (mode: string) =>
  '0' + [0, 3, 6].map((i) => (mode[i] === 'r' ? 4 : 0) + (mode[i + 1] === 'w' ? 2 : 0) + (mode[i + 2] === 'x' ? 1 : 0)).join('');

function authenticate(game: Shell, d: Destination, m: Machine): string {
  const output: string[] = [];
  const identities = [...new Set([...d.identities, ...KEYS_BY_DEFAULT])];
  let accepted = false;
  for (const path of identities) {
    const n = game.find(path);
    const absolute = game.resolve(path);
    if (!n || n.type !== 'file') {
      if (d.identities.includes(path)) output.push(`Warning: Identity file ${path} not accessible: No such file or directory.`);
      continue;
    }
    const mode = n.mode ?? 'rw-r--r--';
    if (mode.slice(3) !== '------') {
      output.push(
        '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
        '@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @',
        '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@',
        `Permissions ${octal(mode)} for '${absolute}' are too open.`,
        'It is required that your private key files are NOT accessible by others.',
        'This private key will be ignored.',
        `Load key "${absolute}": bad permissions`,
      );
      continue;
    }
    if (d.user === game.player && (n as File).content === privateKey(m)) {
      accepted = true;
      break;
    }
  }
  // The configuration applied by the remote server (sshd_config).
  const config: Record<string, string> | null = game.state.remoteSshd?.(m.name) ?? null;
  const refuse = accepted && config !== null && !allowed(config, d.user);
  if (accepted && !refuse) {
    game.connectionRequest = m.name;
    game.state.connectionPort = Number(d.port);
  } else output.push(`${d.user}@${d.host}: Permission denied (${config ? methods(config) : 'publickey'}).`);
  // The right key, but a server that refuses the account: you've locked yourself out.
  if (refuse && d.user === game.player) output.push(game.t('ssh-locked-out', { machine: machineName(game.t, m.name) }));
  return output.join('\n');
}

// The host key generation of the remote machine (machines.ts).
const generation = (game: Shell, m: Machine): string => game.state.remoteKey?.(m.name) ?? '';

function addKnownHost(game: Shell, d: Destination, m: Machine) {
  const line = `${d.known} ${hostKey(m, generation(game, m))}`;
  const n = game.find('~/.ssh/known_hosts');
  if (n?.type === 'file') n.content = [game.read('~/.ssh/known_hosts'), line].filter(Boolean).join('\n');
  else game.place('ssh', '~/.ssh/known_hosts', { type: 'file', content: line, lines: true });
}

// The first-connection question: yes, no, or the fingerprint itself.
function confirmer(game: Shell, d: Destination, m: Machine, prompt: string) {
  game.ask(prompt, (response) => {
    if (response === 'yes' || response === fingerprint(m, generation(game, m))) {
      addKnownHost(game, d, m);
      return [`Warning: Permanently added '${d.known}' (ED25519) to the list of known hosts.`, authenticate(game, d, m)].filter(Boolean).join('\n');
    }
    if (response === 'no') return 'Host key verification failed.';
    confirmer(game, d, m, "Please type 'yes', 'no' or the fingerprint:");
    return '';
  });
}

// The key sent by the server isn't the one in known_hosts: OpenSSH
// refuses (StrictHostKeyChecking), and says how to remove the old one.
function changedKey(game: Shell, d: Destination, m: Machine, line: number): string {
  const file = game.resolve('~/.ssh/known_hosts');
  const cadre = '@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@';
  return [
    cadre,
    '@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @',
    cadre,
    'IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!',
    'Someone could be eavesdropping on you right now (man-in-the-middle attack)!',
    'It is also possible that a host key has just been changed.',
    'The fingerprint for the ED25519 key sent by the remote host is',
    `${fingerprint(m, generation(game, m))}.`,
    'Please contact your system administrator.',
    `Add correct host key in ${file} to get rid of this message.`,
    `Offending ED25519 key in ${file}:${line}`,
    '  remove with:',
    `  ssh-keygen -f '${file}' -R '${d.known}'`,
    `Host key for ${d.known} has changed and you have requested strict checking.`,
    'Host key verification failed.',
    game.t('ssh-key-changed', { machine: machineName(game.t, m.name), fingerprint: fingerprint(m, generation(game, m)) }),
  ].join('\n');
}

// Does the target story machine manage its keys (authorized_keys, password)? Or is a jump needed?
function trueSsh(game: Shell, target: string): boolean {
  const alias = target.includes('@') ? target.slice(target.lastIndexOf('@') + 1) : target;
  // A jump requested by ~/.ssh/config (ProxyJump).
  const hop = configuration(game, alias).proxyjump?.[0];
  if (hop && hop !== 'none') return true;
  const address = resolve(game, (configuration(game, alias).hostname?.[0] ?? alias).toLowerCase());
  const m = address ? machineByAddress(address) : undefined;
  return !!m && m !== WORKSTATION && !!(game.state.remoteSession?.(m.name) as Shell | undefined)?.state.realSsh;
}

interface OptionsSsh {
  identities: string[];
  port: string;
  hop?: string;
  tunnels: string[];
  withoutSession: boolean;
  planBack: boolean;
}

/** -L [address:]port:host:port → the tunnel; null if the form is wrong. */
function readTunnel(text: string): { port: number; host: string; remotePort: number } | null {
  const m = /^(?:[^:]+:)?(\d+):([^:]+):(\d+)$/.exec(text);
  return m ? { port: Number(m[1]), host: m[2], remotePort: Number(m[3]) } : null;
}

function completeSsh(game: Shell, target: string, command: string[], o: OptionsSsh): string {
  for (const t of o.tunnels) if (!readTunnel(t)) return game.error(`Bad local forwarding specification '${t}'`);
  const jumps = prepare(game, target, { identities: o.identities, port: o.port, hop: o.hop });
  if (typeof jumps === 'string') return game.error(jumps);
  const last = jumps.at(-1)!;
  return pass(game, jumps, () => {
    // Tunnels: a port of this machine leads to a service as seen from the remote machine.
    for (const t of o.tunnels.map(readTunnel)) {
      const to = t!.host === 'localhost' || t!.host === '127.0.0.1' ? last.shell : null;
      const address = to ? null : resolve(last.shell, t!.host);
      const internal = address ? last.shell.internal_().find((h) => h.address === address) : null;
      const shell = to ?? (internal ? last.shell.internal(internal.name) : null);
      if (!shell) continue;
      // The tunnel lives as long as this ssh process runs (kill closes it).
      const pid = 4100 + (game.state.tunnels?.length ?? 0) * 7;
      // Through an address other than localhost, a service listening only on 127.0.0.1 stays unreachable.
      (game.state.tunnels ??= []).push({ port: t!.port, shell, remotePort: t!.remotePort, machine: last.machine.name, pid, loop: !!to });
      (game.state.process ??= []).push({
        pid,
        user: game.who,
        cpu: 0,
        mem: 0.1,
        command:
          `ssh ${['-f', '-N'].filter((x) => (x === '-f' ? o.planBack : o.withoutSession)).join(' ')} -L ${o.tunnels.join(' -L ')} ${target}`.replace(
            /\s+/g,
            ' ',
          ),
      });
    }
    // A remote command: it runs under the remote account, its output comes back here.
    if (command.length) {
      const before = last.shell.who;
      last.shell.who = last.user;
      try {
        const r = last.shell.underCommand(command.join(' '), last.shell.home, (last.shell.accounts.users[last.user]?.shell ?? '/bin/bash').endsWith('/bash') ? 'bash' : 'sh');
        game.status = r.code;
        return r.output;
      } finally {
        last.shell.who = before;
      }
    }
    if (o.withoutSession) return o.planBack ? '' : game.t('ssh-without-back-plan');
    if (jumps.length === 1 && last.story) game.connectionRequest = last.story;
    else game.sessionRequest = { shell: last.shell, domain: last.machine.domain, address: last.machine.address, via: jumps[0].story };
    return '';
  });
}

// ssh -G: the options that would apply (an excerpt, in OpenSSH's order), without connecting.
function configurationEffective(game: Shell, target: string, o: { identities: string[]; port: string; hop?: string }): string {
  const [user, alias] = target.includes('@') ? [target.slice(0, target.lastIndexOf('@')), target.slice(target.lastIndexOf('@') + 1)] : [null, target];
  const c = configuration(game, alias);
  const hop = o.hop ?? c.proxyjump?.[0];
  const identities = [...o.identities, ...(c.identityfile ?? [])];
  return [
    `host ${alias}`,
    `user ${user ?? c.user?.[0] ?? game.who}`,
    `hostname ${(c.hostname?.[0] ?? alias).toLowerCase()}`,
    `port ${o.port || c.port?.[0] || '22'}`,
    ...(hop ? [`proxyjump ${hop}`] : []),
    ...(identities.length ? identities : KEYS_BY_DEFAULT).map((i) => `identityfile ${i}`),
  ].join('\n');
}

// The key's picture (randomart), like ssh-keygen: the "drunken bishop" starts
// at the centre of a 17 × 9 board and moves diagonally according to each
// pair of bits of the fingerprint; the more a square is visited, the denser its
// character. S: the start, E: the end.
function randomart(emp: string): string[] {
  const [L, H] = [17, 9];
  const visits = Array.from({ length: H }, () => Array<number>(L).fill(0));
  let [x, y] = [8, 4];
  // The 32 bytes of the fingerprint (derived from it, always the same).
  for (let o = 0; o < 32; o++)
    for (let b = parseInt(condensed(emp + o).slice(0, 2), 16), k = 0; k < 4; k++, b >>= 2) {
      x = Math.max(0, Math.min(L - 1, x + (b & 1 ? 1 : -1)));
      y = Math.max(0, Math.min(H - 1, y + (b & 2 ? 1 : -1)));
      visits[y][x]++;
    }
  const symbols = ' .o+=*BOX@%&#/^';
  return visits.map(
    (line, j) =>
      `|${line.map((n, i) => (i === 8 && j === 4 ? 'S' : i === x && j === y ? 'E' : symbols[Math.min(n, symbols.length - 1)])).join('')}|`,
  );
}

// ssh-keygen without -R/-F/-l: a new key pair (ed25519), like
// ssh-keygen -t ed25519 [-C comment] [-N passphrase] [-f file]. The
// questions (file, passphrase) are only asked for what is missing.
function generate(game: Shell, args: string[]): string {
  const value = (o: string) => (args.includes(o) ? args[args.indexOf(o) + 1] : undefined);
  const type = value('-t') ?? 'ed25519';
  if (type !== 'ed25519') return game.error(game.t('ssh-keygen-type', { type }));
  const comment = value('-C') ?? `${game.who}@${game.hostName}`;
  const byDefault = `${game.resolve('~')}/.ssh/id_ed25519`;
  const lines = ['Generating public/private ed25519 key pair.'];
  const write = (file: string, phrase: string): string => {
    const path = game.resolve(file.replace(/^~/, game.home));
    const directory = path.replace(/\/[^/]+$/, '');
    if (!game.exists(directory)) {
      if (directory !== `${game.resolve('~')}/.ssh`) return `Saving key "${path}" failed: No such file or directory`;
      game.place('ssh-keygen', directory, { type: 'directory', children: {}, owner: game.who, mode: 'rwx------' });
      lines.push(`Created directory '${directory}'.`);
    }
    const n = (game.state.generatedKeys = ((game.state.generatedKeys as number | undefined) ?? 0) + 1);
    const key = generateKey(`${game.host}:${game.who}:${path}:${n}`, comment);
    for (const [c, content, mode] of [
      [path, key.isPrivate, 'rw-------'],
      [`${path}.pub`, key.isPublic, 'rw-r--r--'],
    ] as const) {
      const old = game.find(c);
      if (old?.type === 'file') Object.assign(old, { content, mode, lines: true, size: undefined });
      else {
        const e = game.place('ssh-keygen', c, { type: 'file', content, lines: true, owner: game.who, mode });
        if (e) return `Saving key "${path}" failed: Permission denied`;
      }
    }
    if (phrase) (game.state.passPhrases ??= {})[path] = phrase;
    else if (game.state.passPhrases) delete game.state.passPhrases[path];
    const emp = keyFingerprint(key.isPublic);
    const art = randomart(emp);
    return [
      ...lines,
      `Your identification has been saved in ${path}`,
      `Your public key has been saved in ${path}.pub`,
      'The key fingerprint is:',
      `${emp} ${comment}`,
      "The key's randomart image is:",
      '+--[ED25519 256]--+',
      ...art,
      '+----[SHA256]-----+',
    ].join('\n');
  };
  // The passphrase (twice), unless -N gives it.
  const phrase = (file: string): string => {
    const data = value('-N');
    if (data !== undefined) return write(file, data);
    game.ask(
      'Enter passphrase (empty for no passphrase):',
      (first) => {
        game.ask(
          'Enter same passphrase again:',
          (seconde) => (seconde === first ? write(file, first) : 'Passphrases do not match.  Try again.'),
          true,
        );
        return '';
      },
      true,
    );
    return '';
  };
  // The file: -f, otherwise the question; if it exists, ask before overwriting.
  const file = (path: string): string => {
    if (!game.exists(path)) return phrase(path);
    game.ask(`${game.resolve(path)} already exists.\nOverwrite (y/n)?`, (r) => (r.trim().toLowerCase().startsWith('y') ? phrase(path) : ''));
    return '';
  };
  const f = value('-f');
  if (f) return [lines.shift(), file(f)].filter(Boolean).join('\n');
  game.ask(`Enter file in which to save the key (${byDefault}):`, (r) => file(r.trim() || byDefault));
  return lines.shift()!;
}

// ssh-keygen -Y (https://man.openbsd.org/ssh-keygen#Y): sign a file with
// a private key (namespace -n: "file", "git"…), verify a signature against
// an allowed_signers file (-f) for a principal (-I), find the principals of
// a signature, check it without an identity. See ../sshsig.ts.
// What ssh-keygen says on its error output (Signing file…, Good "file"
// signature…) is written there, with the exit code 0.
function signing(game: Shell, args: string[], input: string | null): string {
  const usage = 'usage: ssh-keygen -Y find-principals -s signature_file -f allowed_signers_file\n       ssh-keygen -Y check-novalidate -n namespace -s signature_file\n       ssh-keygen -Y sign -f key_file -n namespace file [-O option] ...\n       ssh-keygen -Y verify -f allowed_signers_file -I signer_identity\n                  -n namespace -s signature_file [-r krl_file] [-O option]';
  const values: Record<string, string> = {};
  const files: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (['-Y', '-f', '-n', '-I', '-s', '-O', '-r'].includes(a)) {
      const v = args[++i];
      if (v === undefined) return game.error(`ssh-keygen: option requires an argument -- ${a.slice(1)}\n${usage}`, 255);
      values[a] = v;
    } else if (a.startsWith('-')) return game.error(`ssh-keygen: illegal option -- ${a.slice(1, 2)}\n${usage}`, 255);
    else files.push(a);
  }
  const action = values['-Y'];
  const say = (text: string) => {
    game.error(text);
    game.status = 0;
    return '';
  };
  const readable = (path: string): string | null => {
    const n = game.find(path);
    if (n?.type !== 'file' || !game.can(n, 'r')) return null;
    return game.read(path);
  };
  const signature = (): SshSignature | 'missing' | 'invalid' => {
    const text = readable(values['-s'] ?? '');
    if (text === null) return 'missing';
    return readSignature(text) ?? 'invalid';
  };
  if (action === 'sign') {
    const keyFile = values['-f'];
    const namespace = values['-n'];
    if (!keyFile) return game.error('Too few arguments for sign: missing key', 255);
    if (!namespace) return game.error('Too few arguments for sign: missing namespace', 255);
    // The private key: the file, or the one next to a .pub (without an agent).
    let key = readable(keyFile);
    if (!isPrivateKey(key) && keyFile.endsWith('.pub')) key = readable(keyFile.slice(0, -4));
    if (!isPrivateKey(key)) return game.error(`Couldn't load key ${keyFile}: ${game.exists(keyFile) ? 'invalid format' : 'No such file or directory'}`, 255);
    if (!files.length) return sign(key!, namespace, input ?? '');
    const said: string[] = [];
    for (const file of files) {
      const text = readable(file);
      if (text === null) return game.error(`${said.join('\n')}${said.length ? '\n' : ''}Couldn't open ${file}: ${game.exists(file) ? 'Permission denied' : 'No such file or directory'}`, 255);
      said.push(`Signing file ${file}`);
      const out = `${file}.sig`;
      const old = game.find(out);
      const armour = sign(key!, namespace, text);
      if (old?.type === 'file') {
        if (!game.can(old, 'w')) return game.error(`${said.join('\n')}\nCouldn't open ${out}: Permission denied`, 255);
        Object.assign(old, { content: armour, lines: true, size: undefined });
      } else {
        const e = game.place('ssh-keygen', out, { type: 'file', content: armour, lines: true, owner: game.who, mode: 'rw-r--r--' });
        if (e) return game.error(`${said.join('\n')}\nCouldn't open ${out}: Permission denied`, 255);
      }
      said.push(`Write signature to ${out}`);
    }
    return say(said.join('\n'));
  }
  if (action === 'verify' || action === 'check-novalidate') {
    const namespace = values['-n'];
    if (!values['-s'] || !namespace || (action === 'verify' && (!values['-f'] || !values['-I']))) return game.error(`Too few arguments for ${action}`, 255);
    const s = signature();
    if (s === 'missing') return game.error(`Couldn't open ${values['-s']}: No such file or directory`, 255);
    if (s === 'invalid') return game.error("Couldn't parse signature: invalid format\nCould not verify signature.", 255);
    if (s.namespace !== namespace) return game.error('Signature verification failed: incorrect signature namespace\nCould not verify signature.', 255);
    if (s.digest !== digestText(input ?? '')) return game.error('Signature verification failed: incorrect signature\nCould not verify signature.', 255);
    const fp = keyFingerprint(s.key);
    if (action === 'check-novalidate') return say(`Good "${namespace}" signature with ED25519 key ${fp}`);
    const allowed = readable(values['-f']);
    if (allowed === null) return game.error(`Couldn't open ${values['-f']}: No such file or directory\nCould not verify signature.`, 255);
    if (!allowedFor(allowed, s.key, values['-I'], namespace)) return game.error('Could not verify signature.', 255);
    return `Good "${namespace}" signature for ${values['-I']} with ED25519 key ${fp}`;
  }
  if (action === 'find-principals') {
    if (!values['-s'] || !values['-f']) return game.error('Too few arguments for find-principals', 255);
    const s = signature();
    if (s === 'missing') return game.error(`Couldn't open ${values['-s']}: No such file or directory`, 255);
    if (s === 'invalid') return game.error("Couldn't parse signature: invalid format", 255);
    const allowed = readable(values['-f']);
    const found = allowed === null ? [] : principalsFor(allowed, s.key);
    return found.length ? found.join('\n') : game.error('No principal matched.', 1);
  }
  return game.error(usage, 255);
}

export const SSH: Record<string, Command> = {
  // A manual page from section 5 (files): it isn't a command (man ssh_config).
  ssh_config: { section: 5, launch: () => '' },
  ssh: {
    launch: ({ args, game }) => {
      const identities: string[] = [];
      let port = '';
      let hop: string | undefined;
      const tunnels: string[] = [];
      let withoutSession = false;
      let planBack = false;
      const rest: string[] = [];
      for (let i = 0; i < args.length; i++) {
        if (['-i', '-p', '-J', '-L'].includes(args[i])) {
          const value = args[++i];
          if (value === undefined) return game.error(`option requires an argument -- ${args[i - 1].slice(1)}\n${USAGE}`);
          if (args[i - 1] === '-i') identities.push(value);
          else if (args[i - 1] === '-p') port = value;
          else if (args[i - 1] === '-J') hop = value;
          else tunnels.push(value);
        } else if (args[i] === '-G') {
          continue;
        } else if (/^-[Nf]+$/.test(args[i])) {
          if (args[i].includes('N')) withoutSession = true;
          if (args[i].includes('f')) planBack = true;
        } else if (rest.length === 0 && /^-./.test(args[i])) return game.error(`unknown option -- ${args[i].slice(1)}\n${USAGE}`);
        else rest.push(args[i]);
      }
      const [target, ...command] = rest;
      if (!target) return game.error(USAGE);
      if (args.includes('-G')) return configurationEffective(game, target, { identities, port, hop });
      // The "real" ssh (acces.ts): jumps, tunnels, internal network, machines where you manage your keys.
      if (game.host !== 'desk' || hop || tunnels.length || withoutSession || trueSsh(game, target))
        return completeSsh(game, target, command, { identities, port, hop, tunnels, withoutSession, planBack });
      const [givesUser, alias] = target.includes('@') ? [target.slice(0, target.lastIndexOf('@')), target.slice(target.lastIndexOf('@') + 1)] : [null, target];
      const config = configuration(game, alias);
      const host = (config.hostname?.[0] ?? alias).toLowerCase();
      const targetsPort = port || config.port?.[0] || '22';
      const d: Destination = {
        user: givesUser ?? config.user?.[0] ?? game.who,
        host,
        port: targetsPort,
        identities: [...identities, ...(config.identityfile ?? [])],
        known: targetsPort === '22' ? host : `[${host}]:${targetsPort}`,
      };
      const address = resolve(game, d.host);
      if (!address) return game.error(`ssh: Could not resolve hostname ${d.host}: Name or service not known`);
      const m = machineByAddress(address);
      // The workstation has no SSH server; machines listen on their sshd's ports.
      if (m === WORKSTATION || address.startsWith('127.')) return game.error(`ssh: connect to host ${d.host} port ${d.port}: Connection refused`);
      const listening = m ? portsSshd(game.state.remoteSshd?.(m.name)) : [];
      if (m && !listening.includes(Number(d.port)))
        return game.error(
          `ssh: connect to host ${d.host} port ${d.port}: Connection refused` +
            // A server you moved yourself: remind where it listens.
            (listening.join() !== '22' ? `\n${game.t('ssh-other-port', { machine: machineName(game.t, m.name), port: d.port, ports: listening.join(', ') })}` : ''),
        );
      if (!m) return game.error(`ssh: connect to host ${d.host} port ${d.port}: No route to host`);
      // The remote fail2ban banned the workstation: on Debian, the default action
      // rejects (REJECT) the address's packets to the jail's ports.
      if ((game.state.remoteBanned?.(m.name, Number(d.port)) ?? []).includes(WORKSTATION.address))
        return game.error(
          `ssh: connect to host ${d.host} port ${d.port}: Connection refused\n` + game.t('ssh-banned', { machine: machineName(game.t, m.name), address: WORKSTATION.address }),
        );
      // The remote firewall: deny leaves you waiting (timeout), reject refuses at once.
      const pf: Firewall | null = game.state.remoteFirewall?.(m.name) ?? null;
      const bsdPf: PfState | null = game.state.remotePf?.(m.name) ?? null;
      const pass = pf ? verdict(pf, Number(d.port), WORKSTATION.address) : bsdPf ? pfVerdict(bsdPf, Number(d.port), WORKSTATION.address) : 'accepted';
      if (pass !== 'accepted')
        return game.error(
          `ssh: connect to host ${d.host} port ${d.port}: ${pass === 'blocked' ? 'Connection timed out' : 'Connection refused'}\n` +
            game.t('ssh-firewall', { machine: machineName(game.t, m.name) }),
        );
      const remarque = command.length ? game.t('ssh-command-remote') + '\n' : '';
      const lines = (game.read('~/.ssh/known_hosts') ?? '').split('\n');
      const key = hostKey(m, generation(game, m));
      const number = lines.findIndex((l) => l.split(' ')[0].split(',').includes(d.known));
      if (number >= 0) {
        if (lines[number].endsWith(` ${key}`)) return remarque + authenticate(game, d, m);
        return game.error(changedKey(game, d, m, number + 1));
      }
      // The same key already known under another name (the same host, on port 22): OpenSSH points it out.
      const other = lines.map((l, i) => [l, i + 1] as const).filter(([l]) => l.endsWith(` ${key}`));
      const file = game.resolve('~/.ssh/known_hosts');
      confirmer(game, d, m, 'Are you sure you want to continue connecting (yes/no/[fingerprint])?');
      return [
        remarque.trim(),
        `The authenticity of host '${d.known} (${d.port === '22' ? address : `[${address}]:${d.port}`})' can't be established.`,
        `ED25519 key fingerprint is ${fingerprint(m, generation(game, m))}.`,
        ...(other.length
          ? ['This host key is known by the following other names/addresses:', ...other.map(([l, i]) => `    ${file}:${i}: ${l.split(' ')[0]}`)]
          : ['This key is not known by any other names.']),
      ]
        .filter(Boolean)
        .join('\n');
    },
  },
  // ssh-keygen (https://man.openbsd.org/ssh-keygen): only managing
  // known_hosts (-R, -F) and fingerprints (-l). Difference: it doesn't create
  // keys (the game provides them).
  'ssh-keygen': {
    ownOptions: true,
    launch: ({ args, game, input }) => {
      if (args.includes('-Y')) return signing(game, args, input);
      const usage = 'usage: ssh-keygen [-t ed25519] [-C comment] [-N passphrase] [-f file] ; ssh-keygen [-l] [-f file] [-F hostname] [-R hostname]';
      let file = '~/.ssh/known_hosts';
      let action: 'R' | 'F' | 'l' | null = null;
      let host = '';
      // Grouped short options, like getopt: -lf FILE is -l -f FILE.
      args = args.flatMap((a) => (/^-[A-Za-z]{2,}$/.test(a) ? [...a.slice(1)].map((l) => `-${l}`) : [a]));
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-t' || a === '-C' || a === '-N' || a === '-b') {
          if (args[++i] === undefined) return game.error(`ssh-keygen: option requires an argument -- ${a.slice(1)}\n${usage}`);
        } else if (a === '-f' || a === '-R' || a === '-F') {
          const value = args[++i];
          if (value === undefined) return game.error(`ssh-keygen: option requires an argument -- ${a.slice(1)}\n${usage}`);
          if (a === '-f') file = value;
          else [action, host] = [a.slice(1) as 'R' | 'F', value];
        } else if (a === '-l') action ??= 'l';
        else if (a.startsWith('-')) return game.error(`ssh-keygen: illegal option -- ${a.slice(1, 2)}\n${usage}`);
        else return game.error(usage);
      }
      if (!action) return generate(game, args);
      const path = game.resolve(file);
      const n = game.find(file);
      if (!n || n.type !== 'file') return game.error(`${path}: No such file or directory`);
      if (!game.can(n, 'r')) return game.error(`${path}: Permission denied`);
      const lines = (game.read(file) ?? '').split('\n').filter(Boolean);
      if (action === 'l')
        return lines
          .map((l) => {
            const [name, ...key] = l.split(' ');
            // A known_hosts line starts with the name; a .pub key ends with a comment.
            return name.startsWith('ssh-')
              ? `256 ${keyFingerprint(l)} ${key.slice(1).join(' ') || 'no comment'} (ED25519)`
              : `256 ${keyFingerprint(key.join(' '))} ${name} (ED25519)`;
          })
          .join('\n');
      const found = lines.map((l, i) => [l, i + 1] as const).filter(([l]) => l.split(' ')[0].split(',').includes(host));
      if (action === 'F') {
        if (!found.length) return '';
        return found.flatMap(([l, i]) => [`# Host ${host} found: line ${i}`, l]).join('\n');
      }
      if (!found.length) return game.error(`Host ${host} not found in ${path}`);
      if (!game.can(n, 'w')) return game.error(`${path}: Permission denied`);
      game.place('ssh-keygen', `${file}.old`, { ...n, read: undefined });
      n.content = lines.filter((l) => !found.some(([t]) => t === l)).join('\n');
      return [
        ...found.map(([, i]) => `# Host ${host} found: line ${i}`),
        `${path} updated.`,
        `Original contents retained as ${path}.old`,
      ].join('\n');
    },
  },
  // exit is a shell builtin (shell.ts); this entry is for the manual.
  exit: { launch: () => '' },
};
