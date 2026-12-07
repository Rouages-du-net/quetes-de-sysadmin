### Histoire « Équipe Bleue », chapitre Détection : la réponse à incident sur
### la machine que l'exercice d'équipe rouge a laissée. Un incident, deux
### histoires : les traces sont celles que les commandes de l'exercice ont
### vraiment écrites ; les outils et les chemins sont ceux d'un vrai serveur Debian.

chapter-blue-team-detection = Détection
    .summary = Lire le journal de l'application du portail sur redfort.internal : trouver l'adresse source, l'outil qui est entré, et ouvrir le journal d'incident.

## Chapitre 1 : Détection
blue-team-detection-welcome-txt =
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - DÉTECTION D'INCIDENTS
  =================================================================================

  Mission : un exercice d'équipe rouge autorisé a visé redfort.internal
  (192.0.2.29) ce matin. Vous êtes l'analyste SOC de blueshield ; la console
  de la machine vous a été remise telle que l'exercice l'a laissée.

  Votre objectif : relire le journal d'accès de l'application du portail
  pour identifier et documenter ce que l'exercice a fait.

  Outils disponibles : cat, grep, less, ls

  Commencez par lire le modèle de journal d'incident : cat incident-log.md

  =================================================================================

blue-team-incident-log-md =
  # Journal des incidents

  ## Détection initiale
  - Date : {{date}}
  - Analyste : {{user}}
  - Système : redfort.internal (192.0.2.29)

  ## Activités suspectes détectées

  ### Journal applicatif (/var/log/redfort-app/access.log)      [[Documentez ici les requêtes suspectes]]
  ### Indicateurs de compromission (IOC)
  - Adresses IP sources :
  - Agents utilisateurs :
  - Fichiers à vérifier :
  - Services concernés :

  ## Actions menées    [[Documentez les actions prises en réponse]]

## Débriefings
blue-team-detection-debrief =
  Phase de détection terminée
  ===========================

  Vous avez mené la phase de détection à son terme. Vous auriez dû :

  1. Relire /var/log/redfort-app/access.log (et constater que les
     classiques auth.log et syslog ne disent rien de cet incident)
  2. Identifier les traces de l'exercice :
     - la reconnaissance dans la racine web (/ et /backup/)
     - la sonde qui a fait échouer la connexion (HTTP 500, la requête
       dans l'erreur)
     - la requête qui est entrée (HTTP 200 sur /login)
  3. Documenter vos découvertes dans incident-log.md

  Indicateurs de compromission (IOC) que vous avez pu relever :
  - Adresse IP source : 192.0.2.36 (le pupitre de l'exercice)
  - Outil : Metasploit/SMBRelay3 (l'agent utilisateur de la dernière requête)
  - Le fichier planté à vérifier : /tmp/.portal-updates
  - L'application journalise dans son propre fichier, pas dans auth.log :
    sachez où chaque service écrit avant de chercher

  Suite : utilisez rkhunter pour analyser la machine elle-même.

  Pour aller plus loin : NIST SP 800-61, le guide de gestion des incidents
  de sécurité informatique (la détection en est la première phase) :
  https://csrc.nist.gov/pubs/sp/800/61/r2/final

## Étapes et indices (traductions des textes du moteur)
blue-team-detection = Détection
    .summary = Relire le journal d'accès de l'application pour détecter les traces de l'exercice. Identifier la source et l'outil à partir des entrées de journal.

blue-team-detection-welcome =
  Vous êtes l'analyste SOC. La machine devant vous est redfort.internal,
  telle que l'exercice d'équipe rouge l'a laissée.

  Relisez les journaux de /var/log/ pour identifier :
  - le service qui a été sondé, et depuis quelle adresse
  - la requête qui a fait échouer l'application (et fuiter)
  - la requête qui est entrée
  - l'outil d'où est partie la dernière requête

  Documentez toutes vos découvertes suspectes dans incident-log.md

blue-team-detection-hint-1 = Consultez le journal de l'application : cat /var/log/redfort-app/access.log

blue-team-detection-hint-2 = Suivez une adresse : grep 192.0.2.36 /var/log/redfort-app/access.log

blue-team-detection-hint-3 = Cherchez l'outil : grep -i metasploit /var/log/redfort-app/access.log

blue-team-detection-step-welcome = Bienvenue dans la phase de détection

blue-team-detection-step-check-logs = Consulter les journaux système pour une activité suspecte

blue-team-detection-step-survey = Faire le tour de la machine que vous défendez

blue-team-detection-step-identify-threats = Identifier les menaces potentielles dans les journaux

blue-team-detection-step-document = Documenter vos découvertes dans incident-log.md

blue-team-detection-step-end = Détection terminée

blue-team-detection-step-welcome-ok = Phase de détection commencée.

blue-team-detection-step-check-logs-ok = Vous avez consulté les journaux système.

blue-team-detection-step-survey-ok = Vous avez fait le tour de ce que la machine expose.

blue-team-detection-step-identify-threats-ok = Vous avez identifié des menaces.

blue-team-detection-step-document-ok = Vous avez documenté vos découvertes.

blue-team-detection-step-end-ok = Détection terminée !

## Messages d'événements
blue-team-detection-event-check-logs = Vous avez lu les journaux. Le journal d'accès de l'application raconte l'histoire ; auth.log n'en dit rien.

blue-team-detection-event-survey = Vous connaissez la machine que vous défendez : ss liste, depuis la machine elle-même, ce qui est en écoute — sshd, smbd, le portail, et ce qu'Apache a ouvert.

blue-team-detection-event-identify-threats = L'adresse du pupitre de l'exercice est dans votre journal d'incident.

blue-team-detection-event-document = L'outil qui est entré est noté aussi.
