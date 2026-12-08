// Story "The Ghost Net" — chapter "The Nuclear Option": publishing the keys
// rang the bell. The handler started a trace from his side, and while it
// runs the player has the window to take down the two repositories the
// crew would rebuild from: the staging node's (the keys' masters and the
// published copies) and the backup room's copy of the stolen data. The
// chapter is measured first, removed second: du and df before rm, each
// repository in one stroke. The handler's trace of the design brief runs
// on its own clock while the demolition happens: the display rides with
// the output on every machine of the chapter, and when it lands the run
// is over, whatever the removals had reached (a fresh chapter run starts
// a fresh trace).
// Objective checked on the state: both repositories gone (or empty),
// whatever the order, before the trace landed.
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

// The handler's trace of the design brief: the window the message opens
// at 38% closes on its own clock. Every command of the chapter, on every
// machine it runs on, advances it; the display rides with the output;
// and at 100% the trace lands — the run ends unwon, whatever the
// demolition had reached (re-opening the chapter makes a fresh one).
export const TRACE_START = 38;
export const TRACE_STEP = 4;
export const TRACE_WARN = 75;
export const TRACE_LANDS = 100;
export const traceOf = (j: Game) => (((j as Shell).principal.state.trace as number | undefined) ?? TRACE_START);
export const burned = (j: Game) => (j as Shell).principal.state.burned === true;

/**
 * The handler's trace, ticking on every command of the chapter, on every
 * machine it runs on (the principal and both repositories' boxes).
 */
function handlerTrace(j: Game): string | void {
  const p = (j as Shell).principal;
  if (burned(j)) return `[HANDLER TRACE: ${TRACE_LANDS}%]`;
  const trace = traceOf(j) + TRACE_STEP;
  p.state.trace = Math.min(trace, TRACE_LANDS);
  if (trace >= TRACE_LANDS) {
    p.state.burned = true;
    return `[HANDLER TRACE: ${TRACE_LANDS}%]\n[TRACE COMPLETE]\n[LOCATION BURNED]`;
  }
  return `[HANDLER TRACE: ${p.state.trace}%]`;
}

/** The room, with this chapter's tools: remove, and measure. */
function vaultCh4(): InternalHost {
  const base = vaultHost(vaultExtras);
  return {
    ...base,
    commands: [...(base.commands ?? []), 'rm', 'du', 'df'],
    afterCommand: (j) => {
      base.afterCommand?.(j);
      if (sized(j)) j.state.sized = true;
      return handlerTrace(j);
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
      return handlerTrace(j);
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
  afterCommand: handlerTrace,
  hosts: {
    vault: vaultCh4(),
    stage: stageCh4(),
  },
  state: () => ({ trace: TRACE_START }),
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
    { id: 'warning', condition: (j) => traceOf(j) >= TRACE_WARN && !burned(j), message: (j) => j.t('nuclear-option-event-warning') },
    { id: 'traced', condition: burned, message: (j) => j.t('nuclear-option-event-traced') },
    // A landed trace closes the run: the repositories gone into a traced
    // window is not the win the chapter asks for.
    { id: 'end', condition: (j) => !burned(j) && stagingWiped(j) && roomWiped(j), message: (j) => j.t('nuclear-option-event-end') },
  ],
};
