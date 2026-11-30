// "The Fleet": Ansible. Each chapter replayed in each language: the
// solution, another one, and the false leads.

import { describe, expect, it } from 'vitest';
import { Console } from '../src/engine/console';
import { STORIES } from '../src/engine/chapters';
import { prerequisites } from '../src/engine/unlocking';
import { translator } from '../src/texts';
import { machineName } from '../src/engine/machines';
import { inLanguage, languagesFor } from './names';
import { hint } from '../src/engine/hints';

const ERASER = STORIES.find((h) => h.id === 'eraser')!.chapters.map((c) => c.id);
const BEFORE = [...new Set([...ERASER, ...prerequisites('fleet')])];

for (const language of languagesFor('fleet'))
  describe(`Language: ${language}`, () => {
    const fr = language === 'fr';
    const L = (line: string) => inLanguage(translator(language), line);
    const part = (finished: string[], chapter: string) => {
      const c = new Console({ language, finished: [...BEFORE, ...finished] });
      const play = (lines: string[]) => lines.map((l) => c.execute(L(l)) ?? '').join('\n');
      const write = (file: string, change: (text: string) => string) => {
        c.execute(`nano ${file}`);
        c.save(change(c.edition!.text));
        return c.quitEdition();
      };
      play(['ssh pilot', 'yes']);
      expect(c.remote?.shell.chapter.id).toBe(chapter);
      const centre = (n: string) => c.remote!.shell.internal(n)!;
      return { c, jouer: play, ecrire: write, centre };
    };

    describe("The Inventory", () => {
      it('solution: the right directory, the host keys, the right account, the missing centre', () => {
        const { c, jouer: play, ecrire: write } = part([], 'inventory');
        let all = play(['ansible centres -m ping']);
        expect(all).toContain('[WARNING]: No inventory was parsed, only implicit localhost is available');
        const pilot = machineName(translator(language), 'pilot');
        expect(play(['cat /etc/hosts'])).toContain(`192.0.2.25\t${pilot}.internal ${pilot}`);
        all = play(['cd ansible', 'ansible centres -m ping']);
        expect(all).toContain('north | UNREACHABLE! => {');
        expect(all).toContain('"msg": "Failed to connect to the host via ssh: Host key verification failed."');
        if (fr) expect(all).toContain('ne pose\njamais'.replace('\n', ' '));
        for (const n of ['north', 'south', 'east']) play([`ssh deploy@${n}`, 'yes', 'exit']);
        all = play(['ansible centres -m ping']);
        expect(all).toContain('theo@north: Permission denied (publickey,password).');
        write('ansible.cfg', (t) => t.replace('remote_user = theo', 'remote_user = deploy'));
        all = play(['ansible centres -m ping', 'ansible-inventory --graph']);
        expect(all).toContain('"ping": "pong"');
        expect(all).toContain('  |--@centres:\n  |  |--north\n  |  |--south');
        if (fr) expect(all).toContain('connaît que deux');
        expect(c.finished).not.toContain('inventory');
        write('inventory.ini', (t) => `${t}\neast\n`);
        all = play(['ansible centres -m ping']);
        expect(all).toContain('east | SUCCESS => {');
        if (fr) expect(all).toContain('https://docs.ansible.com/projects/ansible/latest/inventory_guide/intro_inventory.html');
        expect(c.finished).toContain('inventory');
      });

      it("the hint follows the real blocker: east's host key, then the end", () => {
        const { c, jouer: play, ecrire: write } = part([], 'inventory');
        const s = () => c.remote!.shell;
        play(['cd ansible', 'ansible centres -m ping']);
        for (const n of ['north', 'south']) play([`ssh deploy@${n}`, 'yes', 'exit']);
        // remote_user fixed before its error was ever seen: 'account' is never flagged.
        write('ansible.cfg', (t) => t.replace('remote_user = theo', 'remote_user = deploy'));
        play(['ansible centres -m ping']);
        expect(s().flags.has('account')).toBe(false);
        write('inventory.ini', (t) => `${t}\neast\n`);
        expect(play(['ansible centres -m ping'])).toContain('east | UNREACHABLE! => {');
        expect(hint(s()).step).toBe('key-host');
        play(['ssh deploy@east', 'yes', 'exit']);
        // Nothing blocks but the last ping: the end's hint, not a step already fixed.
        expect(hint(s()).step).toBe('end');
        play(['ansible centres -m ping']);
        expect(c.finished).toContain('inventory');
      });

      it('other solution: host_key_checking off, -u deploy; and the commands', () => {
        const { c, jouer: play, ecrire: write } = part([], 'inventory');
        play(['cd ansible']);
        write('ansible.cfg', (t) => `${t}\nhost_key_checking = False\n`);
        write('inventory.ini', (t) => `${t}\neast\n`);
        let all = play(['ansible --version', 'ansible-doc -l', 'ansible-doc ping', 'man ansible', 'ansible centres -x', 'ansible']);
        expect(all).toContain('ansible [core 2.18.6]');
        expect(all).toContain('ansible.builtin.lineinfile');
        expect(all).toContain('> ANSIBLE.BUILTIN.PING');
        expect(all).toContain('ansible: error: unrecognized arguments: -x');
        expect(all).toContain('ansible: error: the following arguments are required: pattern');
        all = play(['ansible centres -m ping -u deploy', 'ansible centres --list-hosts']);
        expect(all).toContain('  hosts (3):');
        expect(c.finished).toContain('inventory');
      });
    });

    describe('The Playbook', () => {
      const fix = (line: string) => (t: string) =>
        t
          .replace(/shell: echo "(.*)" >> \/etc\/motd/, `copy:\n            content: "${line}\\n"\n            dest: /etc/motd`)
          .replace('command: mkdir /srv/shared', 'file:\n            path: /srv/shared\n            state: directory\n            mode: "0755"');

      it('solution: copy and file, then a second run that changes nothing', () => {
        const { c, jouer: play, ecrire: write, centre } = part(['inventory'], 'playbook');
        let all = play(['cd ansible', 'ansible-playbook site.yml']);
        expect(all).toMatch(/fatal: \[north\]: FAILED! => \{"changed": true, "cmd": \["mkdir", "\/srv\/shared"\], "rc": 1/);
        expect(all).toMatch(/north +: ok=3 +changed=1 +unreachable=0 +failed=1/);
        if (fr) expect(all).toContain('ligne en double');
        expect(c.remote!.shell.status).toBe(2);
        const line = c.t('playbook-line-motd');
        write('site.yml', fix(line));
        // The rehearsal changes nothing.
        all = play(['ansible-playbook site.yml --check --diff']);
        expect(all).toContain('--- before: /etc/motd');
        expect(centre('south').read('/etc/motd')!.split(line).length - 1).toBe(1);
        all = play(['ansible-playbook site.yml']);
        expect(all).toMatch(/south +: ok=4 +changed=1 +unreachable=0 +failed=0/);
        if (fr) expect(all).toContain('en le relançant');
        expect(c.finished).not.toContain('playbook');
        all = play(['ansible-playbook site.yml', 'ansible centres -a "cat /etc/motd"']);
        expect(all).toMatch(/east +: ok=4 +changed=0 +unreachable=0 +failed=0/);
        expect(centre('north').read('/etc/motd')).toBe(`${line}\n`);
        expect(c.finished).toContain('playbook');
      });

      it('other solution: command with creates; false leads: lineinfile keeping the duplicate, badly written YAML and module', () => {
        const { c, jouer: play, ecrire: write, centre } = part(['inventory'], 'playbook');
        const line = c.t('playbook-line-motd');
        play(['cd ansible']);
        // A YAML error: Ansible shows the faulty line.
        write('site.yml', (t) => t.replace('      apt:\n', '      apt: name: htop\n'));
        let all = play(['ansible-playbook site.yml --syntax-check']);
        expect(all).toContain('ERROR! Syntax Error while loading YAML.\n  mapping values are not allowed in this context');
        write('site.yml', (t) => t.replace('      apt: name: htop\n', '      aptt:\n'));
        all = play(['ansible-playbook site.yml']);
        expect(all).toContain("ERROR! couldn't resolve module/action 'aptt'");
        write('site.yml', (t) =>
          t
            .replace('      aptt:\n', '      apt:\n')
            .replace(/shell: echo "(.*)" >> \/etc\/motd/, `lineinfile:\n            path: /etc/motd\n            regexp: Ansible\n            line: "${line}"`)
            .replace('command: mkdir /srv/shared', 'command: mkdir /srv/shared creates=/srv/shared'),
        );
        play(['ansible-playbook site.yml', 'ansible-playbook site.yml']);
        // lineinfile replaces the last line found: on north, the duplicate line remains.
        expect(centre('north').read('/etc/motd')!.split(line).length - 1).toBe(2);
        expect(c.finished).not.toContain('playbook');
        write('site.yml', (t) => t.replace(`lineinfile:\n            path: /etc/motd\n            regexp: Ansible\n            line: "${line}"`, `copy:\n            content: "${line}\\n"\n            dest: /etc/motd`));
        play(['ansible-playbook site.yml', 'ansible-playbook site.yml']);
        expect(c.finished).toContain('playbook');
      });
    });

    describe('The Rehearsal', () => {
      const sameName = (t: string) => t.replace(/notify: (\S+) ssh/, (_, word: string) => `notify: ${word.toLowerCase()} ssh`);

      it('solution: the rehearsal, the handler, one centre, then all of them', () => {
        const { c, jouer: play, ecrire: write, centre } = part(['inventory', 'playbook'], 'rehearsal');
        let all = play(['cd ansible', 'ansible-playbook ssh.yml --check --diff']);
        expect(all).toContain('+PasswordAuthentication no');
        expect(all).toContain("ERROR! The requested handler '");
        expect(centre('north').read('/etc/ssh/sshd_config')).not.toContain('PasswordAuthentication no');
        if (fr) expect(all).toContain('majuscules comprises');
        // Without fixing, on north: the file changes, sshd is not reloaded.
        all = play(['ansible-playbook ssh.yml --limit north']);
        expect(centre('north').state.sshd.load.passwordauthentication).toBe('yes');
        if (fr) expect(all).toContain('ne notifie plus');
        write('ssh.yml', sameName);
        all = play(['ansible-playbook ssh.yml --limit north']);
        expect(all).toMatch(/north +: ok=2 +changed=0/);
        all = play(['ansible north -b -m service -a "name=ssh state=reloaded"', 'ansible north -m ping']);
        expect(all).toContain('north | CHANGED => {');
        expect(centre('north').state.sshd.load.passwordauthentication).toBe('no');
        all = play(['ansible-playbook ssh.yml']);
        expect(all).toContain('RUNNING HANDLER [');
        expect(c.finished).not.toContain('rehearsal');
        all = play(['ansible-playbook ssh.yml']);
        expect(all).toMatch(/east +: ok=2 +changed=0 +unreachable=0 +failed=0/);
        if (fr) expect(all).toContain('https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_handlers.html');
        expect(c.finished).toContain('rehearsal');
      });

      it('other solution: the handler renamed from the rehearsal on, then --limit and all', () => {
        const { c, jouer: play, ecrire: write } = part(['inventory', 'playbook'], 'rehearsal');
        play(['cd ansible']);
        write('ssh.yml', (t) => t.replace(/- name: (\S+) ssh\n/, (_, word: string) => `- name: ${word[0].toUpperCase()}${word.slice(1)} ssh\n`));
        let all = play(['ansible-playbook ssh.yml --check']);
        expect(all).not.toContain('ERROR!');
        all = play(['ansible-playbook ssh.yml -l north', 'ansible-playbook ssh.yml', 'ansible-playbook ssh.yml']);
        if (fr) expect(all).toContain("qu'on s'y connecte toujours");
        expect(c.finished).toContain('rehearsal');
      });

      it('false lead: all three centres at once, without the rehearsal', () => {
        const { c, jouer: play, ecrire: write, centre } = part(['inventory', 'playbook'], 'rehearsal');
        play(['cd ansible']);
        write('ssh.yml', sameName);
        let all = play(['ansible-playbook ssh.yml', 'ansible-playbook ssh.yml']);
        expect(all).toMatch(/east +: ok=2 +changed=0/);
        expect(centre('east').state.sshd.load.passwordauthentication).toBe('no');
        if (fr) expect(all).toContain('Recommence le');
        expect(c.finished).not.toContain('rehearsal');
        // A check run afterwards doesn't make it rehearsed.
        all = play(['ansible-playbook ssh.yml --check --diff', 'ansible-playbook ssh.yml --limit north', 'ansible-playbook ssh.yml']);
        expect(c.finished).not.toContain('rehearsal');
      });

      it('false lead: --check, then all three at once', () => {
        const { c, jouer: play, ecrire: write } = part(['inventory', 'playbook'], 'rehearsal');
        play(['cd ansible']);
        write('ssh.yml', sameName);
        play(['ansible-playbook ssh.yml --check --diff', 'ansible-playbook ssh.yml', 'ansible-playbook ssh.yml']);
        expect(c.finished).not.toContain('rehearsal');
      });
    });
  });
