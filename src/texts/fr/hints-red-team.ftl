### Équipe Rouge - Indices : un message par étape, avec sa piste et sa
### solution (voir src/engine/hints.ts).

hint-red-team-recon-letter =
    .lead = La lettre de mission dit ce que tu as le droit de sonder, et ce qui est interdit. C'est un fichier dans ton dossier personnel.
    .solution = cat scope.txt

hint-red-team-recon-scan =
    .lead = nmap envoie des paquets à la cible et dit quels ports répondent. Donne-lui le nom de la cible, celui de la lettre.
    .solution = nmap redfort.internal

hint-red-team-recon-trace =
    .lead = Une trace écrite du scan, c'est une preuve pour le rapport : le -oN de nmap écrit la sortie dans un fichier.
    .solution = nmap -sV -oN scan-results.txt redfort.internal

hint-red-team-recon-enumerate =
    .lead = Les services répondent pour de vrai : la page web à curl, les partages Samba à smbclient. Une liste de ports seule cache ce qui est exposé.
    .solution = curl http://redfort.internal/ ou smbclient -L redfort.internal -N

hint-red-team-recon-end =
    .lead = Le rapport commence dans notes.md : les ports ouverts et leurs services, avec tes mots.
    .solution = nano notes.md

hint-red-team-vuln-research-search =
    .lead = searchsploit fouille une base de CVE connues. Donne-lui un nom de service sorti de ton scan.
    .solution = searchsploit apache 2.4.65

hint-red-team-vuln-research-document =
    .lead = Pour chaque service, note dans notes.md les identifiants de CVE renvoyés par searchsploit.
    .solution = nano notes.md

hint-red-team-vuln-research-end =
    .lead = Le but vérifie notes.md : il doit nommer les CVE trouvés, avec les services qu'ils touchent.
    .solution = nano notes.md

hint-red-team-exploitation-exploit =
    .lead = msfconsole lance une commande à la fois avec -q -x « … » : cherche, puis use, puis set RHOSTS, puis exploit.
    .solution = msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"

hint-red-team-exploitation-verify =
    .lead = Un exploit qui réussit ouvre une session. La commande sessions les liste.
    .solution = msfconsole -q -x "sessions"

hint-red-team-exploitation-end =
    .lead = La session, c'est le but : le chapitre est fini quand une session est ouverte sur la cible. Relance l'exploit s'il a échoué : la recherche doit avoir nommé la CVE avant.
    .solution = msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"

hint-red-team-post-exploit-document =
    .lead = Les fichiers de résultats des phases précédentes sont dans ton dossier. Relis-les avant d'écrire le rapport.
    .solution = cat scan-results.txt, puis cat vulnerabilities.txt et cat exploitation-results.txt

hint-red-team-post-exploit-report =
    .lead = report.md doit raconter toute la chaîne : la reconnaissance, les CVE trouvés, celui exploité, et les recommandations.
    .solution = nano report.md

hint-red-team-post-exploit-end =
    .lead = Le but vérifie report.md : il doit nommer la CVE exploitée (CVE-2099-5003) et ce qu'il faut corriger.
    .solution = nano report.md
