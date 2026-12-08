// Story "The Ghost Net" — chapter "The Endgame Leak": the thread the trap
// kept is pulled. The relay (203.0.113.9, TEST-NET-3) still honours the
// beacon's callback credential, and the handler's drop holds his own book:
// the runbook, the contacts, the splits, and the file with a name in it.
// The chain, in the order that keeps it safe: read before you copy (ssh),
// copy before you pack (scp -r), prove the mirror (sha256sum -c), pack it
// (tar), make it unreadable (gpg -c), send it to the press intake
// (198.51.100.250, TEST-NET-2, scp again) — and only then leave nothing
// behind (rm -r of the mirror and of the implant's folder). The counter-
// trace of the design brief ticks with the work: it starts at 18%, every
// command the chapter's machines see advances it by one (a misstep by
// five more), the display rides with the output, and at 100% the trace
// lands — the run ends unwon, whatever the pipeline had reached
// (re-opening the chapter makes a fresh one).
// Objective checked on the state: the handler's files mirrored under
// ~/case, the manifest verified, an encrypted archive at the intake,
// and the machine cleaned (the case gone, /var/lib/.sysupdate gone).
// Sources: https://man.openbsd.org/scp, https://man7.org/linux/man-pages/man1/tar.1.html,
// https://www.gnupg.org/documentation/manuals/gnupg/, https://man7.org/linux/man-pages/man1/sha256sum.1.html

import { d, f, type Chapter, type Directory, type File, type InternalHost, type Node } from '../world';
import { newSystemd, type Systemd } from '../systemd';
import type { Game, Shell } from '../shell';
import { ghostWorld, file, HOME, PASSWORD, STASH } from './ghost-net';
import { BEACON_HOST, HANDLER_RELAY, IMPLANT_BINARY, IMPLANT_UNIT } from './meltdown';

// The beacon's callback credential: how the implant's drop account opens
// the relay (the same constraint as the other internal hosts: the session
// runs as the player's account, so the credential is a password for it).
export const RELAY_PASSWORD = 'N4bV7cX1zM5kJ8wQ-p2Rs';
// The press intake Ghost_Net set up: an address, an account, a password in
// his message. TEST-NET-2, like the crew's own range — not the relay's.
export const PRESS_RELAY = '198.51.100.250';
export const PRESS_PASSWORD = 'Wq5rT8yU2oP7aS9d-f1Gx';
// The working folder, on shadow.
export const CASE = '~/case';
// The counter-trace of the design brief: the military trackers advance on
// every command the chapter's machines see, a misstep costs five more,
// and at 100% the trace lands (the run is over, whatever the pipeline
// had reached). The display rides with the output.
export const TRACE_START = 18;
export const TRACE_STEP = 1;
export const TRACE_MISSTEP = 5;
export const TRACE_WARN = 60;
export const TRACE_LANDS = 100;
// What proves each piece of the handler's book, wherever the mirror sits.
export const RUNBOOK_MARKER = 'one rotation';
export const CONTACTS_MARKER = 'the fixer';
export const PAYMENTS_MARKER = 'bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh';
export const CAPTAIN_MARKER = 'Igor Karenin';

export const BEACON_CONFIG = `# systemupd - relay configuration
relay=${BEACON_HOST}:443
interval=300s
spool=/var/lib/.sysupdate/outbox
account=you
callback=${RELAY_PASSWORD}
note: rotate the relay on every deployment`;

// The handler's book, as the drop holds it (untranslated, like every log).
export const RUNBOOK = `HANDLER RUNBOOK - the relay side

- the relay rotates on every deployment; the beacon's config carries
  the address and the drop account's callback credential.
- collection: each Friday the outbox goes to the cold wallet, then
  the spool is burned. Nothing stays longer than one rotation.
- if a beacon goes quiet twice, assume the room is loud: burn the
  relay, rotate, and let the fixer open a new channel.
- you never meet anyone. The fixer speaks for you; you speak through
  the dispatch channels; the crew knows a logo, not a face.`;

