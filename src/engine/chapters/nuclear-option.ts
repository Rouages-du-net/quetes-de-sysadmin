// Story "The Ghost Net" — chapter "The Nuclear Option": publishing the keys
// rang the bell. The handler started a trace from his side, and while it
// runs the player has the window to take down the two repositories the
// crew would rebuild from: the staging node's (the keys' masters and the
// published copies) and the backup room's copy of the stolen data. The
// chapter is measured first, removed second: du and df before rm, each
// repository in one stroke. The scaffold narrates the countdown; the
// ticking meter of the design brief arrives with the deepening.
// Objective checked on the state: both repositories gone (or empty),
// whatever the order.
// Sources: https://man7.org/linux/man-pages/man1/rm.1.html,
// https://man7.org/linux/man-pages/man1/du.1.html,
// https://man7.org/linux/man-pages/man1/df.1.html

import { d, f, type Chapter, type Directory, type InternalHost } from '../world';
import type { Game, Shell } from '../shell';
import { ghostWorld, file, VAULT_DIR, KEYS_DIR, PUBLISH_DIR, PASSWORD } from './ghost-net';
import { vaultHost } from './backup-room';
import { stageHost, STAGING_NOTES } from './lateral-move';

/** The consultant's folder, synced to the room by its author (as chapter 3 left it). */
const vaultExtras = () => ({ consultant: d({ 'staging-access.txt': f(STAGING_NOTES, { lines: true, owner: 'you' }) }, undefined, { owner: 'you' }) });

/** A directory that no longer holds anything (removed, or emptied). */
const emptyOrGone = (s: Shell | null | undefined, path: string) => {
  const n = s?.find(path);
  return !n || n.type !== 'directory' || Object.keys(n.children).length === 0;
};

/** The staging repository is gone: the keys' masters and the published copies. */
export const stagingWiped = (j: Game) => {
  const s = (j as Shell).internal('stage');
  return emptyOrGone(s, KEYS_DIR) && emptyOrGone(s, PUBLISH_DIR);
};

/** The room's copy of the stolen data is gone. */
export const roomWiped = (j: Game) => emptyOrGone((j as Shell).internal('vault'), `${VAULT_DIR}/prod-srv-04`);

/** Measuring before removing: du or df, on either box. */
const sized = (j: Game) => /\bdu\b|\bdf\b/.test(j.last.line);

/** The room, with this chapter's tools: remove, and measure. */
function vaultCh4(): InternalHost {
  const base = vaultHost(vaultExtras);
  return {
    ...base,
    commands: [...(base.commands ?? []), 'rm', 'du', 'df'],
    afterCommand: (j) => {
      base.afterCommand?.(j);
      if (sized(j)) j.state.sized = true;
    },
  };
}

/** The staging node, as chapter 3 left it: the keys published in the folder the status pages serve. */
function stageCh4(): InternalHost {
  const base = stageHost();
  return {
    ...base,
    commands: [...(base.commands ?? []), 'du', 'df'],
    afterCommand: (j) => {
      if (sized(j)) j.state.sized = true;
    },
    createWorld: (t): Directory => {
      const w = base.createWorld(t);
      const staging = ((w.children.srv as Directory).children.staging as Directory);
      const keys = staging.children.keys as Directory;
      (staging.children.publish as Directory).children = Object.fromEntries(
        Object.entries(keys.children).map(([n, node]) => [n, { ...node }]),
      );
      return w;
    },
  };
}

export const nuclearOption: Chapter = {
  id: 'nuclear-option',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'crontab', 'ssh', 'cp', 'mkdir', 'mv', 'rm', 'du', 'df', 'hostname', 'date', 'exit'],
  home: '/home/you',
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['sizes', 'staging', 'room', 'end'],
  password: PASSWORD,
  hosts: {
    vault: vaultCh4(),
    stage: stageCh4(),
  },
  state: () => ({}),
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('nuclear-option-message-ghost-net')),
        'night_log.md': f(t('nuclear-option-night-log'), { lines: true }),
      },
      etc: { 'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
    }),
  events: [
    { id: 'sizes', condition: (j) => !!((j as Shell).internal('stage')?.state.sized || (j as Shell).internal('vault')?.state.sized), message: (j) => j.t('nuclear-option-event-sizes') },
    { id: 'staging', condition: stagingWiped, message: (j) => j.t('nuclear-option-event-staging') },
    { id: 'room', condition: roomWiped, message: (j) => j.t('nuclear-option-event-room') },
    { id: 'end', condition: (j) => stagingWiped(j) && roomWiped(j), message: (j) => j.t('nuclear-option-event-end') },
  ],
};
