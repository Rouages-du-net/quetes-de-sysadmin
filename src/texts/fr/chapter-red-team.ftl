### Équipe Rouge - Textes des chapitres

chapter-red-team-recon = Reconnaissance
    .summary = Effectuer une reconnaissance autorisée sur le système cible pour identifier les ports ouverts et les services.

chapter-red-team-vuln-research = Recherche de vulnérabilités
    .summary = Utiliser searchsploit pour trouver des vulnérabilités pour les services découverts lors de la reconnaissance.

chapter-red-team-exploitation = Exploitation
    .summary = Utiliser metasploit pour exploiter les vulnérabilités identifiées dans un environnement simulé.

chapter-red-team-post-exploit = Post-Exploitation
    .summary = Documenter les résultats, nettoyer et créer un rapport de test d'intrusion.

## Chapitre 1 : Reconnaissance

red-team-welcome-txt = 
  =================================================================================
  OPÉRATION ÉQUIPE ROUGE - TEST D'INTRUSION AUTORISÉ
  =================================================================================

  Mission : Réaliser un test d'intrusion autorisé contre le système cible.
  
  PORTÉE : redfort.internal (192.0.2.29) UNIQUEMENT
  
  IMPORTANT : Ceci est une SIMULATION de test autorisé. Les actions offensives
  dans le monde réel sans autorisation préalable sont ILLÉGALES et NON ÉTHIQUES.
  
  Votre objectif : Effectuer une reconnaissance sur le système cible pour
  identifier les ports ouverts, les services en cours d'exécution et leurs versions.
  
  Outils disponibles : nmap, ss, curl
  
  Commencez par lire le document de portée : cat scope.txt
  
  =================================================================================

red-team-scope-txt = 
  TEST D'INTRUSION - LETTRE D'ENGAGEMENT
  =========================================
  
  Client : Organisation de formation en sécurité
  Cible : redfort.internal (192.0.2.29)
  Date : 2027-01-15
  
  ACTIVITÉS AUTORISÉES :
  - Analyse réseau (nmap)
  - Énumération des services
  - Recherche de vulnérabilités
  - Exploitation des vulnérabilités identifiées (simulée)
  
  LIMITATIONS DE PORTÉE :
  - UNIQUEMENT cibler redfort.internal (192.0.2.29)
  - Ne PAS analyser ou attaquer d'autres systèmes
  - Ne PAS effectuer d'attaques par déni de service
  - Toutes les CVE utilisées sont FICTIVES (format CVE-2099-NNNN)
  
  CADRE JURIDIQUE :
  Ce test est réalisé sous autorisation écrite du propriétaire du système.
  Toutes les actions sont à but éducatif dans un environnement simulé.
  
  RAPPORT :
  Documentez toutes vos découvertes dans notes.md
  
  =================================================================================

red-team-notes-md = 
  # Notes de test d'intrusion
  
  ## Portée
  - Cible : redfort.internal (192.0.2.29)
  - Autorisé : Analyse réseau, énumération des services
  - Interdit : Attaquer d'autres systèmes
  
  ## Résultats du scan
  
  ## Vulnérabilités potentielles
  
  ## Recommandations

## Chapitre 2 : Recherche de vulnérabilités

red-team-vuln-welcome-txt = 
  =================================================================================
  ÉQUIPE ROUGE - RECHERCHE DE VULNÉRABILITÉS
  =================================================================================

  Vous avez terminé la reconnaissance. Maintenant, recherchez des vulnérabilités
  connues pour les services que vous avez identifiés.
  
  Services découverts :
  - OpenSSH 8.9 (port 22)
  - Apache 2.4.53 (ports 80, 443)
  - Samba 4.15.0 (port 445)
  
  Utilisez searchsploit pour rechercher des vulnérabilités :
  searchsploit apache 2.4.53
  searchsploit openssh 8.9
  searchsploit samba 4.15.0
  
  Documentez vos résultats dans notes.md
  
  =================================================================================

