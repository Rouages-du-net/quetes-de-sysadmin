// Story "The Ghost Net" — chapter "The Lateral Move": the backup room kept
// more than the company's copies. The consultant who installed the nightly
// job synced his own working folder to the same room, and his notes hold
// the way into Phobos_Group's staging node: the crew's ops box, where the
// decryption keys of every victim wait. The player crosses over with the
// found account, reads the keys and the folder the victims' status pages
// serve from, and publishes the keys — the subscription's other end.
// The chapter ends when a key has been read and at least one key file sits
// in the publish folder (the cleanup that follows, and the countdown of
// the design brief, arrive with the later chapters).
// The ops box watches its visit: the meter of the design brief counts the
// session's commands (a sweep from / is louder, publishing the keys is the
// loudest move of all), and at 100% the link is dropped — the crew then
// watches the account, and the next visit starts already noticed.
// Objective checked on the state: a key file read on the staging node, and
// key files copied into /srv/staging/publish.
// Sources: https://man.openbsd.org/ssh,
// https://man7.org/linux/man-pages/man1/cp.1.html,
// https://www.gnu.org/software/coreutils/manual/coreutils.html

import { d, f, type Chapter, type Directory, type InternalHost, type Node } from '../world';
import type { Translate } from '../../texts';
import type { Game, Shell } from '../shell';
import { ghostWorld, file, KEY_MARKER, KEYS_DIR, PUBLISH_DIR, PASSWORD, STAGE, STAGE_PASSWORD } from './ghost-net';
import { vaultHost } from './backup-room';

/** The consultant's own notes, synced to the room by their author. */
export const STAGING_NOTES = `# staging node - personal notes, J. (do not sync)
198.51.100.77 (the crew's ops box - they call it "stage")
password: Kq2mRw8xT5nZp3vL-d7Jt (yes, the same habit as the room - their ops account)
keys live in /srv/staging/keys, the status pages serve /srv/staging/publish`;

// A decryption key, one per victim: what the files need to come back.
export const decryptionKey = (victim: string): string => `PHOBOS-DECRYPT-KEY ${victim}
AES-256-CBC, session keys wrapped with RSA-4096
9f2c41ba7e03d856a1c4b09f77e2d318c5a60b944e17d283f60a9c1b7d4e2850`;

/** What the staging session has shown (its afterCommand notes it). */
const stageState = (j: Game): Record<string, unknown> => (j as Shell).internal('stage')?.state ?? {};
export const keySeen = (j: Game) => stageState(j).keys === true;

/** The keys are published: key files sit in the folder the status pages serve. */
export const keysPublished = (j: Game) => {
  const s = (j as Shell).internal('stage');
  const dir = s?.find(PUBLISH_DIR);
  return !!dir && dir.type === 'directory' && Object.keys(dir.children).some((n) => n.endsWith('.key'));
};

// The ops watch of the design brief: the crew's box counts every command
// of the session, a broad sweep from / is louder, publishing the keys is
// the loudest move of all, and at 100% the link is dropped (it then
// watches the account: the meter restarts high, and the display rides
// with the session's output).
export const WATCH_START = 15;
export const WATCH_STEP = 5;
export const WATCH_SWEEP = 15;
export const WATCH_KEYS = 10;
export const WATCH_WARN = 75;
export const WATCH_LOCK = 100;
export const WATCH_FLOOR = 60;
export const watchOf = (j: Game) => (stageState(j).watch as number | undefined) ?? WATCH_START;
const CREW_CUT = `[OPS WATCH] The staging node's watcher flags the session — the link is closed from the other side.\n[OPS WATCH: ${WATCH_LOCK}%]\n[SESSION DROPPED]`;

