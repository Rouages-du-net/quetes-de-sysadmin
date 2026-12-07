// The Red Team and Blue Team stories (54 and 55): each chapter is replayed
// to the end, with at least one false lead, in each language; the expected
// texts are checked in French. Also: the attempts history records the
// failed runs, and two identical replays produce the same timestamps and
// session ids (no Math.random, no real clock).

import { describe, expect, it } from 'vitest';
import { Shell } from '../src/engine/shell';
import { STORIES } from '../src/engine/chapters';
import { translator } from '../src/texts';
import { inLanguage, machinesInLanguage, languagesFor } from './names';

const chapter = (id: string) => STORIES.flatMap((h) => h.chapters).find((c) => c.id === id)!;
const RED_PASSWORD = 'scope-2027';
const BLUE_PASSWORD = 'blueshield-2027';

for (const language of [...languagesFor('red-team'), ...languagesFor('blue-team').filter((l) => !languagesFor('red-team').includes(l))])
  describe(`The security stories — ${language}`, () => {
    const fr = language === 'fr';
    const L = (line: string) => inLanguage(translator(language), machinesInLanguage(translator(language), line));
    const contains = (all: string, text: string) => fr && expect(all).toContain(text);

    // A game: each line (written with the English names), with sudo's password if asked for.
    function part(id: string, password: string) {
      const s = new Shell(chapter(id), language);
      const one = (l: string) => {
        let output = s.execute(L(l)) ?? '';
        // sudo's password, then ufw enable's confirmation (a question, not a wait).
        if (s.waiting) output += '\n' + (s.execute(machinesInLanguage(s.t, password)) ?? '');
        if (s.question) output += '\n' + (s.execute('y') ?? '');
        const errors = s.recoverErrors();
        return [output, ...errors].filter(Boolean).join('\n');
      };
      // Raw line: no translation of the line (the exploit ids contain words
      // like 'webapp' that another story's machines would rename).
      const rawOne = (l: string) => {
        let output = s.execute(l) ?? '';
        if (s.waiting) output += '\n' + (s.execute(machinesInLanguage(s.t, password)) ?? '');
        if (s.question) output += '\n' + (s.execute('y') ?? '');
        const errors = s.recoverErrors();
        return [output, ...errors].filter(Boolean).join('\n');
      };
      const play = (lines: string[]) => lines.map(one).join('\n');
      const playRaw = (lines: string[]) => lines.map(rawOne).join('\n');
      // An editor opened by a command (nano): the text changed, saved, closed.
      const edit = (command: string, change: (text: string) => string) => {
        one(command);
        s.saveEdition(change(s.edition!.text));
        return s.quitEdition();
      };
      return { s, one, play, playRaw, edit };
    }

    // --- Red Team ---

    it('red team, chapter 1 — reconnaissance: the scan and the record; a scan out of scope is a false lead', () => {
      const { s, one, play, playRaw, edit } = part('red-team-recon', RED_PASSWORD);
      // False lead: another machine than the one in scope.
      let all = play(['cat scope.txt', 'nmap -sV 198.51.100.7 -oN wrong.txt']);
      expect(s.finished).toBe(false);
      // The solution: the target in scope, the record with the report line.
      all += '\n' + play(['nmap -sV redfort.internal -oN scan.txt']);
      expect(all).toContain('Nmap scan report for redfort.internal');
      contains(all, '22/tcp');
      if (!fr) expect(all).toContain('Apache httpd 2.4.65');
      if (!fr) expect(all).toContain('Custom Web App 1.0');
      // False lead: a name that is not on the network resolves to nothing.
      all += '\n' + play(['curl http://nowhere.example/']);
      if (!fr) expect(all).toContain('Could not resolve host');
      // The chapter only ends once the services answered in person: the
      // misconfigured web root (the backup folder lists its files) and the
      // guest Samba share.
      all += '\n' + play(['curl http://redfort.internal/backup/']);
      if (!fr) expect(all).toContain('Index of /backup/');
      expect(all).toContain('db.env');
      all += '\n' + play(['smbclient -L redfort.internal -N']);
      expect(all).toContain('maintenance');
      all += '\n' + edit('nano notes.md', (t) => `${t}\nScanned redfort.internal: ssh 22, http 80, samba 445, custom web app 8080. The web root exposes a backup/ folder; the [backups] share is guest-accessible.`);
      expect(s.finished).toBe(true);
      void one;
      void playRaw;
    });

    it('red team, chapter 2 — vulnerability research: searchsploit, then the notes; an unknown service and a made-up CVE are false leads', () => {
      const { s, play, playRaw, edit } = part('red-team-vuln-research', RED_PASSWORD);
      // False lead: a service that is not in the (fictitious) database.
      let all = play(['searchsploit printer-daemon']);
      contains(all, 'Aucune vulnérabilité trouvée');
      if (!fr) expect(all).toContain('No vulnerabilities found.');
      // False lead: writing "CVE-2099 whatever" without a search that really
      // returned it. The chapter checks the state (the CVEs the searches
      // returned), not the string.
      all += '\n' + edit('nano notes.md', (t) => `${t}\nCVE-2099 whatever: the custom web app looks weak.`);
      expect(s.finished).toBe(false);
      // False lead: the invented flags of the old simulation don't exist
      // any more than the real tool's.
      all += '\n' + playRaw(['searchsploit -s apache -v 2.4.53']);
      contains(all, 'option non reconnue');
      if (!fr) expect(all).toContain("unrecognized option '-s'");
      // The results come in the real tool's two-column table.
      all += '\n' + play(['searchsploit apache 2.4.65', 'searchsploit custom-web-app']);
      contains(all, 'Titre de l\'exploit');
      if (!fr) expect(all).toContain('Exploit Title');
      expect(all).toContain('exploits/linux/webapps/50003.py');
      contains(all, 'exécution de code à distance');
      // The solution: the CVE the search returned, written down.
      all += '\n' + edit('nano notes.md', (t) => `${t}\nCVE-2099-5003: the custom web app takes SQL injection on the login parameter.`);
      expect(s.finished).toBe(true);
    });

    it('red team, chapter 3 — exploitation: the attempts history records the failures, the session is deterministic', () => {
      const { s, playRaw } = part('red-team-exploitation', RED_PASSWORD);
      // False leads: an exploit that does not exist, then no RHOSTS.
      let all = playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_9999; exploit"']);
      contains(all, 'introuvable');
      if (!fr) expect(all).toContain("Exploit 'exploit/unix/webapp/cve_2099_9999' not found.");
      all += '\n' + playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; exploit"']);
      contains(all, 'Option requise RHOSTS non renseignée');
      if (!fr) expect(all).toContain('Required option RHOSTS not specified.');
      // False leads: the exploit does not open just any door. Pointed at an
      // address the paper never authorized, it fails (and stays failed even
      // after a scan); pointed blind once the scan exists, it fails too.
      all += '\n' + playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 198.51.100.7; exploit"']);
      contains(all, 'sort du cadre autorisé');
      if (!fr) expect(all).toContain('Nothing opened against 198.51.100.7');
      all += '\n' + playRaw(['nmap -sV redfort.internal -oN scan.txt']);
      if (!fr) expect(all).toContain('Nmap scan report for redfort.internal');
      // False lead: the Shellshock exploit against the real machine — the
      // target's Apache really has no mod_cgi loaded, so it fails honestly
      // (the machine's state, not a scripted refusal).
      all += '\n' + playRaw(['msfconsole -q -x "use exploit/multi/http/apache_mod_cgi_bash_env_exec; set RHOSTS 192.0.2.29; exploit"']);
      contains(all, "ne peut pas être exécuté");
      if (!fr) expect(all).toContain('cannot be executed against the current target state');
      all += '\n' + playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 10.9.9.9; exploit"']);
      contains(all, 'les résultats du scan');
      if (!fr) expect(all).toContain('No host matching 10.9.9.9');
      const attempts = (s.state.metasploit as { attempts?: { success: boolean; exploitId: string }[] } | undefined)?.attempts ?? [];
      // The unknown exploit can't even be selected; the missing RHOSTS, the
      // out-of-scope shot, the blind shot and the mod_cgi shot are recorded
      // as failed attempts.
      expect(attempts.filter((a) => !a.success).length).toBe(4);
      expect(attempts.filter((a) => !a.success)[0].exploitId).toBe('exploit/unix/webapp/cve_2099_5003');

      // The solution: the exploit, the target, the session.
      all += '\n' + playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"']);
      if (!fr) expect(all).toContain('[+] Session 1 opened (shell) with 192.0.2.29');
      contains(all, 'Session 1 ouverte (shell) avec 192.0.2.29');
      expect(s.finished).toBe(true);
      // The exploit landed on the machine: the proof of execution in /tmp,
      // the trace in the application's log, the owned flag in the state.
      const r = s.principal.internal('redfort')!;
      expect((r.state.redfortApp as { owned?: boolean }).owned).toBe(true);
      const proof = r.find('/tmp/.portal-updates');
      expect(proof?.type === 'file' && typeof proof.content === 'string' && proof.content.includes('uid=33(www-data)')).toBe(true);
      const log = r.find('/var/log/redfort-app/access.log');
      expect(log?.type === 'file' && typeof log.content === 'string' && log.content.includes('Metasploit/SMBRelay3')).toBe(true);
    });

    it('red team, chapter 3 — two replays give the same timestamps and session ids', () => {
      const run = () => {
        const { s, playRaw } = part('red-team-exploitation', RED_PASSWORD);
        playRaw(['msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"']);
        const m = s.state.metasploit as { attempts: { timestamp: string }[]; session: { id: number; establishedAt: string } };
        return { attempt: m.attempts.at(-1)!.timestamp, session: m.session.id, opened: m.session.establishedAt };
      };
      const a = run();
      const b = run();
      expect(b).toEqual(a);
    });

    it('red team, chapter 4 — post-exploitation: a report without the findings is a false lead; the evidence read and written ends the story', () => {
      const { s, play, edit } = part('red-team-post-exploit', RED_PASSWORD);
      // The chapter opens with the session already established: the proof
      // and the log line the exploit left are on the machine from the start.
      const r = s.principal.internal('redfort')!;
      expect((r.state.redfortApp as { owned?: boolean }).owned).toBe(true);
      expect(r.find('/tmp/.portal-updates')?.type).toBe('file');
      // False lead: the report stays without the exploited CVE.
      let all = play(['cat exploitation-results.txt']);
      all += '\n' + edit('nano report.md', (t) => `${t}\nThe target was checked.`);
      expect(s.finished).toBe(false);
      // False lead: the wrong CVE (the state's successful attempt exploited
      // CVE-2099-5003, not the Apache one).
      all += '\n' + edit('nano report.md', (t) => `${t}\nCVE-2099-5001 was exploited on custom-web-app.`);
      expect(s.finished).toBe(false);
      // The solution: the report names the findings — the exploited CVE and
      // the vulnerable service.
      all += '\n' + edit('nano report.md', (t) => `${t}\nCVE-2099-5003 was exploited: SQL injection in custom-web-app; the session was closed after the evidence was collected.`);
      expect(s.finished).toBe(true);
    });

    // --- Blue Team ---

    it('blue team, chapter 1 — detection: the exercise\'s traces in the application\'s log; the old auth.log is a false lead', () => {
      const { s, play, edit } = part('blue-team-detection', BLUE_PASSWORD);
      // False lead: the classic auth.log — it says nothing about this incident.
      let all = play(['cat /var/log/auth.log']);
      if (!fr) expect(all).toContain('No such file or directory');
      contains(all, 'Aucun fichier ou dossier de ce nom');
      expect(s.finished).toBe(false);
      // The solution: the application's log holds the exercise's traces.
      all += '\n' + play(['cat /var/log/redfort-app/access.log']);
      expect(all).toContain('192.0.2.36');
      expect(all).toContain('Metasploit/SMBRelay3');
      expect(all).toContain('"GET /login?user=admin\'&pass= HTTP/1.1" 500');
      expect(all).toContain('"POST /login HTTP/1.1" 200');
      // The indicators written down: the source address and the tool.
      all += '\n' + edit('nano incident-log.md', (t) => `${t}\n192.0.2.36 probed the portal (500 on the flawed login) and got in with Metasploit/SMBRelay3; /tmp/.portal-updates to check.`);
      expect(s.finished).toBe(true);
    });

    it('blue team, chapter 2 — investigation: the scan without root fails, with root it reads the machine; notes without the findings are a false lead', () => {
      const { s, play, edit } = part('blue-team-investigation', BLUE_PASSWORD);
      // False lead: rkhunter without root.
      let all = play(['rkhunter --check']);
      contains(all, 'doit être exécuté en tant que root');
      if (!fr) expect(all).toContain('must be run as root');
      expect(s.finished).toBe(false);
      // The solution: the scan as root, then each warning confirmed on the files.
      all += '\n' + play(['sudo rkhunter --check', 'ls -la /tmp/', 'grep PermitRootLogin /etc/ssh/sshd_config']);
      expect(all).toContain('[ WARNING ]');
      expect(all).toContain('/tmp/.portal-updates');
      contains(all, 'Connexion root par SSH');
      contains(all, 'Fichier suspect trouvé');
      expect(all).toContain('PermitRootLogin yes');
      // False lead: notes that name none of the findings.
      all += '\n' + edit('nano scan-results.md', (t) => `${t}\nTwo warnings, all handled.`);
      expect(s.finished).toBe(false);
      // The findings, named.
      all += '\n' + edit('nano scan-results.md', (t) => `${t}\nrkhunter confirms: /tmp/.portal-updates planted (www-data); PermitRootLogin yes in sshd_config.`);
      expect(s.finished).toBe(true);
    });

    it('blue team, chapter 3 — containment: the firewall alone is a false lead; with the planted file removed the chapter ends', () => {
      const { s, play, edit } = part('blue-team-containment', BLUE_PASSWORD);
      // False lead: the firewall on, but the planted file left in place.
      let all = play(['sudo ufw enable']);
      expect(s.finished).toBe(false);
      contains(all, 'Le pare-feu est actif');
      // The solution: the firewall, the exercise desk's address blocked, the planted file removed.
      all += '\n' + play(['sudo ufw deny from 192.0.2.36', 'sudo rm /tmp/.portal-updates']);
      all += '\n' + edit('nano containment-steps.md', (t) => `${t}\nufw on and 192.0.2.36 denied; the planted file /tmp/.portal-updates removed.`);
      expect(s.finished).toBe(true);
    });

    it('blue team, chapter 4 — hardening: the update without sshd_config is a false lead; the whole pass ends the story', () => {
      const { s, play, edit } = part('blue-team-hardening', BLUE_PASSWORD);
      // False lead: the update and the report, but sshd_config left as it was.
      let all = play(['sudo apt upgrade']);
      all += '\n' + edit('nano hardening-report.md', (t) => `${t}\nUpdates installed.`);
      expect(s.finished).toBe(false);
      // The solution: the update, sshd_config fixed, a clean scan, the report.
      all += '\n' + play(['sudo apt upgrade']);
      all += '\n' + edit('sudo nano /etc/ssh/sshd_config', (t) => t.replace('PermitRootLogin yes', 'PermitRootLogin no'));
      all += '\n' + play(['sudo rkhunter --check']);
      expect(all).toContain('[ OK ]');
      expect(all).not.toContain('[ WARNING ]');
      contains(all, 'Aucun fichier suspect trouvé');
      all += '\n' + edit('nano hardening-report.md', (t) => `${t}\nUpdates installed; PermitRootLogin no; the planted file removed; final rkhunter scan is clean.`);
      expect(s.finished).toBe(true);
    });
  });