export const CONTACTS = `CONTACTS - the captain's book (handles only)

PHOBOS_GROUP   the brand; the crew answers to it, the mark pays it
VELOCE-IT      the mark; pays quarterly, books it as storage
the fixer      moves the coin; no name, one channel
the landlord   above the captain; never named, one letterbox
g_n            unknown - flagged after the staging leak; watch`;

export const PAYMENTS = `COLLECTIONS - the splits (the captain's cut)
wallet: bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh

2026-06-30  4.810 in   crew 2.100  fixer 0.480  tools 0.240  captain 1.990
2026-09-30  5.225 in   crew 2.280  fixer 0.520  tools 0.260  captain 2.165
2026-12-31  4.970 in   crew 2.170  fixer 0.500  tools 0.250  captain 2.050
2027-03-31  6.415 in   crew 2.800  fixer 0.640  tools 0.320  captain 2.655

note: the mark's own ledger books these quarters as
"offsite storage services - EU region". Ask the mark.`;

export const CAPTAIN = `HANDLER FILE - the name behind the brand

name        Igor Karenin
rank        captain (callsign KARENIN)
role        handler, the PHOBOS_GROUP affiliate - the rent collector
record      army signals, then a secondment the file does not name
pattern     rotates the relay on every deployment; collects through
            the Cayman wallet; meets no one; speaks through the
            dispatch channels
note        the crew believes the sponsor is a vendor; the sponsor
            believes the crew is disposable. Karenin is the only one
            who has spoken to both.`;

// The manifest the drop keeps of its own book (the digests of the four
// files above, as sha256sum wrote them).
export const SUMS = `9e9d102c253ef34b7d3530b1c139e462efb12870139e3f37c3c20fe12c6471c2  runbook.md
d05ee148cd0b6d029a30fc0c7386288ac466cfcfbbae061d99493e1b2fd6c022  contacts.txt
505316ee9ceac5765764452a81b9dbafc4b5a9a0da7120e5c682f1f367afd91a  payments.txt
30b6a66db05823a8f98562ebea83ca8cd51f57412866334e99db9036b26d2ed2  captain.txt`;

const NOW = Date.UTC(2027, 11, 4, 8, 40, 0);
const BOOT = Date.UTC(2027, 10, 3, 21, 2, 0);
const proc = (pid: number, user: string, command: string) => ({ pid, user, cpu: 0, mem: 0.3, command });

/** The files under a place, with their names, wherever they sit under it. */
function entriesUnder(j: Game, place: string): { name: string; node: Node }[] {
  const out: { name: string; node: Node }[] = [];
  const walk = (dir: Directory, prefix: string) => {
    for (const [key, child] of Object.entries(dir.children)) {
      const path = prefix ? `${prefix}/${key}` : key;
      if (child.type === 'file') out.push({ name: path, node: child });
      else walk(child, path);
    }
  };
  const n = j.find(place);
  if (n?.type === 'directory') walk(n, '');
  return out;
}

/** A marker in a file's content, somewhere under the case. */
const caseHas = (j: Game, marker: string) =>
  entriesUnder(j, CASE).some((e) => {
    const c = e.node.type === 'file' ? (e.node as File).content : null;
    return typeof c === 'string' && c.includes(marker);
  });

/** The mirror is complete: the four pieces of the book are under the case. */
export const mirrored = (j: Game) => caseHas(j, RUNBOOK_MARKER) && caseHas(j, CONTACTS_MARKER) && caseHas(j, PAYMENTS_MARKER) && caseHas(j, CAPTAIN_MARKER);

/** The manifest was checked and everything it listed matched. */
export const verified = (j: Game) => ((j.state.sha256Checked as { ok: number; failed: number }[] | undefined) ?? []).some((c) => c.ok >= 3 && c.failed === 0);

/** An archive of the folder exists under the case. */
export const bundled = (j: Game) => entriesUnder(j, CASE).some((e) => /\.(tar\.gz|tgz)$/.test(e.name));

/** An encrypted message (a gpg -c output) exists under the case. */
export const encrypted = (j: Game) => entriesUnder(j, CASE).some((e) => e.node.type === 'file' && (e.node as File).crypto?.kind === 'message');

/** The press intake holds at least one encrypted submission. */
export const transmitted = (j: Game) => {
  const press = (j as Shell).internal('press');
  if (!press) return false;
  return entriesUnder(press as unknown as Game, '/home/you').some((e) => e.node.type === 'file' && (e.node as File).crypto?.kind === 'message');
};

