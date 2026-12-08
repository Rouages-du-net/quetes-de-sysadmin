// Story "The Ghost Net" — chapter "The Backup Room": the ledger is booked
// as "offsite storage services". So find the storage. Root's crontab runs
// /usr/local/bin/offsite-sync every night, and the script holds what its
// author never should have written in it: the backup account and its
// password, next to the rsync lines. One of them pushes /var/lib/.sysupdate
// itself — the company copies the folder it denies to a machine it does
// not name in its docs. ssh there as the job's account, read the synced
// copy of the hidden folder, and find the room's invoices: same wallet,
// same quarterly references as the ledger. Read, note, and leave: the
// chapter ends when both pieces have been read on vault. The Threat Level
// of the design brief watches the visit: the room's telemetry counts the
// session's commands (+5, a sweep from / is louder, +15), and at 100% the
// SOC closes the connection — and then watches the account (the meter
// restarts at 60, so the next visit must be short and quiet).
// Objective checked on the state: the vault session has shown the synced
// ledger (amount_btc) and an invoice (offsite storage).
// Sources: https://man7.org/linux/man-pages/man1/ssh.1.html,
// https://man7.org/linux/man-pages/man5/crontab.5.html,
// https://man7.org/linux/man-pages/man1/rsync.1.html

import { d, f, type Chapter, type Directory, type InternalHost, type Node } from '../world';
import type { Translate } from '../../texts';
import type { Game, Shell } from '../shell';
import { ghostWorld, said, file, BACKUP_PASSWORD, INVOICE_MARKER, LEDGER_MARKER, PASSWORD, PAYMENTS_CSV, STAGE, VAULT, PHOBOS_NOTE } from './ghost-net';


const CRON_LINE = `# The offsite copy, every night (installed by "the consultant", 2025 — nobody remembers signing this)
30 2 * * * /usr/local/bin/offsite-sync`;

/** What the vault session has already shown (its afterCommand notes it). */
const vaultState = (j: Game): Record<string, unknown> => (j as Shell).internal('vault')?.state ?? {};
export const ledgerSeen = (j: Game) => vaultState(j).ledger === true;
export const invoiceSeen = (j: Game) => vaultState(j).invoice === true;

// The Threat Level of the design brief: the room's telemetry logs every
// command of the session, a broad sweep from / is louder, and at 100% the
// SOC cuts the session (it then watches the account: the meter restarts
// high, and the display rides with the session's output).
export const THREAT_START = 20;
export const THREAT_STEP = 5;
export const THREAT_SWEEP = 15;
export const THREAT_WARN = 75;
export const THREAT_LOCK = 100;
export const THREAT_FLOOR = 60;
export const threatOf = (j: Game) => (vaultState(j).threat as number | undefined) ?? THREAT_START;
const SOC_CUT = `[SOC TELEMETRY] Anomalous session on vault.internal — the connection is closed from the other side.\n[THREAT LEVEL: ${THREAT_LOCK}%]\n[SESSION DROPPED]`;

// The room's books: one invoice per quarter, booked the way the note said.
export const invoice = (quarter: string, amount: string): string => `STOR-Invoice
Service: offsite storage, EU region
Client: Veloce-IT SAS
Period: ${quarter}
Amount: ${amount} BTC
Reference: PHOBOS_GROUP-${quarter}
Routing: through the Cayman wallet
Notes: payment window 72 hours, then the copies expire`;

/**
 * vault: the machine the nightly job pushes to (reached from shadow: ssh
 * backup@vault.internal). Later chapters add what else the room kept, under
 * /srv/vault/prod-srv-04 (the consultant synced his own working folder there).
 */