/** The crew's staging node: the ops box, reached with ssh from vault or from shadow. */
export function stageHost(): InternalHost {
  return {
    address: STAGE,
    domain: 'stage.phobos.example',
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'cp', 'mkdir', 'mv', 'rm', 'hostname', 'date', 'exit'],
    accounts: () => ({
      users: { root: { uid: 0, group: 'root', home: '/root' }, you: { uid: 1000, group: 'you', home: '/home/you', gecos: 'staging ops' } },
      groups: { root: { gid: 0, members: [] }, you: { gid: 1000, members: [] } },
    }),
    state: (t) => ({
      watch: WATCH_START,
      sshd: { load: { passwordauthentication: 'yes', pubkeyauthentication: 'yes' } },
      passwords: { you: STAGE_PASSWORD },
    }),
    afterCommand: (j) => {
      const out = `${j.last.output}\n${j.last.errors.join('\n')}`;
      if (out.includes(KEY_MARKER)) j.state.keys = true;
      // The watch only runs the lateral move's visit: the later chapter
      // that reuses this host keeps its own clock.
      if (!(j as Shell).chapter.id.startsWith('lateral-move:')) return;
      const sweep = /^find\s+\/(\s|$)/.test(j.last.line.trim());
      j.state.watch = watchOf(j) + WATCH_STEP + (sweep ? WATCH_SWEEP : 0) + (keysPublished(j) ? WATCH_KEYS : 0);
      if (j.state.watch >= WATCH_LOCK) {
        j.state.watch = WATCH_FLOOR;
        j.state.watched = true;
        (j as Shell).output = true;
        return CREW_CUT;
      }
      return `[OPS WATCH: ${j.state.watch}%]`;
    },
    createWorld: (t): Directory =>
      d(
        {
          etc: d({ hostname: file('stage') }, undefined, { owner: 'root' }),
          home: d({ you: d({}, undefined, { owner: 'you', mode: 'rwx------' }) }, undefined, { owner: 'root' }),
          root: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
          srv: d(
            {
              staging: d(
                {
                  keys: d(
                    {
                      'veloce-it-2026.key': f(decryptionKey('veloce-it-2026'), { lines: true, owner: 'you' }),
                      'saint-michel-clinic.key': f(decryptionKey('saint-michel-clinic'), { lines: true, owner: 'you' }),
                      'transit-oriental.key': f(decryptionKey('transit-oriental'), { lines: true, owner: 'you' }),
                    },
                    undefined,
                    { owner: 'you', mode: 'rwxr-xr-x' },
                  ),
                  publish: d({}, undefined, { owner: 'you', mode: 'rwxr-xr-x' }),
                  'README.txt': f(t('lateral-move-stage-readme'), { lines: true, owner: 'you' }),
                },
                undefined,
                { owner: 'you', mode: 'rwxr-xr-x' },
              ),
            },
            undefined,
            { owner: 'root' },
          ),
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
        },
        undefined,
        { owner: 'root' },
      ),
  };
}

export const lateralMove: Chapter = {
  id: 'lateral-move',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'crontab', 'ssh', 'cp', 'mkdir', 'mv', 'hostname', 'date', 'exit'],
  home: '/home/you',
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['notes', 'connected', 'keys', 'published', 'end'],
  password: PASSWORD,
  hosts: {
    vault: vaultHost(() => ({ consultant: d({ 'staging-access.txt': f(STAGING_NOTES, { lines: true, owner: 'backup' }) }, undefined, { owner: 'backup' }) })),
    stage: stageHost(),
  },
  state: () => ({}),
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('lateral-move-message-ghost-net')),
        'night_log.md': f(t('lateral-move-night-log'), { lines: true }),
      },
      etc: { 'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
    }),
  events: [
    { id: 'notes', condition: (j) => !!((j as Shell).internal('vault')?.state.staging), message: (j) => j.t('lateral-move-event-notes') },
    { id: 'connected', condition: (j) => !!(j as Shell).internal('stage'), message: (j) => j.t('lateral-move-event-connected') },
    { id: 'keys', condition: keySeen, message: (j) => j.t('lateral-move-event-keys') },
    { id: 'published', condition: keysPublished, message: (j) => j.t('lateral-move-event-published') },
    { id: 'warning', condition: (j) => watchOf(j) >= WATCH_WARN && !stageState(j).watched, message: (j) => j.t('lateral-move-event-warning') },
    { id: 'watched', condition: (j) => stageState(j).watched === true, message: (j) => j.t('lateral-move-event-watched') },
    { id: 'end', condition: (j) => keySeen(j) && keysPublished(j), message: (j) => j.t('lateral-move-event-end') },
  ],
};
