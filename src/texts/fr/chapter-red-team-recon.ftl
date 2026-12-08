### Histoire « Équipe Rouge », chapitre Reconnaissance : un test d'intrusion
### autorisé sur une machine de laboratoire isolée. Tous les CVE sont
### fictifs (CVE-2099-NNNN) ; les noms de paquets, les commandes et les
### chemins ne se traduisent pas.

chapter-red-team-recon = Reconnaissance
    .summary = Lire la lettre de mission, sonder la cible avec nmap, et garder une trace écrite du scan.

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
  
  Votre objectif : Effectuer une reconnaissance sur le système cible pour
  identifier les ports ouverts, les services en cours d'exécution et leurs
  versions. La cible est une vraie machine de ce réseau : chaque service
  répond de lui-même.
  
  Outils disponibles : nmap, ss, curl, smbclient
  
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
  - Restez DISCRET : cette machine est surveillée. Les scans bruyants
    (tous les ports, tempo agressif) remplissent ses journaux, et ses
    défenseurs répondent : le pare-feu s'active et votre adresse est coupée.
  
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

red-team-scan-results-txt = 
  Nmap scan report for redfort.internal
  Host is up (0.50s latency).
  Not shown: 996 closed ports
  PORT     STATE SERVICE     VERSION
  22/tcp   open  ssh         OpenSSH 8.9
  80/tcp   open  http        Apache httpd 2.4.65
  445/tcp  open  netbios-ssn Samba smbd 4.15.0
  8080/tcp open  http-proxy  Custom Web App 1.0
  
  Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .
  Nmap done: 1 IP address (1 host up) scanned in 0.50 seconds

## Débriefings
red-team-recon-debrief = 
  Bien joué ! La phase de reconnaissance est terminée.
  
  Points clés :
  - Vous avez identifié tous les ports ouverts du système cible
  - Vous avez découvert les services en cours d'exécution et leurs versions
  - Vous avez sondé les services vous-même (curl, smbclient)
  - Vous êtes resté dans la portée autorisée
  
  Un bon scan doit avoir trouvé :
  - Port 22 : OpenSSH 8.9
  - Port 80 : Apache 2.4.65
  - Port 445 : Samba smbd 4.15.0
  - Port 8080 : Custom Web App 1.0
  
  Et côté énumération :
  - Le site Apache liste un dossier sauvegarde/ à la racine web
  - Le serveur Samba propose un partage [maintenance] accessible en invité
  - L'application web sur 8080 expose ses erreurs de base de données
  
  Suite : utilisez searchsploit pour chercher des vulnérabilités de ces services.

  Pour aller plus loin : le guide de référence de nmap (ce que -sV, -p et
  -oN font vraiment) :
  https://nmap.org/book/man.html

## Étapes et indices (traductions des textes du moteur)
red-team-recon = Reconnaissance
    .summary = Scanner le système cible pour identifier les ports ouverts et les services en cours d'exécution. Utilisez nmap pour réaliser un scan complet.

red-team-recon-welcome =
  Vous êtes le pentesteur. Votre première mission est de réaliser une
  reconnaissance du système cible. redfort.internal est une vraie machine
  de ce réseau : ses pages web répondent à curl, ses partages de fichiers
  à smbclient.

  Utilisez nmap pour scanner redfort.internal et identifier :
  - les ports ouverts
  - les services en cours d'exécution
  - les versions des services

  Puis énumérez ce que vous avez trouvé : récupérez les pages web avec
  curl, listez les partages Samba avec smbclient, et notez ce qui est exposé.

  Enregistrez les résultats de votre scan dans un fichier pour les analyser plus tard.

red-team-recon-hint-1 = Utilisez nmap pour scanner la cible : nmap redfort.internal

red-team-recon-hint-2 = Utilisez nmap avec détection de version : nmap -sV redfort.internal

red-team-recon-hint-3 = Enregistrez les résultats dans un fichier : nmap -sV -oN scan-results.txt redfort.internal

red-team-recon-step-letter = Lire le document de portée

red-team-recon-step-scan = Réaliser un scan nmap sur la cible

red-team-recon-step-trace = Enregistrer les résultats du scan dans un fichier

red-team-recon-step-enumerate = Énumérer les services trouvés

red-team-recon-step-end = Documenter vos découvertes dans notes.md

red-team-recon-step-letter-ok = Vous avez lu le document de portée.

red-team-recon-step-scan-ok = Vous avez réalisé un scan sur la cible.

red-team-recon-step-trace-ok = Vous avez enregistré les résultats du scan.

red-team-recon-step-enumerate-ok = Vous avez touché les services vous-même : la page web et les partages ont répondu.

red-team-recon-step-end-ok = Reconnaissance terminée !

## Messages d'événements
red-team-recon-event-letter = Vous avez lu la lettre d'engagement. Restez dans la portée qu'elle accorde.

red-team-recon-event-scan = Un scan a sondé la cible. Gardez-en une trace avec -oN.

red-team-recon-event-trace = Votre trace du scan est en place.

red-team-recon-event-enumerate = Les services vous ont répondu en personne : la page web et les partages font maintenant partie de l'histoire.

red-team-recon-event-noise = Les journaux de la cible grossissent : un scan de tous les ports et un tempo agressif font du bruit. Un vrai défenseur les lit aussi — restez étroit (-sV, ports par défaut).

red-team-recon-event-banned = Votre adresse vient d'être coupée : le pare-feu de la cible s'est activé et vos paquets n'aboutissent plus. L'exercice est terminé pour ce run — redémarrez le chapitre et scannez plus discrètement.
