// Story "The Ghost Net": what its chapters share. An ethical sysadmin on
// the night shift at Veloce-IT finds the ledger of the company's ransom
// payments to Phobos_Group, and follows the trail into the attackers' own
// infrastructure with the help of Ghost_Net, a contact who knows the logs.
// The game's one offensive story (docs/OFFENSIVE-STORY.md): everything is
// fictional, the addresses are documentation ones (RFC 5737), and the
// story plays on shadow (prod-srv-04, 192.0.2.240), a Debian 13 server.
// Chapter 1: a hidden directory keeps the payments ledger; a purge comes;
// the evidence leaves the machine first. Chapter 2: the nightly job ships
// the hidden folder to the backup room, and the room bills its tenant.
// Later chapters (the lateral move into Phobos_Group's staging node, the
// countdown, the voice on the dispatch channel, the implant and the
// industrial loop, the endgame leak) build on this ground; each chapter
// deepened its own scaffold in a later pass.

import { d, f, accountsFiles, type Directory, type Node, type File } from '../world';
import { publicKey, storyMachine } from '../machines';
import type { Translate } from '../../texts';
import type { Game } from '../shell';
import { SUDOERS } from './coop';

export const HOME = '/home/you';
export const PASSWORD = 'nightshift-11';
export const IP = '192.0.2.240';
export const USB = '/media/usb';
// The hidden directory of chapter 1, and the attacker of the auth.log line.
export const STASH = '/var/lib/.sysupdate';
export const ATTACKER = '198.51.100.89';
// What each piece of evidence contains, and where a copy is expected.
export const LOG_MARKER = 'port 54322';
export const LEDGER_MARKER = 'amount_btc';
export const NOTE_MARKER = '72 hours';
// Chapter 2: the backup room. vault (192.0.2.241) is the machine the
// nightly job pushes to, an internal host reached with ssh from shadow;
// the job's account and its password sit in the script itself. The
// invoice says what the books call "offsite storage". The password is
// written once, like a credential found in a script: it never changes.
export const VAULT = '192.0.2.241';
export const BACKUP_PASSWORD = 'Vx4mTq9wL2ZpR7kD-h3Ns';
export const SYNC_SCRIPT = '/usr/local/bin/offsite-sync';
export const VAULT_DIR = '/srv/vault';
export const INVOICE_MARKER = 'offsite storage';
// Chapter 3: the crew's staging node — their ops box, on the same TEST-NET-2
// range as the address of the auth.log line. The keys that unlock the
// victims' files live there; publishing them is the end of the chapter.
export const STAGE = '198.51.100.77';
export const STAGE_PASSWORD = 'Kq2mRw8xT5nZp3vL-d7Jt';
export const KEYS_DIR = '/srv/staging/keys';
export const PUBLISH_DIR = '/srv/staging/publish';
export const KEY_MARKER = 'PHOBOS-DECRYPT-KEY';

export const file = (content: string, owner = 'root', mode?: string) => f(content, { lines: true, owner, ...(mode ? { mode } : {}) });

const root = { owner: 'root' };

// The auth.log of the night of 4 November: the routine noise of a prod
// server, and the line Ghost_Net points at (root, from outside, at 00:23).
export const AUTH_LOG = `Nov  3 21:02:14 shadow sshd[1917]: Accepted publickey for you from 192.0.2.2 port 51440 ssh2: ED25519 SHA256:q4oG7v2Lw0c1sNf8YkTzR3bHmXe9JdUaPiQ5tVyW6Ko
Nov  3 21:02:14 shadow systemd-logind[497]: New session 14 of user you.
Nov  3 22:15:01 shadow CRON[3310]: pam_unix(cron:session): session opened for user root(uid=0) by root(uid=0)
Nov  3 23:40:52 shadow sshd[19433]: Invalid user backupadm from 198.51.100.89 port 41830
Nov  3 23:40:52 shadow sshd[19433]: Connection closed by invalid user backupadm 198.51.100.89 port 41830 [preauth]
Nov  4 00:23:11 shadow sshd[20411]: Connection closed by authenticating user root 198.51.100.89 port 54322 [preauth]
Nov  4 00:23:11 shadow sshd[20411]: Failed none for root 198.51.100.89 port 54322 ssh2
Nov  4 00:41:07 shadow sudo:     you : TTY=pts/0 ; PWD=/home/you ; USER=root ; COMMAND=/usr/bin/tail /var/log/auth.log
Nov  4 01:12:33 shadow systemd-logind[497]: New session 15 of user deploy.`;

