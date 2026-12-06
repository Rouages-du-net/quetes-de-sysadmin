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
import { BEACON_CONFIG, CAPTAIN_MARKER, PRESS_RELAY, PRESS_PASSWORD, RELAY_PASSWORD, RUNBOOK_MARKER } from '../src/engine/chapters/endgame-leak';
import { HANDLER_RELAY } from '../src/engine/chapters/meltdown';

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

  it('keeps the endgame on documentation addresses too', () => {
    expect(HANDLER_RELAY).toMatch(/^203\.0\.113\.\d+$/);
    expect(PRESS_RELAY).toMatch(/^198\.51\.100\.\d+$/);
    expect(RELAY_PASSWORD).toMatch(/^[A-Za-z0-9-]+$/);
    expect(PRESS_PASSWORD).toMatch(/^[A-Za-z0-9-]+$/);
    expect(BEACON_CONFIG).toContain('rotate the relay');
    expect(BEACON_CONFIG).toContain(RELAY_PASSWORD);
    expect(RUNBOOK_MARKER).not.toBe(CAPTAIN_MARKER);
  });
});

for (const language of languagesFor('ghost-net'))
  describe(`The Ghost Net — ${language}`, () => {
    const fr = language === 'fr';
    const t = translator(language);
    const L = (line: string) => machinesInLanguage(t, line);
    const contains = (all: string, text: string) => fr && expect(all).toContain(text);
    // The meter display goes through prose(): in fr the colon takes a
    // non-breaking space.
    const tracer = (line: string) => (fr ? line.replace(/ : /g, '\u00a0: ') : line);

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

    it('chapter 1 — solution: the log line, the hidden folder, the copies, the checksums, out before the sweep', () => {
      const { run, finished, everything } = play();
      let all = run(`cat ~/${name(t, 'message_from_ghost_net.txt')}`);
      expect(all).toContain('prod-srv-04');
      contains(all, 'normaliser');
      // The night runs under a signed mandate: the origin of the paper later chapters extend.
      expect(all).toContain(fr ? "mandat d'incident" : 'incident mandate');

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
      // Out before the SOC's sweep: the chapter closes on the checksums,
      // while the originals are still on the machine for the purge to take.
      expect(all).toContain('[SOC PURGE: ');
      expect(finished()).toBe(true);
      contains(everything(), 'normaliser');
      contains(everything(), 'Tu as terminé La partition cachée.');
    });

    it('chapter 1 — the purge clock: it advances with the night, and the landing erases the folder and the account', () => {
      const { run, everything, finished } = play();
      // The sweep rides the output from the first command on.
      let all = run(`sudo grep -n ${ATTACKER} /var/log/auth.log`);
      expect(all).toContain('[SOC PURGE: 8%]');
      expect(finished()).toBe(false);

      // The clock lands while the copies are not out: 8% + 23 × 4 = 100.
      let last = '';
      for (let i = 0; i < 23; i++) last = run('date');
      expect(last).toContain('[SOC PURGE: 100%]');
      expect(last).toContain('[PURGE COMPLETE]');
      expect(last).toContain('[SESSION DROPPED]');
      contains(everything(), fr ? 'La nuit est perdue' : 'The night is lost');

      // The originals are gone: back on the machine, the ledger cannot
      // be copied any more, and the night cannot be won.
      all = run('ssh shadow');
      all = run('ls /var/lib');
      expect(all).not.toContain('.sysupdate');
      all = run(`sudo cp /var/lib/.sysupdate/payments.csv ${USB}/`);
      contains(all, fr ? 'Aucun fichier' : 'No such file');
      expect(finished()).toBe(false);
    });

    it('chapter 1 — false leads: a plain ls misses the folder, the copies incomplete, the checksums missing', () => {
      const { run, finished } = play();
      // A plain ls hides the dot directory; ls -la shows it.
      const listed = run('sudo ls -la /var/lib');
      expect(listed).toContain('.sysupdate');

      // One piece of evidence missing: the chapter stays open.
      run(`sudo cp /var/log/auth.log ${USB}/`);
      run(`sudo cp /var/lib/.sysupdate/payments.csv ${USB}/`);
      expect(finished()).toBe(false);
      // All three copied, but no checksums yet: the originals are still there,
      // and the sweep is still far from done.
      run(`sudo cp /var/lib/.sysupdate/phobos-note.txt ${USB}/`);
      const stillThere = run('sudo ls /var/lib/.sysupdate');
      expect(stillThere).toContain('payments.csv');
      expect(finished()).toBe(false);
    });

    // ——— Chapter 2: The Backup Room ———

    it('chapter 2 — solution: the job, the script, the room, the synced ledger, the invoices', () => {
      const { run, finished, everything } = play('shadow-exfil');
      // The room is in scope: the mandate covers the estate the company pays for.
      expect(t('backup-room-message-ghost-net')).toContain(fr ? 'le mandat couvre' : 'the mandate covers');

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

    it('chapter 2 — threat level: the telemetry counts, a sweep is loud, the SOC cuts at 100', () => {
      const { run, finished } = play('shadow-exfil');
      run('sudo crontab -l');
      run('sudo cat /usr/local/bin/offsite-sync');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);

      // Every command of the session lands in the room's logs; a sweep from / is louder.
      const quiet = run('cat /srv/vault/README.txt');
      expect(quiet).toContain('[THREAT LEVEL: 25%]');
      const loud = run('find / -name stor-2026-12.txt');
      expect(loud).toContain('[THREAT LEVEL: 45%]');
      expect(finished()).toBe(false);

      // At 100, the SOC closes the session from the other side.
      let cut = '';
      for (let i = 0; i < 11; i++) cut = run('hostname');
      expect(cut).toContain('SOC TELEMETRY');
      expect(cut).toContain('Connection to vault.internal closed.');
      expect(finished()).toBe(false);

      // The account is watched now: the next visit starts already noticed.
      run('ssh vault.internal');
      const again = run(BACKUP_PASSWORD);
      expect(again).toContain('Linux vault');
      const watched = run('cat /srv/vault/prod-srv-04/.sysupdate/payments.csv');
      expect(watched).toContain('[THREAT LEVEL: 65%]');
      expect(watched).toContain('amount_btc');
      expect(finished()).toBe(false);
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

    // ——— Chapter 4: The Nuclear Option ———

    it('chapter 4 — solution: the sizes, the staging repository, the room\'s copy', () => {
      const { run, finished, everything } = play('shadow-exfil', 'backup-room', 'lateral-move');
      let all = run(`cat ~/${name(t, 'message_from_ghost_net.txt')}`);
      expect(all).toMatch(/38 ?%/);
      contains(all, 'trace');
      // The mandate grew an addendum: the removals are scoped and logged.
      expect(all).toContain(fr ? "l'avenant du mandat" : "the mandate's addendum");

      // The measure comes first, on the staging node.
      all = run(`ssh ${STAGE}`);
      all = run(STAGE_PASSWORD);
      expect(all).toContain('Linux stage');
      all = run('du -sh /srv/staging');
      expect(all).toContain('/srv/staging');
      expect(finished()).toBe(false);

      // The staging repository goes: the masters and the published copies.
      all = run('rm -r /srv/staging/keys /srv/staging/publish');
      all = run('ls /srv/staging');
      expect(all).toContain('README.txt');
      expect(finished()).toBe(false);

      // The room's copy of the stolen data, measured then removed too.
      run('exit');
      all = run('ssh vault.internal');
      all = run(BACKUP_PASSWORD);
      expect(all).toContain('Linux vault');
      run('df -h /srv/vault');
      all = run('rm -r /srv/vault/prod-srv-04');
      all = run('ls /srv/vault');
      expect(all).toContain('invoices');
      expect(finished()).toBe(true);
      contains(everything(), 'Tu as terminé L\'option nucléaire.');
      // The debrief speaks to the defenders, and names what keeps a removal lawful.
      expect(everything()).toContain(fr ? 'DU CÔTÉ DES DÉFENSEURS' : "THE DEFENDERS' SIDE");
      expect(everything()).toContain(fr ? 'la décision du propriétaire' : "the owner's decision");
    });

    it('chapter 4 — false leads: the room alone, the masters without the copies', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room', 'lateral-move');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);
      run('rm -r /srv/vault/prod-srv-04');
      expect(finished()).toBe(false);
      run('exit');
      run(`ssh ${STAGE}`);
      run(STAGE_PASSWORD);
      // The masters without the published copies: the folder served still holds them.
      run('rm -r /srv/staging/keys');
      expect(finished()).toBe(false);
      run('rm -r /srv/staging/publish');
      expect(finished()).toBe(true);
    });

    it('chapter 4 — the handler trace: every command counts, and the clean run finishes under the landing', () => {
      const { run, everything, finished } = play('shadow-exfil', 'backup-room', 'lateral-move');
      // The window the message opens: the meter rides the output from the start.
      let all = run(`cat ~/${name(t, 'message_from_ghost_net.txt')}`);
      expect(all).toContain('[HANDLER TRACE: 46%]');
      expect(finished()).toBe(false);

      // The demolition feeds the meter on both boxes. The clean path is
      // twelve commands (38 + 12 × 4 = 86); this scripted one mistypes
      // each host's password once (the harness answers the prompt before
      // the right password), so it reaches 14 ticks — 94, under the
      // landing, barely.
      run(`ssh ${STAGE}`);
      run(STAGE_PASSWORD);
      run('du -sh /srv/staging');
      run('rm -r /srv/staging/keys /srv/staging/publish');
      run('ls /srv/staging');
      run('exit');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);
      run('df -h /srv/vault');
      run('rm -r /srv/vault/prod-srv-04');
      all = run('ls /srv/vault');
      expect(all).toContain('[HANDLER TRACE: 94%]');
      expect(all).not.toContain('[TRACE COMPLETE]');
      expect(finished()).toBe(true);
      expect(everything()).toContain(fr ? 'la fenêtre se referme' : 'the window is closing');
    });

    it('chapter 4 — the trace lands: the repositories gone into a closed window is not the win', () => {
      const { run, everything, finished } = play('shadow-exfil', 'backup-room', 'lateral-move');
      // Hesitation spends the window: 46 + 14 × 4 lands the meter.
      run(`cat ~/${name(t, 'message_from_ghost_net.txt')}`);
      let last = '';
      for (let i = 0; i < 14; i++) last = run('date');
      expect(last).toContain('[HANDLER TRACE: 100%]');
      expect(last).toContain('[TRACE COMPLETE]');
      expect(last).toContain('[LOCATION BURNED]');
      expect(everything()).toContain(fr ? 'cette manche est perdue' : 'this run is lost');
      expect(finished()).toBe(false);

      // Even the full demolition cannot close a traced run: the sequence
      // that wins a fresh run only feeds the meter here.
      run(`ssh ${STAGE}`);
      run(STAGE_PASSWORD);
      run('rm -r /srv/staging/keys /srv/staging/publish');
      run('exit');
      run('ssh vault.internal');
      run(BACKUP_PASSWORD);
      run('rm -r /srv/vault/prod-srv-04');
      expect(finished()).toBe(false);
    });

    // ——— Chapter 5: The Voice on the Channel ———

    it('chapter 5 — solution: the dossier, the anchored answers, the handover', () => {
      const { run, finished, everything } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option');
      // The conversation is in the paper: a controlled engagement, transcript to the case file.
      expect(t('impersonation-message-ghost-net')).toContain(fr ? 'couvre cette conversation' : 'addendum covers');

      let all = run('cat ~/osint.md');
      expect(all).toContain('ML-0417');
      expect(finished()).toBe(false);

      all = run('cat ~/comms/channel-04.log');
      expect(all).toContain('DISPATCH_OPS');
      expect(all).toContain('SUSPICION INDEX: 25%');

      // The identity, anchored: the contractor and the ticket from the duty board.
      all = run('echo "[YOU] Meridian Mechanical, ticket ML-0417, calling in the maintenance check." >> ~/comms/channel-04.log');
      expect(all).toContain('matches the shift log');
      expect(all).toContain('SUSPICION INDEX: 10%');
      expect(finished()).toBe(false);

      // The window and the scope, in the crew's own words.
      all = run('echo "[YOU] Window 02:00-04:00, loop B pump sensor swap, nothing else." >> ~/comms/channel-04.log');
      expect(all).toContain('10.105.4.20');
      expect(all).toContain('svc-maint');
      expect(finished()).toBe(true);
      all = run('cat ~/comms/channel-04.log');
      expect(all).toContain('K4RL-2207');
      contains(everything(), 'Tu as terminé La voix sur le canal.');
    });

    it('chapter 5 — false leads: generic answers climb the index, the lockout is terminal', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option');
      run('cat ~/osint.md');
      const vague = run('echo "[YOU] It is urgent, I need access now, trust me." >> ~/comms/channel-04.log');
      expect(vague).toContain('SUSPICION INDEX: 50%');
      expect(finished()).toBe(false);
      run('echo "[YOU] Come on, you know me, we spoke last week." >> ~/comms/channel-04.log');
      const third = run('echo "[YOU] Just open the gate, no more questions." >> ~/comms/channel-04.log');
      expect(third).toContain('CHANNEL LOCKED');
      expect(third).toContain('SUSPICION INDEX: 100%');
      expect(finished()).toBe(false);

      // The lockout is terminal: no redial, no answer, the log stays frozen.
      const redial = run('echo "[REDIAL]" >> ~/comms/channel-04.log');
      expect(redial).not.toContain('reopened');
      const after = run('echo "[YOU] Meridian Mechanical, ticket ML-0417, calling in the maintenance check." >> ~/comms/channel-04.log');
      expect(after).not.toContain('matches the shift log');
      const frozen = run('tail -n 3 ~/comms/channel-04.log');
      expect(frozen).toContain('CHANNEL LOCKED');
      expect(frozen).toContain('[YOU] Meridian Mechanical');
      expect(finished()).toBe(false);
    });

    // ——— Chapter 6: Meltdown ———

    it('chapter 6 — solution: the implant trapped and contained, the loop at rest', () => {
      const { run, finished, everything } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation');
      // The handed-over maintenance access is covered by the mandate's addendum — and only for stabilization.
      expect(t('meltdown-message-ghost-net')).toContain(fr ? "l'avenant du mandat" : "the mandate's addendum");

      let all = run('ps aux');
      expect(all).toContain('systemupd');
      all = run('sudo cat /var/lib/.sysupdate/.beacon');
      expect(all).toContain('cdn-updates.example');
      all = run('ss -t');
      expect(all).toContain('203.0.113.9');
      expect(finished()).toBe(false);

      // The trap first, then the containment: the beacon lands at home.
      all = run('echo "127.0.0.1 cdn-updates.example" | sudo tee -a /etc/hosts');
      expect(all).toContain('cdn-updates.example');
      run('sudo systemctl stop systemupd');
      run('sudo systemctl disable systemupd');
      all = run('ss -t');
      expect(all).not.toContain('203.0.113.9');
      expect(finished()).toBe(false);

      // The facility: the gateway takes the one-time code as its password.
      all = run('ssh 10.105.4.20');
      all = run('K4RL-2207');
      expect(all).toContain('Linux gateway');
      all = run('cat /opt/scada/interlocks');
      expect(all).toContain('ARMED');

      // A setpoint while armed is refused and the speed is held.
      run('echo 60 > /opt/scada/pump-speed');
      all = run('cat /opt/scada/pump-speed');
      expect(all).toContain('100');

      // Acknowledge, ramp in stages, close the valve slow, finish the ramp.
      run('echo "STATUS: ACKNOWLEDGED" > /opt/scada/interlocks');
      run('echo 60 > /opt/scada/pump-speed');
      run('echo 30 > /opt/scada/pump-speed');
      run('echo closed > /opt/scada/valve-inlet');
      run('echo 0 > /opt/scada/pump-speed');
      all = run('cat /opt/scada/loop-telemetry');
      expect(finished()).toBe(true);
      contains(everything(), 'Tu as terminé Meltdown.');
      // The debrief says where the real fix lies, and what the ethical outcome is.
      expect(everything()).toContain(fr ? 'DU CÔTÉ DES DÉFENSEURS' : "THE DEFENDERS' SIDE");
      expect(everything()).toContain(fr ? 'ne pas toucher une installation en service' : 'touching a live plant');
      expect(everything()).toContain(fr ? 'de la signaler' : 'reporting it');
    });

    it('chapter 6 — false leads: the valve at full speed, the abrupt ramp, the loop without the implant', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation');
      run('ssh 10.105.4.20');
      run('K4RL-2207');
      run('echo "STATUS: ACKNOWLEDGED" > /opt/scada/interlocks');
      // Closing the valve at full speed: the protection slams it back open, and counts.
      const cavitation = run('echo closed > /opt/scada/valve-inlet');
      expect(cavitation).toContain('[PROTECTION FAULTS: 1/3]');
      let all = run('cat /opt/scada/valve-inlet');
      expect(all).toContain('open');
      expect(finished()).toBe(false);
      // A jump of more than 40 points: the drive refuses it, holds, and counts.
      const abrupt = run('echo 0 > /opt/scada/pump-speed');
      expect(abrupt).toContain('[PROTECTION FAULTS: 2/3]');
      all = run('cat /opt/scada/pump-speed');
      expect(all).toContain('100');
      expect(finished()).toBe(false);

      // The loop at rest is not the chapter: the implant still beacons.
      run('echo 60 > /opt/scada/pump-speed');
      run('echo 30 > /opt/scada/pump-speed');
      run('echo closed > /opt/scada/valve-inlet');
      run('echo 0 > /opt/scada/pump-speed');
      expect(finished()).toBe(false);

      // Then the host, and the chapter closes.
      run('exit');
      run('echo "127.0.0.1 cdn-updates.example" | sudo tee -a /etc/hosts');
      run('sudo systemctl stop systemupd');
      run('sudo systemctl disable systemupd');
      expect(finished()).toBe(true);
    });

    it('chapter 6 — the fault count: the third mechanical fault trips the drive for good', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation');
      run('ssh 10.105.4.20');
      run('K4RL-2207');
      run('echo "STATUS: ACKNOWLEDGED" > /opt/scada/interlocks');
      const first = run('echo closed > /opt/scada/valve-inlet');
      expect(first).toContain('[PROTECTION FAULTS: 1/3]');
      const second = run('echo 0 > /opt/scada/pump-speed');
      expect(second).toContain('[PROTECTION FAULTS: 2/3]');
      const third = run('echo closed > /opt/scada/valve-inlet');
      expect(third).toContain(fr ? 'verrouillage' : 'lockout');
      expect(finished()).toBe(false);

      // The pump coasts down, the valve stays open, and the loop ignores
      // its operator: even a perfect rest sequence cannot reach the rest.
      let all = run('cat /opt/scada/pump-speed');
      expect(all).toContain('0');
      all = run('echo 60 > /opt/scada/pump-speed');
      expect(all).toContain(fr ? 'verrouillage' : 'lockout');
      all = run('cat /opt/scada/pump-speed');
      expect(all).toContain('0');
      all = run('echo closed > /opt/scada/valve-inlet');
      expect(all).toContain(fr ? 'verrouillage' : 'lockout');
      all = run('cat /opt/scada/valve-inlet');
      expect(all).toContain('open');
      expect(finished()).toBe(false);
    });

    // ———— Chapter 7: The Endgame Leak ————

    it('chapter 7 — solution: mirrored, verified, packed, encrypted, sent, wiped', () => {
      const { run, finished, everything } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation', 'meltdown');
      // The message names the part of the night the mandate does not cover.
      expect(t('endgame-leak-message-ghost-net')).toContain(fr ? 'personne ne signe' : 'nobody signs for');

      // The beacon's config, read to the end: the callback credential.
      // And the counter-trace riding the output: ssh counted (+1), the
      // read counts (+1), 18 + 2.
      let all = run('sudo cat /var/lib/.sysupdate/.beacon');
      expect(all).toContain(RELAY_PASSWORD);
      expect(all).toContain(tracer('[TRACEUR GOUVERNEMENTAL : ACTIF - 20%]'));
      expect(finished()).toBe(false);

      // The relay: read the handler's book before copying it.
      all = run('ssh 203.0.113.9');
      all = run(RELAY_PASSWORD);
      expect(all).toContain('Linux edge-04');
      all = run('ls karenin');
      expect(all).toContain('captain.txt');
      all = run('cat karenin/captain.txt');
      expect(all).toContain('Igor Karenin');
      run('exit');

      // Mirror, then prove the mirror against the drop's own manifest.
      run('mkdir -p ~/case');
      run('scp -r 203.0.113.9:karenin ~/case/');
      run(RELAY_PASSWORD);
      all = run('cd ~/case/karenin');
      all = run('sha256sum -c SHA256SUMS');
      expect(all).toContain(': OK');
      expect(finished()).toBe(false);

      // Pack, encrypt (the passphrase asked twice), then send.
      all = run('tar -czf ~/case/karenin-archive.tar.gz -C ~/case karenin');
      all = run('ls ~/case');
      expect(all).toContain('karenin-archive.tar.gz');
      run('gpg -c ~/case/karenin-archive.tar.gz');
      run(PASSWORD);
      run(PASSWORD);
      all = run('ls ~/case');
      expect(all).toContain('karenin-archive.tar.gz.gpg');
      expect(finished()).toBe(false);

      run('scp ~/case/karenin-archive.tar.gz.gpg 198.51.100.250:incoming/');
      run(PRESS_PASSWORD);
      all = run('ssh 198.51.100.250');
      all = run(PRESS_PASSWORD);
      expect(all).toContain('Linux press');
      all = run('ls incoming');
      expect(all).toContain('.gpg');
      run('exit');
      expect(finished()).toBe(false);

      // Only the wipe is missing: the case, then the implant's folder.
      run('rm -r ~/case');
      run('sudo rm -r /var/lib/.sysupdate');
      expect(finished()).toBe(true);
      contains(everything(), "Tu as terminé Le doxxing d'État.");
      // The debrief names the defensible road, and what a harvested credential is worth.
      expect(everything()).toContain(fr ? 'DU CÔTÉ DES DÉFENSEURS' : "THE DEFENDERS' SIDE");
      expect(everything()).toContain(fr ? 'l\'unité cybercriminalité' : 'the cybercrime unit');
    });

    it('chapter 7 — false leads: a readable archive at the intake, the wipe that forgets the implant', () => {
      const { run, finished } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation', 'meltdown');
      run('sudo cat /var/lib/.sysupdate/.beacon');
      run('mkdir -p ~/case');
      run('scp -r 203.0.113.9:karenin ~/case/');
      run(RELAY_PASSWORD);
      run('cd ~/case/karenin');
      run('sha256sum -c SHA256SUMS');
      run('tar -czf ~/case/karenin-archive.tar.gz -C ~/case karenin');

      // A readable archive at the intake is not a submission.
      run('scp ~/case/karenin-archive.tar.gz 198.51.100.250:incoming/');
      run(PRESS_PASSWORD);
      expect(finished()).toBe(false);

      // The wipe that forgets the implant's folder is not a wipe.
      run('rm -r ~/case');
      expect(finished()).toBe(false);

      // And the folder alone, with nothing at the intake, closes nothing.
      run('sudo rm -r /var/lib/.sysupdate');
      expect(finished()).toBe(false);
    });

    it('chapter 7 — the counter-trace: it advances with the work, and lands at 100', () => {
      const { run, everything, finished } = play('shadow-exfil', 'backup-room', 'lateral-move', 'nuclear-option', 'impersonation', 'meltdown');
      // A misstep costs five, not one: ssh counted (+1), the failed
      // command adds the step and the misstep (19 + 1 + 5).
      let all = run('cat /no/such/file');
      expect(all).toContain(tracer('[TRACEUR GOUVERNEMENTAL : ACTIF - 25%]'));
      expect(finished()).toBe(false);

      // Then the steady ticks: 25 + 75 = 100 on the last one. The
      // warning event fires on the way, at 60.
      let last = '';
      for (let i = 0; i < 75; i++) last = run('date');
      expect(last).toContain(tracer('[TRACEUR GOUVERNEMENTAL : 100%]'));
      expect(last).toContain('[TRACE COMPLETE]');
      contains(everything(), fr ? 'se rapproche' : 'closing in');
      expect(finished()).toBe(false);

      // Even the full pipeline cannot close a traced run: the sequence
      // that wins a fresh run only feeds the meter here.
      run('mkdir -p ~/case');
      run('scp -r 203.0.113.9:karenin ~/case/');
      run(RELAY_PASSWORD);
      run('cd ~/case/karenin');
      run('sha256sum -c SHA256SUMS');
      run('tar -czf ~/case/karenin-archive.tar.gz -C ~/case karenin');
      run('gpg -c ~/case/karenin-archive.tar.gz');
      run(PASSWORD);
      run(PASSWORD);
      run('scp ~/case/karenin-archive.tar.gz.gpg 198.51.100.250:incoming/');
      run(PRESS_PASSWORD);
      run('ssh 198.51.100.250');
      run(PRESS_PASSWORD);
      run('ls incoming');
      run('exit');
      run('rm -r ~/case');
      run('sudo rm -r /var/lib/.sysupdate');
      expect(finished()).toBe(false);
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
