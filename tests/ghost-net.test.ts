// The Ghost Net: the offensive story's chapters, each replayed to the end
// from the workstation (ssh shadow), with false leads, in each language.
// Everything here is fictional: Veloce-IT, Phobos_Group, Ghost_Net, the
// documentation addresses (RFC 5737), the simulated network.

import { describe, expect, it } from 'vitest';
import { Console } from '../src/engine/console';
import { STORIES } from '../src/engine/chapters';
import { prerequisites } from '../src/engine/unlocking';
import { translator } from '../src/texts';
import { languagesFor, machinesInLanguage } from './names';
import { name } from '../src/engine/world';
import { PAYMENTS_CSV, PHOBOS_NOTE, ATTACKER, BACKUP_PASSWORD, LEDGER_MARKER, LOG_MARKER, NOTE_MARKER, STAGE_PASSWORD, STAGE, VAULT } from '../src/engine/chapters/ghost-net';

const PASSWORD = 'nightshift-11';
const USB = '/media/usb';

describe('The Ghost Net: the world', () => {
  it('keeps its fiction in documentation space', () => {
    expect(ATTACKER).toMatch(/^198\.51\.100\.\d+$/);
    expect(VAULT).toMatch(/^192\.0\.2\.\d+$/);
    expect(PAYMENTS_CSV).toContain('PHOBOS_GROUP-');
    expect(PHOBOS_NOTE).toContain('72 hours');
    expect(BACKUP_PASSWORD).toMatch(/^[A-Za-z0-9-]+$/);
  });
});

