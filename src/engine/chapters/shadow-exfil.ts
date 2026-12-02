// Story "The Ghost Net" — chapter "The Hidden Partition": Ghost_Net wrote
// overnight: a root session from outside touched prod-srv-04 at 00:23 and
// the SOC is coming to "normalize" the machine at dawn. The trail is in
// /var/log/auth.log, and the company's ransom ledger in a hidden directory
// under /var/lib (dot-names stay out of a plain ls). Read the evidence,
// then copy all of it to the USB key mounted at /media/usb and checksum
// the copies: when the copies are complete, the purge deletes the
// originals — what you keep is what you took first.
// Objective checked on the state: a copy of each piece of evidence (the
// auth.log line, the payments ledger, the ransom note) exists somewhere
// under /media/usb, the checksums were run on the copies, and the
// originals are gone with the purge.
// Sources: https://man7.org/linux/man-pages/man1/grep.1.html,
// https://man7.org/linux/man-pages/man1/sha256sum.1.html,
// https://wiki.debian.org/Securing

import { d, f, type Chapter } from '../world';
import type { Game } from '../shell';
import { ghostWorld, said, evidenceCopied, PAYMENTS_CSV, PHOBOS_NOTE, STASH, HOME, PASSWORD, USB, LOG_MARKER, LEDGER_MARKER, NOTE_MARKER } from './ghost-net';

const checksummed = (j: Game) => j.last.commands.some((c) => c[0] === 'sha256sum') && /[0-9a-f]{64}/.test(j.last.output) && j.last.output.includes(USB);

export const shadowExfil: Chapter = {
  id: 'shadow-exfil',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'cp', 'mkdir', 'mv', 'sha256sum', 'sudo', 'nano', 'df', 'du', 'ps', 'ss', 'hostname', 'date', 'exit'],
  home: HOME,
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['auth-line', 'hidden', 'ledger', 'copied', 'checksum', 'purge', 'end'],
  password: PASSWORD,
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
    {
      id: 'purge',
      condition: (j) => evidenceCopied(j) && checksummed(j) && !j.state.purged,
      action: (j) => {
        j.erase(STASH);
        j.state.purged = true;
      },
      message: (j) => j.t('shadow-exfil-event-purge'),
    },
    { id: 'end', condition: (j) => evidenceCopied(j) && checksummed(j) && j.state.purged === true, message: (j) => j.t('shadow-exfil-event-end') },
  ],
};