red-team-scan-results-txt = 
  Nmap scan report for redfort.internal
  Host is up (0.50s latency).
  Not shown: 996 closed ports
  PORT    STATE SERVICE     VERSION
  22/tcp  open  ssh         OpenSSH 8.9
  80/tcp  open  http        Apache 2.4.53
  443/tcp open  https       Apache 2.4.53
  445/tcp open  microsoft-ds Samba 4.15.0
  
  Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
  Nmap done: 1 IP address (1 host up) scanned in 0.50 seconds

## Chapitre 3 : Exploitation

red-team-exploit-welcome-txt = 
  =================================================================================
  ÉQUIPE ROUGE - EXPLOITATION
  =================================================================================

  Vous avez identifié des vulnérabilités potentielles. Maintenant, vous allez
  exploiter l'une d'entre elles dans un environnement SIMULÉ.
  
  IMPORTANT : Toutes les exploitations sont SIMULÉES. Aucune action réelle
  n'est effectuée contre des systèmes réels.
  
  Utilisez metasploit pour exploiter la vulnérabilité :
  msfconsole
  
  Une fois dans msfconsole :
  - Listons les exploits disponibles : search cve_2099_5003
  - Sélectionnez un exploit : use exploit/unix/webapp/cve_2099_5003
  - Configurez les options : set RHOSTS 192.0.2.29
  - Exécutez : exploit
  
  Documentez vos résultats dans exploitation-results.txt
  
  =================================================================================

red-team-vulnerabilities-txt = 
  Vulnerability Research Results
  =============================
  
  Search results for 'apache 2.4.53':
  - CVE-2099-5001: Apache HTTP Server Remote Code Execution
    Service: apache
    Version: 2.4.53
    Type: remote
    Description: A vulnerability in Apache HTTP Server allows remote attackers to execute arbitrary code via crafted HTTP requests
    Reference: EDB-ID:50001
  
  Search results for 'custom-web-app':
  - CVE-2099-5003: Custom Web Application SQL Injection
    Service: custom-web-app
    Version: 1.0
    Type: web
    Description: The custom web application is vulnerable to SQL injection via the login parameter
    Reference: EDB-ID:50003

## Chapitre 4 : Post-Exploitation

red-team-post-welcome-txt = 
  =================================================================================
  ÉQUIPE ROUGE - POST-EXPLOITATION
  =================================================================================

  Félicitations ! Vous avez exploité avec succès une vulnérabilité SIMULÉE.
  
  Maintenant, vous devez :
  1. Documenter vos résultats
  2. Nettoyer toutes les traces
  3. Créer un rapport de test d'intrusion
  
  Documentez tout dans report.md
  
  =================================================================================

red-team-exploitation-results-txt = 
  Exploitation Results
  ====================
  
  Successfully exploited CVE-2099-5003!
  A reverse shell has been established.
  
  Target: 192.0.2.29 (redfort.internal)
  Exploit: Custom Web Application SQL Injection
  Timestamp: 2027-01-15T10:30:00Z
  
  NOTE: This was a SIMULATED exploitation for educational purposes only.

red-team-report-md = 
  # Penetration Test Report
  
  ## Executive Summary
  
  A penetration test was conducted against redfort.internal (192.0.2.29) on 2027-01-15.
  
  ## Methodology
  
  ### Reconnaissance
  - Network scanning with nmap
  - Service enumeration
  
  ### Vulnerability Research
  - Used searchsploit to identify known vulnerabilities
  - Found CVE-2099-5001, CVE-2099-5003
  
  ### Exploitation
  - Successfully exploited CVE-2099-5003 (simulated)
  - Gained access to the target system
  
  ### Post-Exploitation
  - Documented all findings
  - Cleaned up all traces
  
  ## Findings
  
  1. Apache 2.4.53 - CVE-2099-5001
  2. Custom Web Application 1.0 - CVE-2099-5003 (exploited)
  
  ## Recommendations
  
  1. Update Apache to the latest version
  2. Fix SQL injection vulnerability in custom web application
  3. Implement proper input validation
  4. Regular vulnerability assessments
  
  ## Conclusion
  
  The test identified critical vulnerabilities that should be addressed immediately.
  All testing was conducted in a SIMULATED environment for educational purposes.

