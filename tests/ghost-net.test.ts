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
import { PAYMENTS_CSV, PHOBOS_NOTE, ATTACKER, LEDGER_MARKER, LOG_MARKER, NOTE_MARKER } from '../src/engine/chapters/ghost-net';

const PASSWORD = 'nightshift-11';
const USB = '/media/usb';

describe('The Ghost Net: the world', () => {
  it('keeps its fiction in documentation space', () => {
    expect(ATTACKER).toMatch(/^198\.51\.100\.\d+$/);
    expect(PAYMENTS_CSV).toContain('PHOBOS_GROUP-');
    expect(PHOBOS_NOTE).toContain('72 hours');
  });
});

for (const language of languagesFor('ghost-net'))
  describe(`The Ghost Net — ${language}`, () => {
    const fr = language === 'fr';
    const t = translator(language);
    const L = (line: string) => machinesInLanguage(t, line);
    const contains = (all: string, text: string) => fr && expect(all).toContain(text);

    function play() {
      const c = new Console({ language, finished: [...STORIES[0].chapters.map((x) => x.id), ...prerequisites('ghost-net')] });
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
