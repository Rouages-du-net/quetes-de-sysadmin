### Histoire « Équipe Bleue », chapitre Détection : la réponse à incident sur
### une machine attaquée. L'attaquant est fictif ; les journaux, les outils
### et les chemins sont ceux d'un vrai serveur Debian.

chapter-blue-team-detection = Détection
    .summary = Lire les journaux d'une nuit suspecte : trouver l'adresse de l'attaquant, le compte par lequel il est entré, et ouvrir le journal d'incident.

## Chapitre 1 : Détection
blue-team-detection-welcome-txt = 
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - DÉTECTION D'INCIDENTS
  =================================================================================
  
  Mission : Surveiller le système pour détecter des activités suspectes et identifier
  les menaces potentielles.
  
  Votre objectif :
  - Examiner les journaux système pour détecter des activités suspectes
  - Identifier les sources des attaques potentielles
  - Documenter vos découvertes
  
  Outils disponibles : cat, less, grep, journalctl
  
  Commencez par examiner les journaux : cat /var/log/auth.log
  
  =================================================================================

blue-team-auth-log = 
  Jan 15 10:00:00 blueshield sshd[1234]: Failed password for root from 198.51.100.5 port 12345 ssh2
  Jan 15 10:01:00 blueshield sshd[1234]: Failed password for admin from 198.51.100.5 port 12346 ssh2
  Jan 15 10:02:00 blueshield sshd[1234]: Failed password for user from 198.51.100.5 port 12347 ssh2
  Jan 15 10:05:00 blueshield sshd[1235]: Accepted password for hacker from 198.51.100.5 port 12348 ssh2
  Jan 15 10:05:01 blueshield su[1236]: Session opened for user hacker by (uid=0)

blue-team-syslog = 
  Jan 15 10:06:00 blueshield systemd[1]: Started suspicious service
  Jan 15 10:06:01 blueshield cron[1237]: (hacker) CMD (/tmp/.malicious_script.sh)

blue-team-incident-log-md = 
  # Journal des incidents
  
  ## Activités suspectes détectées
  - Tentatives de connexion SSH répétées depuis 198.51.100.5
  - Connexion réussie pour l'utilisateur 'hacker' depuis 198.51.100.5
  - Exécution de script suspect : /tmp/.malicious_script.sh
  - Service suspect démarré
  
  ## Actions recommandées
  - Bloquer l'adresse IP 198.51.100.5
  - Investiger le compte 'hacker'
  - Analyser le script /tmp/.malicious_script.sh

## Débriefings
blue-team-detection-debrief = 
  Bien joué ! Vous avez détecté une activité suspecte.
  
  Constats clés :
  - Plusieurs tentatives de connexion SSH échouées depuis 198.51.100.5
  - Connexion réussie du compte « hacker » depuis 198.51.100.5
  - Tâche cron suspecte détectée
  - Service suspect démarré
  
  Suite : utilisez rkhunter pour analyser le système.

## Étapes et indices (traductions des textes du moteur)
blue-team-detection = Détection
    .summary = Relire les journaux système pour détecter une activité suspecte. Identifier les incidents de sécurité potentiels à partir des entrées de journal.

blue-team-detection-welcome =
  Vous êtes l'analyste sécurité. Votre première mission est de surveiller
  le système pour détecter une activité suspecte.

  Relisez les journaux de /var/log/ pour identifier :
  - les tentatives de connexion échouées
  - les accès non autorisés qui ont réussi
  - les processus suspects
  - l'activité réseau inhabituelle

  Documentez toutes vos découvertes suspectes dans incident-log.md

blue-team-detection-hint-1 = Consultez les journaux d'authentification : cat /var/log/auth.log

blue-team-detection-hint-2 = Consultez les journaux système : cat /var/log/syslog

blue-team-detection-hint-3 = Cherchez des motifs précis : grep "Failed password" /var/log/auth.log

blue-team-detection-step-welcome = Bienvenue dans la phase de détection

blue-team-detection-step-check-logs = Consulter les journaux système pour une activité suspecte

blue-team-detection-step-identify-threats = Identifier les menaces potentielles dans les journaux

blue-team-detection-step-document = Documenter vos découvertes dans incident-log.md

blue-team-detection-step-end = Détection terminée

blue-team-detection-step-welcome-ok = Phase de détection commencée.

blue-team-detection-step-check-logs-ok = Vous avez consulté les journaux système.

blue-team-detection-step-identify-threats-ok = Vous avez identifié des menaces.

blue-team-detection-step-document-ok = Vous avez documenté vos découvertes.

blue-team-detection-step-end-ok = Détection terminée !

## Messages d'événements
blue-team-detection-event-check-logs = Vous avez lu les journaux du système. Les mots de passe échoués racontent une histoire.

blue-team-detection-event-identify-threats = L'adresse de l'attaquant est dans votre journal d'incident.

blue-team-detection-event-document = Le compte de l'intrus est noté aussi.