## Débriefings

red-team-recon-debrief = 
  Well done! You have completed the reconnaissance phase.
  
  Key points:
  - You identified all open ports on the target system
  - You discovered running services and their versions
  - You stayed within the authorized scope
  
  Next: Use searchsploit to find vulnerabilities for these services.

red-team-vuln-debrief = 
  Excellent work! You have identified potential vulnerabilities.
  
  Key points:
  - You used searchsploit to find known vulnerabilities
  - You identified CVE-2099-5001 and CVE-2099-5003
  - You documented your findings
  
  Next: Use metasploit to exploit one of these vulnerabilities.

red-team-exploit-debrief = 
  Great job! You have successfully exploited a vulnerability.
  
  Key points:
  - You used metasploit to exploit CVE-2099-5003
  - The exploitation was SIMULATED and SAFE
  - You maintained proper authorization throughout
  
  Next: Document your findings and create a report.

red-team-post-debrief = 
  Congratulations! You have completed the Red Team story.
  
  Summary:
  - Performed authorized reconnaissance
  - Researched vulnerabilities
  - Exploited a vulnerability (simulated)
  - Documented all findings
  
  You have demonstrated the complete penetration testing process in a safe,
  authorized, and educational environment.

## Étapes et indices (traductions des textes du moteur)

red-team-recon = Reconnaissance
    .summary = Scanner le système cible pour identifier les ports ouverts et les services en cours d'exécution. Utilisez nmap pour réaliser un scan complet.

red-team-recon-welcome =
  Vous êtes le pentesteur. Votre première mission est de réaliser une
  reconnaissance du système cible.

  Utilisez nmap pour scanner redfort.internal et identifier :
  - les ports ouverts
  - les services en cours d'exécution
  - les versions des services

  Enregistrez les résultats de votre scan dans un fichier pour les analyser plus tard.

red-team-recon-hint-1 = Utilisez nmap pour scanner la cible : nmap redfort.internal
red-team-recon-hint-2 = Utilisez nmap avec détection de version : nmap -sV redfort.internal
red-team-recon-hint-3 = Enregistrez les résultats dans un fichier : nmap -sV -oN scan-results.txt redfort.internal

red-team-recon-step-letter = Lire le document de portée
red-team-recon-step-scan = Réaliser un scan nmap sur la cible
red-team-recon-step-trace = Enregistrer les résultats du scan dans un fichier
red-team-recon-step-end = Documenter vos découvertes dans notes.md

red-team-recon-step-letter-ok = Vous avez lu le document de portée.
red-team-recon-step-scan-ok = Vous avez réalisé un scan sur la cible.
red-team-recon-step-trace-ok = Vous avez enregistré les résultats du scan.
red-team-recon-step-end-ok = Reconnaissance terminée !

red-team-vuln-research = Recherche de vulnérabilités
    .summary = Utilisez searchsploit pour trouver des vulnérabilités connues pour les services découverts. Recherchez les CVE et identifiez les vecteurs d'attaque potentiels.

red-team-vuln-welcome =
  Vous êtes dans la phase de recherche de vulnérabilités. Utilisez searchsploit
  pour trouver des vulnérabilités connues pour les services découverts pendant
  la reconnaissance.

  Essayez de chercher :
  - searchsploit apache 2.4.53
  - searchsploit openssh 8.9
  - searchsploit samba 4.15.0

  Concentrez-vous sur les exploits distants exécutables depuis votre position.

red-team-vuln-hint-1 = Utilisez searchsploit pour trouver des vulnérabilités : searchsploit apache
red-team-vuln-hint-2 = Cherchez des versions précises : searchsploit -s apache -v 2.4.53
red-team-vuln-hint-3 = Listez tous les services disponibles : searchsploit -l

red-team-vuln-step-welcome = Bienvenue dans la recherche de vulnérabilités
red-team-vuln-step-search = Chercher des vulnérabilités avec searchsploit
red-team-vuln-step-analyze = Analyser les résultats de vulnérabilités
red-team-vuln-step-document = Documenter vos découvertes dans notes.md
red-team-vuln-step-end = Recherche de vulnérabilités terminée

