### Équipe Rouge - Indices

## Chapitre 1 : Reconnaissance

hints-red-team-recon-1 = Utilisez nmap pour analyser le système cible : nmap redfort.internal
hints-red-team-recon-2 = Utilisez nmap avec détection de version : nmap -sV redfort.internal
hints-red-team-recon-3 = Enregistrez vos résultats d'analyse dans un fichier : nmap -sV -oN scan-results.txt redfort.internal
hints-red-team-recon-4 = Lisez le document de portêee pour comprendre ce que vous ètes autorisé à analyser : cat scope.txt
hints-red-team-recon-5 = Vérifiez quels fichiers existent dans votre répertoire personnel : ls

## Chapitre 2 : Recherche de vulnérabilités

hints-red-team-vuln-research-1 = Utilisez searchsploit pour trouver des vulnérabilités : searchsploit apache
hints-red-team-vuln-research-2 = Recherchez des versions spécifiques : searchsploit apache 2.4.53
hints-red-team-vuln-research-3 = Listez tous les services disponibles dans la base de données : searchsploit -l
hints-red-team-vuln-research-4 = Recherchez plusieurs services : searchsploit -s openssh -v 8.9
hints-red-team-vuln-research-5 = Vérifiez les résultats de l'analyse de la phase précédente : cat scan-results.txt

## Chapitre 3 : Exploitation

hints-red-team-exploitation-1 = Démarrez metasploit : msfconsole
hints-red-team-exploitation-2 = Recherchez des exploits : search cve_2099
hints-red-team-exploitation-3 = Utilisez un exploit : use exploit/unix/webapp/cve_2099_5003
hints-red-team-exploitation-4 = Définissez l'IP cible : set RHOSTS 192.0.2.29
hints-red-team-exploitation-5 = Exécutez l'exploit : exploit
hints-red-team-exploitation-6 = Vérifiez quels exploits sont disponibles : searchsploit -l

## Chapitre 4 : Post-Exploitation

hints-red-team-post-exploit-1 = Passez en revue vos résultats d'analyse : cat scan-results.txt
hints-red-team-post-exploit-2 = Passez en revue vos découvertes de vulnérabilités : cat vulnerabilities.txt
hints-red-team-post-exploit-3 = Créez un rapport complet : nano report.md
hints-red-team-post-exploit-4 = Vérifiez vos notes : cat notes.md
hints-red-team-post-exploit-5 = Documentez la chaêene d'attaque complète dans votre rapport