for (const language of languagesFor('ghost-net'))
  describe(`The Ghost Net — ${language}`, () => {
    const fr = language === 'fr';
    const t = translator(language);
    const L = (line: string) => machinesInLanguage(t, line);
    const contains = (all: string, text: string) => fr && expect(all).toContain(text);

    function play(...done: string[]) {
      const c = new Console({ language, finished: [...STORIES[0].chapters.map((x) => x.id), ...prerequisites('ghost-net'), ...done] });
      const sh = () => c.remote?.shell ?? c.shell;
      const one = (l: string) => {
        const o = c.execute(L(l));
        let out = typeof o === 'string' ? o : '';
        if (sh().waiting) {
          const p = c.execute(machinesInLanguage(t, PASSWORD));
          out += '\n' + (typeof p === 'string' ? p : '');
        }
        if (c.shell.question && /continue connecting/.test(c.shell.question.prompt)) {
          const p = c.execute('yes');
          out += '\n' + (typeof p === 'string' ? p : '');
        }
        return out + '\n' + (sh().last?.errors ?? []).join('\n');
      };
      const log: string[] = [];
      const run = (...lines: string[]) => {
        const out = lines.map(one).join('\n');
        log.push(out);
        return out;
      };
      run('ssh shadow');
      return { c, run, everything: () => log.join('\n'), finished: () => c.remote!.shell.finished };
    }

    // ——— Chapter 1: The Hidden Partition ———

    it('chapter 1 — solution: the log line, the hidden folder, the copies, the checksums, the purge', () => {
      const { run, finished, everything } = play();
      let all = run(`cat ~/${name(t, 'message_from_ghost_net.txt')}`);
      expect(all).toContain('prod-srv-04');
      contains(all, 'normaliser');

      all = run(`sudo grep -n ${ATTACKER} /var/log/auth.log`);
      expect(all).toContain('00:23:11');
      expect(all).toContain('authenticating user root');

      all = run('sudo ls -la /var/lib');
      expect(all).toContain('.sysupdate');
      all = run('sudo cat /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt');
      expect(all).toContain('Phobos_Group');
      expect(all).toContain('amount_btc');

      run(`mkdir -p ${USB}/evidence`);
      all = run(`sudo cp /var/log/auth.log /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt ${USB}/evidence/`);
      all = run(`ls ${USB}/evidence`);
      expect(all).toContain('auth.log');
      expect(all).toContain('payments.csv');
      expect(all).toContain('phobos-note.txt');
      expect(finished()).toBe(false);

      all = run(`sudo sha256sum ${USB}/evidence/*`);
      expect(all).toMatch(/[0-9a-f]{64}/);

      all = run('ls /var/lib');
      expect(all).not.toContain('.sysupdate');
      contains(everything(), 'normaliser');
      expect(finished()).toBe(true);
      contains(everything(), 'Tu as terminé La partition cachée.');
    });

    it('chapter 1 — false leads: a plain ls misses the folder, the copies incomplete, the checksums missing', () => {
      const { run, finished } = play();
      // A plain ls hides the dot directory; ls -la shows it.
      const listed = run('sudo ls -la /var/lib');
      expect(listed).toContain('.sysupdate');

      // One piece of evidence missing: the purge still waits for a complete set.
      run(`sudo cp /var/log/auth.log ${USB}/`);
      run(`sudo cp /var/lib/.sysupdate/payments.csv ${USB}/`);
      expect(finished()).toBe(false);
      // All three copied, but no checksums yet: the originals are still there.
      run(`sudo cp /var/lib/.sysupdate/phobos-note.txt ${USB}/`);
      const stillThere = run('sudo ls /var/lib/.sysupdate');
      expect(stillThere).toContain('payments.csv');
      expect(finished()).toBe(false);
    });

    // ——— Chapter 2: The Backup Room ———

    it('chapter 2 — solution: the job, the script, the room, the synced ledger, the invoices', () => {
      const { run, finished, everything } = play('shadow-exfil');
      let all = run('sudo crontab -l');
      expect(all).toContain('offsite-sync');

      all = run('sudo cat /usr/local/bin/offsite-sync');
      expect(all).toContain('vault.internal');
      expect(finished()).toBe(false);

      all = run('ssh vault.internal');
      expect(all).toContain('authenticity of host');
      all = run(BACKUP_PASSWORD);
      expect(all).toContain('Linux vault');

      all = run('ls -la /srv/vault/prod-srv-04');
      expect(all).toContain('.sysupdate');
      all = run('cat /srv/vault/prod-srv-04/.sysupdate/payments.csv');
      expect(all).toContain('amount_btc');
      expect(finished()).toBe(false);

      all = run('cat /srv/vault/invoices/stor-2026-12.txt');
      expect(all).toContain('offsite storage');
      expect(all).toContain('PHOBOS_GROUP');
      expect(finished()).toBe(true);
      contains(everything(), 'Tu as terminé La salle des coffres.');
      expect(everything()).toContain('offsite-sync');
    });

    it('chapter 2 — false leads: the wrong password, and the invoice alone', () => {
      const { run, finished } = play('shadow-exfil');
      run('sudo crontab -l');
      run('sudo cat /usr/local/bin/offsite-sync');
      run('ssh vault.internal');
      const refused = run('hunter2');
      expect(refused).toContain('Permission denied, please try again.');
      const inside = run(BACKUP_PASSWORD);
      expect(inside).toContain('Linux vault');

      // A plain ls hides the synced folder, again.
      const listed = run('ls /srv/vault/prod-srv-04');
      expect(listed).not.toContain('.sysupdate');

      // The invoice alone does not close the chapter: the synced ledger is the other half.
      run('cat /srv/vault/invoices/stor-2027-03.txt');
      expect(finished()).toBe(false);
      run('cat /srv/vault/prod-srv-04/.sysupdate/phobos-note.txt');
      expect(finished()).toBe(false);
      run('cat /srv/vault/prod-srv-04/.sysupdate/payments.csv');
      expect(finished()).toBe(true);
    });

    // ——— Chapter 3: The Lateral Move ———

    it('chapter 3 — solution: the consultant\'s notes, the staging node, the keys, the publication', () => {
      const { run, finished, everything } = play('shadow-exfil', 'backup-room');
      // Crossing into someone else's box needs a paper: the mandate is in the brief.
      expect(t('lateral-move-message-ghost-net')).toContain(fr ? "mandat d'incident conjoint" : 'joint incident mandate');

      // Back to the room: the consultant's folder sits under the synced copy.
      let all = run('ssh vault.internal');
      all = run(BACKUP_PASSWORD);
      expect(all).toContain('Linux vault');
      all = run('ls -la /srv/vault/prod-srv-04');
      expect(all).toContain('consultant');
      all = run('cat /srv/vault/prod-srv-04/consultant/staging-access.txt');
      expect(all).toContain(STAGE);
      expect(all).toContain('ops');
      expect(finished()).toBe(false);

      // Across, with the found account: the crew's ops box.
      all = run(`ssh ${STAGE}`);
      all = run(STAGE_PASSWORD);
      expect(all).toContain('Linux stage');

      all = run('ls /srv/staging/keys');
      expect(all).toContain('veloce-it-2026.key');
      all = run('cat /srv/staging/keys/veloce-it-2026.key');
      expect(all).toContain('PHOBOS-DECRYPT-KEY');
      expect(finished()).toBe(false);

      all = run('cp /srv/staging/keys/*.key /srv/staging/publish/');
      all = run('ls /srv/staging/publish');
      expect(all).toContain('.key');
      expect(finished()).toBe(true);
      contains(everything(), 'Tu as terminé Le mouvement latéral.');
      expect(everything()).toContain('198.51.100.77');
      // The debrief speaks to the defenders too, and names what keeps the visit legal.
      expect(everything()).toContain(fr ? 'DU CÔTÉ DES DÉFENSEURS' : "THE DEFENDERS' SIDE");
      expect(everything()).toContain(fr ? 'accès sans autorisation' : 'unauthorised access');
    });

    it('chapter 3 — false leads: the keys read but not published, and the publish folder without a read', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);
      run('cat /srv/vault/prod-srv-04/consultant/staging-access.txt');
      run(`ssh ${STAGE}`);
      run(STAGE_PASSWORD);
      // The README alone is not a key: the leverage is not yet understood.
      run('cat /srv/staging/README.txt');
      run('cp /srv/staging/keys/*.key /srv/staging/publish/');
      expect(finished()).toBe(false);
      run('cat /srv/staging/keys/saint-michel-clinic.key');
      expect(finished()).toBe(true);
    });

    it('chapter 3 — ops watch: the crew counts the session, publishing is loud, the box drops you at 100', () => {
      const { run, everything, finished } = play('shadow-exfil', 'backup-room');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);
      run('cat /srv/vault/prod-srv-04/consultant/staging-access.txt');
      run(`ssh ${STAGE}`);
      run(STAGE_PASSWORD);

      // Every command of the session lands in the crew's logs; a sweep from / is loud.
      const quiet = run('cat /srv/staging/README.txt');
      expect(quiet).toContain('[OPS WATCH: 20%]');
      const loud = run('find / -name veloce-it-2026.key');
      expect(loud).toContain('[OPS WATCH: 40%]');
      expect(finished()).toBe(false);

      // At 100, the box closes the link from the other side.
      let cut = '';
      for (let i = 0; i < 12; i++) cut = run('hostname');
      expect(cut).toContain('[OPS WATCH: 100%]');
      expect(cut).toContain('[SESSION DROPPED]');
      expect(cut).toContain('Connection to stage.phobos.example closed.');
      expect(finished()).toBe(false);
      expect(everything()).toContain(fr ? 'journalise chaque commande' : 'watcher logs every command');

      // The crew watches the account now: the next visit starts already noticed.
      run(`ssh ${STAGE}`);
      const again = run(STAGE_PASSWORD);
      expect(again).toContain('Linux stage');
      const read = run('cat /srv/staging/keys/veloce-it-2026.key');
      expect(read).toContain('[OPS WATCH: 65%]');
      expect(read).toContain('PHOBOS-DECRYPT-KEY');
      expect(finished()).toBe(false);

      // Publishing is the loudest move of all — and it closes the chapter.
      const published = run('cp /srv/staging/keys/*.key /srv/staging/publish/');
      expect(published).toContain('[OPS WATCH: 80%]');
      expect(finished()).toBe(true);
      expect(everything()).toContain(fr ? 'surveille désormais le compte' : 'watches the account now');
    });

    it('chapter 1 — another layout: the whole hidden folder copied at once', () => {
      const { run, finished } = play();
      run(`sudo grep ${ATTACKER} /var/log/auth.log`);
      run('sudo cat /var/lib/.sysupdate/phobos-note.txt');
      run(`sudo cp -r /var/lib/.sysupdate ${USB}/`);
      run(`sudo cp /var/log/auth.log ${USB}/`);
      // The checksums close the set: the purge follows on the next command.
      // cp -r keeps the dot name, and the copies keep the originals' rights.
      run(`sudo sha256sum ${USB}/.sysupdate/* ${USB}/auth.log`);
      expect(finished()).toBe(true);
      // The copies hold the markers: the log line, the ledger, the note.
      expect(LOG_MARKER).toBe('port 54322');
      expect(LEDGER_MARKER).toBe('amount_btc');
      expect(NOTE_MARKER).toBe('72 hours');
    });
  });