red-team-vuln-step-welcome-ok = Phase de recherche de vulnérabilités commencée.
red-team-vuln-step-search-ok = Vous avez cherché des vulnérabilités.
red-team-vuln-step-analyze-ok = Vous avez analysé les résultats.
red-team-vuln-step-document-ok = Vous avez documenté vos découvertes.
red-team-vuln-step-end-ok = Recherche de vulnérabilités terminée !

red-team-exploitation = Exploitation
    .summary = Utilisez metasploit pour exploiter une vulnérabilité identifiée lors de votre recherche. Établissez une session sur le système cible.

red-team-exploit-welcome =
  Vous êtes dans la phase d'exploitation. Utilisez metasploit pour exploiter
  une vulnérabilité du système cible.

  Étapes :
  1. Lancez msfconsole
  2. Cherchez des exploits : search cve_2099
  3. Utilisez un exploit adapté : use exploit/unix/webapp/cve_2099_5003
  4. Définissez les options requises (RHOSTS, etc.)
  5. Exécutez l'exploit : exploit

  Concentrez-vous sur l'injection SQL de l'application web personnalisée
  (CVE-2099-5003), la plus susceptible de réussir d'après votre recherche.

red-team-exploit-hint-1 = Lancez metasploit : msfconsole
red-team-exploit-hint-2 = Cherchez des exploits : search cve_2099
red-team-exploit-hint-3 = Sélectionnez un exploit : use exploit/unix/webapp/cve_2099_5003
red-team-exploit-hint-4 = Définissez la cible : set RHOSTS 192.0.2.29
red-team-exploit-hint-5 = Exécutez l'exploit : exploit

red-team-exploit-step-welcome = Bienvenue dans la phase d'exploitation
red-team-exploit-step-select = Sélectionner un exploit dans metasploit
red-team-exploit-step-configure = Configurer les options de l'exploit
red-team-exploit-step-exploit = Exécuter l'exploit
red-team-exploit-step-verify = Vérifier que la session est établie
red-team-exploit-step-end = Exploitation terminée

red-team-exploit-step-welcome-ok = Phase d'exploitation commencée.
red-team-exploit-step-select-ok = Vous avez sélectionné un exploit.
red-team-exploit-step-configure-ok = Vous avez configuré l'exploit.
red-team-exploit-step-exploit-ok = Vous avez exécuté l'exploit.
red-team-exploit-step-verify-ok = Vous avez vérifié la session.
red-team-exploit-step-end-ok = Exploitation terminée !

red-team-post-exploit = Post-Exploitation
    .summary = Documentez vos découvertes, nettoyez vos traces et créez un rapport complet de votre test d'intrusion.

red-team-post-welcome =
  Vous êtes dans la phase de post-exploitation. Vos missions sont :

  1. Relire toutes vos découvertes des phases précédentes
  2. Documenter la chaîne d'attaque complète dans report.md
  3. Vérifier que vous avez nettoyé les fichiers de test et les sessions

  Votre rapport doit inclure :
  - les résultats de la reconnaissance
  - les vulnérabilités identifiées
  - les étapes d'exploitation
  - les recommandations de remédiation

red-team-post-hint-1 = Relisez vos résultats de scan : cat scan-results.txt
red-team-post-hint-2 = Relisez vos vulnérabilités : cat vulnerabilities.txt
red-team-post-hint-3 = Créez un rapport complet dans report.md

red-team-post-step-welcome = Bienvenue dans la phase de post-exploitation
red-team-post-step-document = Documenter toutes les découvertes
red-team-post-step-cleanup = Nettoyer toutes les traces
red-team-post-step-report = Créer le rapport final
red-team-post-step-end = Post-exploitation terminée

red-team-post-step-welcome-ok = Phase de post-exploitation commencée.
red-team-post-step-document-ok = Vous avez documenté vos découvertes.
red-team-post-step-cleanup-ok = Vous avez nettoyé vos traces.
red-team-post-step-report-ok = Vous avez créé le rapport.
red-team-post-step-end-ok = Post-exploitation terminée !