export function vaultHost(extra?: (t: Translate) => Record<string, Node>): InternalHost {
  return {
    address: VAULT,
    domain: 'vault.internal',
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'ssh', 'hostname', 'date', 'exit'],
    accounts: () => ({
      users: { root: { uid: 0, group: 'root', home: '/root' }, you: { uid: 1000, group: 'you', home: '/home/you', gecos: 'offsite caretaker' } },
      groups: { root: { gid: 0, members: [] }, you: { gid: 1000, members: [] } },
    }),
    state: () => ({
      threat: THREAT_START,
      sshd: { load: { passwordauthentication: 'yes', pubkeyauthentication: 'yes' } },
      passwords: { you: BACKUP_PASSWORD },
    }),
    afterCommand: (j) => {
      const out = `${j.last.output}\n${j.last.errors.join('\n')}`;
      if (out.includes(LEDGER_MARKER)) j.state.ledger = true;
      if (out.includes(INVOICE_MARKER)) j.state.invoice = true;
      if (out.includes(STAGE)) j.state.staging = true;
      // The Threat Level only watches the backup room's own visit: the
      // chapters that land later and reuse this host keep their own clocks.
      if (!(j as Shell).chapter.id.startsWith('backup-room:')) return;
      const sweep = /^find\s+\/(\s|$)/.test(j.last.line.trim());
      j.state.threat = threatOf(j) + THREAT_STEP + (sweep ? THREAT_SWEEP : 0);
      if (j.state.threat >= THREAT_LOCK) {
        j.state.threat = THREAT_FLOOR;
        j.state.soc = true;
        (j as Shell).output = true;
        return SOC_CUT;
      }
      return `[THREAT LEVEL: ${j.state.threat}%]`;
    },
    createWorld: (t): Directory =>
      d(
        {
          etc: d({ hostname: file('vault') }, undefined, { owner: 'root' }),
          home: d({ you: d({}, undefined, { owner: 'you', mode: 'rwx------' }) }, undefined, { owner: 'root' }),
          root: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
          srv: d(
            {
              vault: d(
                {
                  'prod-srv-04': d(
                    {
                      '.sysupdate': d(
                        { 'payments.csv': f(PAYMENTS_CSV, { lines: true, owner: 'you' }), 'phobos-note.txt': f(PHOBOS_NOTE, { lines: true, owner: 'you' }) }, undefined, { owner: 'you', mode: 'rwxr-xr-x' },
                      ),
                      'etc-copy': d({ passwd: f('root:x:0:0:root:/root:/bin/bash\nyou:x:1000:1000:,,,:/home/you:/bin/bash', { lines: true, owner: 'you' }) }, undefined, { owner: 'you' }),
                      ...(extra?.(t) ?? {}),
                    },
                    undefined,
                    { owner: 'you', mode: 'rwxr-xr-x' },
                  ),
                  invoices: d(
                    {
                      'stor-2026-12.txt': f(invoice('Q4-2026', '4.970'), { lines: true, owner: 'you' }),
                      'stor-2027-03.txt': f(invoice('Q1-2027', '6.415'), { lines: true, owner: 'you' }),
                    },
                    undefined,
                    { owner: 'you' },
                  ),
                  'README.txt': f(t('backup-room-vault-readme'), { lines: true, owner: 'you' }),
                },
                undefined,
                { owner: 'you', mode: 'rwxr-xr-x' },
              ),
            },
            undefined,
            { owner: 'root' },
          ),
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
          var: d({ log: d({}, undefined, { owner: 'root' }) }, undefined, { owner: 'root' }),
        },
        undefined,
        { owner: 'root' },
      ),
  };
}

export const backupRoom: Chapter = {
  id: 'backup-room',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'crontab', 'ssh', 'hostname', 'date', 'exit'],
  home: '/home/you',
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['job', 'script', 'connected', 'ledger-copy', 'invoice', 'end'],
  password: PASSWORD,
  hosts: { vault: vaultHost() },
  state: () => ({ crontabs: { root: CRON_LINE } }),
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('backup-room-message-ghost-net')),
        'night_log.md': f(t('backup-room-night-log'), { lines: true }),
      },
      etc: { 'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
    }),
  events: [
    { id: 'job', condition: (j) => said(j, 'offsite-sync'), message: (j) => j.t('backup-room-event-job') },
    { id: 'script', condition: (j) => said(j, 'rsync -a'), message: (j) => j.t('backup-room-event-script') },
    { id: 'connected', condition: (j) => !!(j as Shell).internal('vault'), message: (j) => j.t('backup-room-event-connected') },
    { id: 'ledger-copy', condition: ledgerSeen, message: (j) => j.t('backup-room-event-ledger-copy') },
    { id: 'invoice', condition: invoiceSeen, message: (j) => j.t('backup-room-event-invoice') },
    { id: 'warning', condition: (j) => threatOf(j) >= THREAT_WARN, message: (j) => j.t('backup-room-event-warning') },
    { id: 'watched', condition: (j) => vaultState(j).soc === true, message: (j) => j.t('backup-room-event-watched') },
    { id: 'end', condition: (j) => ledgerSeen(j) && invoiceSeen(j), message: (j) => j.t('backup-room-event-end') },
  ],
};
