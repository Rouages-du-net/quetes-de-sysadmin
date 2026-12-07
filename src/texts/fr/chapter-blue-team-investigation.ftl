### Histoire « Équipe Bleue », chapitre Investigation : la réponse à incident
### sur la machine que l'exercice d'équipe rouge a laissée. rkhunter lit
### l'état réel de la machine : les avertissements qu'il montre sont ceux que
### la configuration et les fichiers portent.

chapter-blue-team-investigation = Investigation
    .summary = Lancer rkhunter sur redfort.internal telle que l'exercice l'a laissée, confirmer ses avertissements par vous-même, et écrire les notes d'investigation.

## Chapitre 2 : Investigation
blue-team-investigation-welcome-txt =
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - INVESTIGATION D'INCIDENT
  =================================================================================

  Votre analyse des journaux pointe vers l'application du portail et vers
  le pupitre de l'exercice. Il faut maintenant vérifier la machine elle-même.

  Utilisez rkhunter pour vérifier :
  - une configuration SSH faible (connexions root)
  - les fichiers cachés ou suspects
  - tout ce qu'il sait chercher d'autre

  Lancez rkhunter en root pour un scan complet.

  =================================================================================

blue-team-scan-results-md =
  # Résultats du scan RKHunter

  ## Résumé du scan
  - Date : {{date}}
  - Analyste : {{user}}
  - Système : redfort.internal (192.0.2.29)

  ## Découvertes

  ### Avertissements      [[Listez tous les avertissements du scan rkhunter]]
  ### Éléments suspects      [[Listez toutes les découvertes suspectes du scan rkhunter]]
  ### Éléments sains      [[Listez toutes les découvertes saines du scan rkhunter]]
  ## Analyse      [[Analysez les découvertes et leur signification]]
  ## Recommandations    [[Donnez des recommandations à partir des découvertes]]

## Débriefings
blue-team-investigation-debrief =
  Phase d'investigation terminée
  ==============================

  Vous avez mené la phase d'investigation à son terme. Vous auriez dû :

  1. Lancer rkhunter en root
  2. Relire les résultats du scan, qui ont identifié :
     - la connexion root autorisée dans la configuration SSH
       (PermitRootLogin yes)
     - le fichier suspect : /tmp/.portal-updates (détenu par www-data)
  3. Confirmer chaque avertissement par vous-même :
     - ls -la /tmp/ montre le fichier planté
     - grep PermitRootLogin /etc/ssh/sshd_config montre la configuration
       faible
  4. Documenter vos découvertes

  Le tableau recoupe le journal : l'application tourne sous www-data, la
  session que l'exercice a trompée lui a permis de planter sa preuve dans
  /tmp, et la machine accepte les connexions root par SSH — le prochain
  point d'appui si le mot de passe fuite.

  Suite : passez au confinement de la menace — dans le bon ordre : préservez
  d'abord les preuves, puis retirez.

## Étapes et indices (traductions des textes du moteur)
blue-team-investigation = Investigation
    .summary = Utiliser rkhunter pour investiguer la machine à la recherche d'indicateurs de compromission, puis confirmer chaque avertissement sur le système de fichiers.

blue-team-investigation-welcome =
  Vous êtes dans la phase d'investigation. Utilisez rkhunter pour scanner
  la machine à la recherche d'indicateurs de compromission.

  Étapes :
  1. Lancer rkhunter en root : sudo rkhunter --check
  2. Relire les résultats du scan
  3. Confirmer chaque avertissement par vous-même (le fichier dans /tmp,
     la configuration SSH)
  4. Documenter votre investigation dans scan-results.md

blue-team-investigation-step-welcome = Bienvenue dans la phase d'investigation

blue-team-investigation-step-run-scan = Lancer le scan rkhunter

blue-team-investigation-step-analyze-results = Analyser les résultats du scan

blue-team-investigation-step-persistence = Regarder où la persistance se cache

blue-team-investigation-step-document = Documenter les découvertes de l'investigation

blue-team-investigation-step-end = Investigation terminée

blue-team-investigation-step-welcome-ok = Phase d'investigation commencée.

blue-team-investigation-step-run-scan-ok = Vous avez lancé le scan rkhunter.

blue-team-investigation-step-analyze-results-ok = Vous avez analysé les résultats.

blue-team-investigation-step-persistence-ok = Vous avez regardé où la persistance se cache.

blue-team-investigation-step-document-ok = Vous avez documenté vos découvertes.

blue-team-investigation-step-end-ok = Investigation terminée !

## Messages d'événements
blue-team-investigation-event-run-scan = rkhunter a tourné : la configuration et les fichiers de la machine décident de ce qu'il rapporte.

blue-team-investigation-event-analyze-results = Deux avertissements, deux endroits à vérifier : /tmp et /etc/ssh/sshd_config.

blue-team-investigation-event-persistence = /etc/cron.d/ abrite une tâche planifiée par l'outil de l'exercice. rkhunter ne lit jamais ce répertoire — un scanner cherche des indicateurs connus, pas chaque fichier déposé. Retenez ce dossier pour la phase d'éradication.

blue-team-investigation-event-document = Les découvertes du scan sont écrites.

blue-team-investigation-hint-1 = Lancez le scan rkhunter : sudo rkhunter --check

blue-team-investigation-hint-2 = Confirmez le fichier planté : ls -la /tmp/

blue-team-investigation-hint-3 = Confirmez l'avertissement de configuration : grep PermitRootLogin /etc/ssh/sshd_config
