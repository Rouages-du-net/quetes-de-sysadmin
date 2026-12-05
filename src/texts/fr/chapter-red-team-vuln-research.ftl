### Histoire « Équipe Rouge », chapitre Recherche de vulnérabilités : un test d'intrusion
### autorisé sur une machine de laboratoire isolée. Tous les CVE sont
### fictifs (CVE-2099-NNNN) ; les noms de paquets, les commandes et les
### chemins ne se traduisent pas.

chapter-red-team-vuln-research = Recherche de vulnérabilités
    .summary = Transformer les services du scan en CVE connues avec searchsploit, et écrire la recherche dans notes.md.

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

red-team-vuln-debrief = 
  Excellent work! You have identified potential vulnerabilities.
  
  Key points:
  - You used searchsploit to find known vulnerabilities
  - You identified CVE-2099-5001 and CVE-2099-5003
  - You documented your findings
  
  Next: Use metasploit to exploit one of these vulnerabilities.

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

red-team-vuln-event-search = Une première recherche dans la base de vulnérabilités.

red-team-vuln-event-analyze = Vous avez cherché plus d'un service. Comparez les résultats avant de choisir.

red-team-vuln-event-document = Vos notes nomment les CVE à vérifier.
