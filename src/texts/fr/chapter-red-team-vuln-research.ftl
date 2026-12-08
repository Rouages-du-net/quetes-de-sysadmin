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
  - Apache 2.4.65 (port 80)
  - Custom Web App 1.0 (port 8080)
  - Samba 4.15.0 (port 445)
  
  Utilisez searchsploit pour rechercher des vulnérabilités :
  searchsploit apache 2.4.65
  searchsploit openssh 8.9
  searchsploit samba 4.15.0
  
  Documentez vos résultats dans notes.md
  
  =================================================================================

red-team-vulnerabilities-txt = 
  Vulnerability Research Results
  =============================
  
  Search results for 'apache 2.4.65':
  - CVE-2099-5001: Apache HTTP Server Remote Code Execution
    Service: apache
    Version: 2.4.65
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
  Excellent travail ! Vous avez identifié des vulnérabilités potentielles.
  
  Points clés :
  - Vous avez utilisé searchsploit pour trouver des vulnérabilités connues
  - Vous avez identifié CVE-2099-5001 et CVE-2099-5003
  - Vous avez documenté vos découvertes
  
  Suite : utilisez metasploit pour exploiter l'une de ces vulnérabilités.

  Pour aller plus loin : Exploit-DB, l'archive que le vrai searchsploit
  interroge (la base de cette histoire est fictive, le flux est le même) :
  https://www.exploit-db.com/

red-team-vuln-research = Recherche de vulnérabilités
    .summary = Utilisez searchsploit pour trouver des vulnérabilités connues pour les services découverts. Recherchez les CVE et identifiez les vecteurs d'attaque potentiels.

red-team-vuln-welcome =
  Vous êtes dans la phase de recherche de vulnérabilités. Utilisez searchsploit
  pour trouver des vulnérabilités connues pour les services découverts pendant
  la reconnaissance.

  Essayez de chercher :
  - searchsploit apache 2.4.65
  - searchsploit openssh 8.9
  - searchsploit samba 4.15.0

  Concentrez-vous sur les exploits distants exécutables depuis votre position.

red-team-vuln-hint-1 = Utilisez searchsploit pour trouver des vulnérabilités : searchsploit apache

red-team-vuln-hint-2 = Cherchez des versions précises : searchsploit apache 2.4.65

red-team-vuln-hint-3 = Examinez un résultat : searchsploit -x 50001

red-team-vuln-step-welcome = Bienvenue dans la recherche de vulnérabilités

red-team-vuln-step-fingerprint = Prendre les empreintes des services en personne

red-team-vuln-step-fingerprint-ok = Les services ont répondu d'eux-mêmes.

red-team-vuln-step-search = Chercher des vulnérabilités avec searchsploit

red-team-vuln-step-examine = Examiner les détails d'une découverte

red-team-vuln-step-examine-ok = Vous avez lu les détails de la découverte.

red-team-vuln-step-document = Documenter vos découvertes dans notes.md

red-team-vuln-step-end = Recherche de vulnérabilités terminée

red-team-vuln-step-welcome-ok = Phase de recherche de vulnérabilités commencée.

red-team-vuln-step-search-ok = Vous avez cherché des vulnérabilités.

red-team-vuln-step-document-ok = Vous avez documenté vos découvertes.

red-team-vuln-step-end-ok = Recherche de vulnérabilités terminée !

red-team-vuln-event-fingerprint = La bannière répond en personne : la version que le scan annonçait est bien celle qui sert.

red-team-vuln-event-search = Une première recherche dans la base de vulnérabilités.

red-team-vuln-event-examine = Les détails de la découverte sont lus : vous savez ce qu'elle vise avant de vous y fier.

red-team-vuln-event-document = Vos notes nomment un CVE que la recherche a vraiment renvoyé.

## La base de CVE fictifs (affichée par searchsploit ; les textes anglais
## stockés servent aux termes de recherche et de repli).

red-team-cve-5001-title = Apache HTTP Server : exécution de code à distance
red-team-cve-5001-description = Une vulnérabilité d'Apache HTTP Server permet à un attaquant distant d'exécuter du code arbitraire via des requêtes HTTP forgées
red-team-cve-5002-title = OpenSSH : énumération d'utilisateurs
red-team-cve-5002-description = OpenSSH permet à un attaquant distant d'énumérer les noms d'utilisateurs valides via des attaques temporelles
red-team-cve-5003-title = Application web : injection SQL
red-team-cve-5003-description = L'application web sur mesure est vulnérable à une injection SQL via le paramètre de connexion
red-team-cve-5004-title = Samba : exécution de code à distance
red-team-cve-5004-description = Une vulnérabilité de Samba permet l'exécution de code à distance via des paquets spécialement forgés