// The payments ledger the company hid: Phobos_Group, quarterly.
export const PAYMENTS_CSV = `date,amount_btc,wallet,reference
2026-06-30,4.810,bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh,PHOBOS_GROUP-Q2-2026
2026-09-30,5.225,bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh,PHOBOS_GROUP-Q3-2026
2026-12-31,4.970,bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh,PHOBOS_GROUP-Q4-2026
2027-03-31,6.415,bc1q9x02fmr8h4vtpz0jn3l6a5w7k2cq8s9de0f1gh,PHOBOS_GROUP-Q1-2027`;

// The ransom terms found next to the ledger: who, and how the payments are
// dressed up in the books.
export const PHOBOS_NOTE = `INTERNAL - DO NOT COMMIT
Phobos_Group renewed the truce for another quarter.
Payment within 72 hours of each invoice, from the Cayman wallet.
Booked as "offsite storage services - EU region".
If the SOC ever asks: the /var/lib/.sysupdate folder does not exist.`;

// A file's content, wherever it stands under a place (evidence copied
// under /media/usb, by whatever name and layout the player chose).
const filesUnder = (j: Game, place: string): File[] => {
  const node = j.find(place);
  if (!node || node.type !== 'directory') return [];
  const out: File[] = [];
  const walk = (dir: Directory) => {
    for (const child of Object.values(dir.children)) {
      if (child.type === 'file') out.push(child);
      else walk(child);
    }
  };
  walk(node);
  return out;
};

/** A piece of evidence (its marker) is somewhere under the USB key. */
export const usbHas = (j: Game, marker: string) => filesUnder(j, USB).some((x) => typeof x.content === 'string' && x.content.includes(marker));

/** All three pieces of evidence are on the USB key. */
export const evidenceCopied = (j: Game) => usbHas(j, LOG_MARKER) && usbHas(j, LEDGER_MARKER) && usbHas(j, NOTE_MARKER);

/** The world of the story, with each chapter's additions. */
export function ghostWorld(
  t: Translate,
  o: { home: Record<string, Node>; etc?: Record<string, Node>; usr?: Record<string, Node>; var?: { lib?: Record<string, Node> }; media?: { usb?: Record<string, Node> } },
): Directory {
  const shadow = storyMachine('ghost-net')!;
  return d(
    {
      etc: d(
        {
          ...accountsFiles(),
          ...(o.etc ?? {}),
          hostname: file('shadow'),
          hosts: file(`127.0.0.1\tlocalhost\n${IP}\tshadow.internal shadow\n${VAULT}\tvault.internal vault\n::1\tlocalhost ip6-localhost ip6-loopback`, 'root', 'rw-r--r--'),
          sudoers: file(SUDOERS, 'root', 'r--r-----'),
          'sudoers.d': d({ README: file('# See sudoers(5): files here are read unless their name has a dot or ends in ~.', 'root', 'r--r-----') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }),
        },
        undefined,
        root,
      ),
      home: d(
        {
          you: d(
            {
              ...o.home,
              '.ssh': d({ authorized_keys: f(publicKey(shadow), { lines: true, mode: 'rw-------' }) }, undefined, { mode: 'rwx------' }),
            },
            undefined,
            { owner: 'you', mode: 'rwx------' },
          ),
        },
        undefined,
        root,
      ),
      var: d(
        {
          log: d({ 'auth.log': file(AUTH_LOG, 'root', 'r--r-----') }, undefined, { owner: 'root', group: 'adm', mode: 'rwxr-xr-x' }),
          lib: d(o.var?.lib ?? {}, undefined, root),
        },
        undefined,
        root,
      ),
      media: d({ usb: d(o.media?.usb ?? {}, undefined, { owner: 'you', mode: 'rwx------' }) }, undefined, root),
      tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
      usr: d(o.usr ? { local: d(o.usr, undefined, root) } : {}, undefined, root),
    },
    undefined,
    root,
  );
}

/** A command's or an output's text, as the events read it. */
export const said = (j: Game, text: string) => j.last.output.includes(text) || j.last.errors.some((e) => e.includes(text));