/** Nothing left to read: the case emptied or gone, the implant's folder gone. */
export const wiped = (j: Game) => {
  const n = j.find(CASE);
  const caseClean = !n || (n.type === 'directory' && Object.keys(n.children).length === 0);
  return caseClean && !j.find(STASH);
};

/** The counter-trace's progress, and the trace that landed. */
export const traceOf = (j: Game) => (((j as Shell).principal.state.trace as number | undefined) ?? TRACE_START);
export const burned = (j: Game) => (j as Shell).principal.state.burned === true;

/**
 * The counter-trace, ticking on every command of the chapter, on every
 * machine it runs on (the principal and both relays): the display rides
 * with the output, and at 100% the trace lands and closes the run.
 */
function counterTrace(j: Game): string | void {
  const p = (j as Shell).principal;
  const misstep = j.last.errors.length > 0;
  const trace = traceOf(j) + TRACE_STEP + (misstep ? TRACE_MISSTEP : 0);
  p.state.trace = Math.min(trace, TRACE_LANDS);
  if (trace >= TRACE_LANDS) {
    p.state.burned = true;
    return `[TRACEUR GOUVERNEMENTAL : ${TRACE_LANDS}%]\n[TRACE COMPLETE]`;
  }
  return `[TRACEUR GOUVERNEMENTAL : ACTIF - ${p.state.trace}%]`;
}

/** The relay, as the callback session sees it: the drop, nothing else. */
function relayHost(): InternalHost {
  return {
    address: HANDLER_RELAY,
    domain: 'cdn-updates.example',
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'hostname', 'date', 'exit'],
    accounts: () => ({ users: { you: { uid: 1000, group: 'you', home: '/home/you', gecos: 'drop' } }, groups: { you: { gid: 1000, members: [] } } }),
    state: () => ({
      sshd: { load: { passwordauthentication: 'yes', pubkeyauthentication: 'yes' } },
      passwords: { you: RELAY_PASSWORD },
    }),
    afterCommand: counterTrace,
    createWorld: (): Directory =>
      d(
        {
          etc: d({ hostname: file('edge-04'), hosts: file(`127.0.0.1\tlocalhost\n::1\tlocalhost ip6-localhost ip6-loopback`, 'root', 'rw-r--r--') }, undefined, { owner: 'root' }),
          home: d(
            {
              you: d(
                {
                  karenin: d(
                    {
                      'runbook.md': f(RUNBOOK, { lines: true, owner: 'you' }),
                      'contacts.txt': f(CONTACTS, { lines: true, owner: 'you' }),
                      'payments.txt': f(PAYMENTS, { lines: true, owner: 'you' }),
                      'captain.txt': f(CAPTAIN, { lines: true, owner: 'you' }),
                      SHA256SUMS: f(SUMS, { lines: true, owner: 'you' }),
                    },
                    undefined,
                    { owner: 'you', mode: 'rwx------' },
                  ),
                },
                undefined,
                { owner: 'you', mode: 'rwx------' },
              ),
            },
            undefined,
            { owner: 'root' },
          ),
          root: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
        },
        undefined,
        { owner: 'root' },
      ),
  };
}

/** The press intake: a home with an incoming folder, and nothing to read. */
function pressHost(): InternalHost {
  return {
    address: PRESS_RELAY,
    domain: 'press-relay.example',
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'hostname', 'date', 'exit'],
    accounts: () => ({ users: { you: { uid: 1000, group: 'you', home: '/home/you', gecos: 'press intake' } }, groups: { you: { gid: 1000, members: [] } } }),
    state: () => ({
      sshd: { load: { passwordauthentication: 'yes', pubkeyauthentication: 'yes' } },
      passwords: { you: PRESS_PASSWORD },
    }),
    afterCommand: counterTrace,
    createWorld: (): Directory =>
      d(
        {
          etc: d({ hostname: file('press'), hosts: file(`127.0.0.1\tlocalhost\n::1\tlocalhost ip6-localhost ip6-loopback`, 'root', 'rw-r--r--') }, undefined, { owner: 'root' }),
          home: d(
            {
              you: d({ incoming: d({}, undefined, { owner: 'you', mode: 'rwxr-xr-x' }) }, undefined, { owner: 'you', mode: 'rwx------' }),
            },
            undefined,
            { owner: 'root' },
          ),
          root: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
        },
        undefined,
        { owner: 'root' },
      ),
  };
}

