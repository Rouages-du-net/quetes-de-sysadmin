// Story "The Ghost Net" — chapter "The Hidden Partition": Ghost_Net wrote
// overnight: a root session from outside touched prod-srv-04 at 00:23 and
// the SOC is coming to "normalize" the machine at dawn. The trail is in
// /var/log/auth.log, and the company's ransom ledger in a hidden directory
// under /var/lib (dot-names stay out of a plain ls). Read the evidence,
// then copy all of it to the USB key mounted at /media/usb and checksum
// the copies — before the SOC's sweep is done with the machine: what you
// keep is what you took first.
// The purge of the design brief runs on its own clock: the display rides
// with the output, and when it lands the originals are erased and the
// account is normalized with them — the SOC rotates its password, and
// sudo stops knowing you (the copies already on the USB stay yours).
// Objective checked on the state: a copy of each piece of evidence (the
// auth.log line, the payments ledger, the ransom note) exists somewhere
// under /media/usb, and the checksums were run on the copies — before
// the purge landed.
// Sources: https://man7.org/linux/man-pages/man1/grep.1.html,
// https://man7.org/linux/man-pages/man1/sha256sum.1.html,
// https://wiki.debian.org/Securing

import { d, f, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { ghostWorld, said, evidenceCopied, usbHas, PAYMENTS_CSV, PHOBOS_NOTE, STASH, HOME, PASSWORD, USB, LOG_MARKER, LEDGER_MARKER, NOTE_MARKER } from './ghost-net';

const checksummed = (j: Game) => j.last.commands.some((c) => c[0] === 'sha256sum') && /[0-9a-f]{64}/.test(j.last.output) && j.last.output.includes(USB);

// The SOC purge of the design brief: the sweep advances on every command
// the machine sees, the display rides with the output, and when it lands
// the hidden folder is erased and the sudo right goes with it (the
// group's rule commented out — "normalize" covers the accounts too).
export const PURGE_START = 0;
export const PURGE_STEP = 4;
export const PURGE_WARN = 60;
export const PURGE_LANDS = 100;
export const purgeOf = (j: Game): number => (j.state.purge as number | undefined) ?? PURGE_START;
export const purged = (j: Game) => j.state.purged === true;

// The account as the SOC leaves it: the password is rotated to a value
// nobody gave you, and sudo stops knowing you.
const SOC_PASSWORD = 'rotated-by-the-soc-0412';

/** The SOC's sweep, ticking on every command of the night. */
function socClock(j: Game): string {
  const sh = j as Shell;
  if (purged(j)) return `[SOC PURGE: ${PURGE_LANDS}%]`;
  const purge = purgeOf(j) + PURGE_STEP;
  j.state.purge = Math.min(purge, PURGE_LANDS);
  if (purge >= PURGE_LANDS) {
    j.state.purged = true;
    j.erase(STASH);
    sh.state.passwords = { ...((sh.state.passwords as Record<string, string> | undefined) ?? {}), [sh.player]: SOC_PASSWORD };
    sh.output = true;
    return `[SOC PURGE: ${PURGE_LANDS}%]\n[PURGE COMPLETE]\n[SESSION DROPPED]`;
  }
  return `[SOC PURGE: ${j.state.purge}%]`;
}

export const shadowExfil: Chapter = {
  id: 'shadow-exfil',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'cp', 'mkdir', 'mv', 'sha256sum', 'sudo', 'nano', 'df', 'du', 'ps', 'ss', 'hostname', 'date', 'exit'],
  home: HOME,
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['auth-line', 'hidden', 'ledger', 'copied', 'checksum', 'purge', 'end'],
  password: PASSWORD,
  afterCommand: socClock,
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('shadow-exfil-message-ghost-net')),
        'night_log.md': f(t('shadow-exfil-night-log'), { lines: true }),
      },
      var: {
        lib: {
          '.sysupdate': d(
            { 'payments.csv': f(PAYMENTS_CSV, { lines: true, owner: 'root' }), 'phobos-note.txt': f(PHOBOS_NOTE, { lines: true, owner: 'root' }) },
            undefined,
            { owner: 'root', mode: 'rwx------' },
          ),
        },
      },
    }),
  events: [
    { id: 'auth-line', condition: (j) => said(j, LOG_MARKER), message: (j) => j.t('shadow-exfil-event-auth-line') },
    { id: 'hidden', condition: (j) => said(j, '.sysupdate'), message: (j) => j.t('shadow-exfil-event-hidden') },
    { id: 'ledger', condition: (j) => said(j, 'Phobos_Group'), message: (j) => j.t('shadow-exfil-event-ledger') },
    { id: 'copied', condition: evidenceCopied, message: (j) => j.t('shadow-exfil-event-copied') },
    { id: 'checksum', condition: checksummed, message: (j) => j.t('shadow-exfil-event-checksum') },
    { id: 'warning', condition: (j) => purgeOf(j) >= PURGE_WARN && !purged(j), message: (j) => j.t('shadow-exfil-event-warning') },
    { id: 'purge', condition: purged, message: (j) => j.t('shadow-exfil-event-purge') },
    // The ledger's set can never be completed now: the folder is gone.
    // (The log line survives the purge — logs are the SOC's own trail.)
    { id: 'lost', condition: (j) => purged(j) && !(usbHas(j, LEDGER_MARKER) && usbHas(j, NOTE_MARKER)), message: (j) => j.t('shadow-exfil-event-lost') },
    { id: 'end', condition: (j) => evidenceCopied(j) && checksummed(j), message: (j) => j.t('shadow-exfil-event-end') },
  ],
};