export const endgameLeak: Chapter = {
  id: 'endgame-leak',
  number: 7,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'ssh', 'scp', 'cp', 'mkdir', 'mv', 'rm', 'du', 'df', 'echo', 'sha256sum', 'tar', 'gpg', 'tee', 'hostname', 'date', 'exit'],
  home: HOME,
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['relay', 'mirror', 'verify', 'bundle', 'encrypt', 'transmit', 'wipe', 'end'],
  password: PASSWORD,
  afterCommand: counterTrace,
  hosts: {
    'edge-04': relayHost(),
    press: pressHost(),
  },
  state: () => ({
    trace: TRACE_START,
    systemd: newSystemd('shadow', BOOT, NOW, {
      ssh: { description: 'OpenBSD Secure Shell server', active: true, executable: 'sshd', process: [proc(642, 'root', 'sshd: /usr/sbin/sshd -D')] },
      cron: { description: 'Regular background program processing daemon', active: true, executable: 'cron', process: [proc(588, 'root', '/usr/sbin/cron -f')] },
      systemupd: {
        description: 'System Update Service',
        state: 'inactive',
        active: false,
        executable: '/var/lib/.sysupdate/systemupd',
      },
    }),
  }),
  createWorld: (t) => {
    const w = ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('endgame-leak-message-ghost-net'), { lines: true }),
      },
      etc: {
        'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }),
        systemd: d({ system: d({ 'systemupd.service': f(IMPLANT_UNIT, { lines: true, owner: 'root' }) }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }),
      },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      var: {
        lib: {
          '.sysupdate': d(
            {
              systemupd: f(IMPLANT_BINARY, { lines: true, owner: 'root', mode: 'rwxr-xr-x' }),
              '.beacon': f(BEACON_CONFIG, { lines: true, owner: 'root' }),
              outbox: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
            },
            undefined,
            { owner: 'root', mode: 'rwx------' },
          ),
        },
      },
    });
    // The trap of chapter 6 still stands: the beacon's name points home.
    const etc = w.children.etc;
    const hosts = etc?.type === 'directory' ? etc.children.hosts : null;
    if (hosts?.type === 'file' && typeof hosts.content === 'string') hosts.content = `${hosts.content}\n127.0.0.1\t${'cdn-updates.example'}`;
    return w;
  },
  events: [
    { id: 'relay', condition: (j) => j.last.output.includes(RELAY_PASSWORD), message: (j) => j.t('endgame-leak-event-relay') },
    { id: 'warning', condition: (j) => traceOf(j) >= TRACE_WARN && !burned(j), message: (j) => j.t('endgame-leak-event-warning') },
    { id: 'mirror', condition: mirrored, message: (j) => j.t('endgame-leak-event-mirror') },
    { id: 'verify', condition: verified, message: (j) => j.t('endgame-leak-event-verify') },
    { id: 'bundle', condition: bundled, message: (j) => j.t('endgame-leak-event-bundle') },
    { id: 'encrypt', condition: encrypted, message: (j) => j.t('endgame-leak-event-encrypt') },
    { id: 'transmit', condition: transmitted, message: (j) => j.t('endgame-leak-event-transmit') },
    { id: 'wipe', condition: wiped, message: (j) => j.t('endgame-leak-event-wipe') },
    { id: 'traced', condition: burned, message: (j) => j.t('endgame-leak-event-traced') },
    // The end reads the flags, not the files: the wipe that closes the
    // chapter is also what removes the mirror it would otherwise re-check.
    // And a landed counter-trace closes the run, whatever was reached.
    { id: 'end', condition: (j) => !burned(j) && ['mirror', 'verify', 'bundle', 'encrypt', 'transmit'].every((id) => (j as Shell).flags.has(id)) && wiped(j), message: (j) => j.t('endgame-leak-event-end') },
  ],
};
