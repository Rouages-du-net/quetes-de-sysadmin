### Histoire « Équipe Bleue », chapitre Éradiquer et récupérer : la phase sur
### laquelle l'exercice se termine. La persistance que le scanner a manquée,
### les services vérifiés en personne, le scan final propre — et l'incident
### se clôt sur l'étape de VÉRIFICATION (dernière phase du NIST SP 800-61),
### pas sur le rapport seul.

chapter-blue-team-recovery = Éradiquer et récupérer
    .summary = Reconstituez la chronologie de l'incident, retirez la persistance que le scanner a manquée, vérifiez que les services répondent d'eux-mêmes, et clôturez sur un scan propre et un rapport structuré.

## Chapitre 5 : Éradiquer et récupérer
blue-team-recovery-welcome-txt =
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - ÉRADICATION ET RÉCUPÉRATION
  =================================================================================

  La menace est contenue et la machine est durcie. Il manque encore une
  chose avant de pouvoir clôturer l'incident : la preuve qu'il ne reste
  rien de l'exercice.

  Étapes d'éradication et de récupération :
  1. Reconstituez la chronologie : le journal de l'application donne le
     quand ; regardez dans /etc/cron.d/ ce qui est resté
  2. Éradiquez : retirez la persistance, pas seulement le symptôme
  3. Récupérez : vérifiez que les services répondent d'eux-mêmes (ss,
     systemd)
  4. Vérifiez : un dernier scan rkhunter, propre, sur la machine débarrassée
     de la persistance
  5. Rédigez le rapport : constats classés, preuves nommées, corrections
     vérifiées

  rkhunter ne lit jamais /etc/cron.d. La chronologie, si.

  =================================================================================

blue-team-recovery = Éradiquer et récupérer
    .summary = Retirez la persistance que le confinement n'a pas vue, vérifiez les services, et clôturez l'incident sur l'étape de vérification.

blue-team-recovery-welcome =
  Vous êtes dans la phase d'éradication et de récupération. La machine est
  contenue et durcie ; votre objectif est de clôturer l'incident pour de bon.

  Étapes :
  1. Reconstituez la chronologie : cat /var/log/redfort-app/access.log, puis
     regardez /etc/cron.d/ (ls -la /etc/cron.d/,
     cat /etc/cron.d/portal-updates) et écrivez ce que vous trouvez dans
     timeline.md
  2. Éradiquez : sudo rm /etc/cron.d/portal-updates
  3. Récupérez : vérifiez que les services sont là (sudo ss -tlnp)
  4. Vérifiez : sudo rkhunter --check
  5. Documentez : recovery-report.md, avec les constats classés et les preuves

blue-team-recovery-hint-1 = Reconstituez la chronologie : cat /var/log/redfort-app/access.log, puis ls -la /etc/cron.d/ et cat /etc/cron.d/portal-updates

blue-team-recovery-hint-2 = Éradiquez la persistance : sudo rm /etc/cron.d/portal-updates

blue-team-recovery-hint-3 = Vérifiez que les services répondent : sudo ss -tlnp

blue-team-recovery-hint-4 = L'incident se clôt sur un scan propre : sudo rkhunter --check

blue-team-recovery-hint-5 = Le rapport a besoin d'une structure : des sections, des constats classés 1., 2., ..., et les preuves nommées (/etc/cron.d/portal-updates)

blue-team-recovery-step-welcome = Bienvenue dans la phase d'éradication et de récupération

blue-team-recovery-step-timeline = Reconstituer la chronologie de l'incident

blue-team-recovery-step-eradicate = Retirer la persistance de l'attaquant

blue-team-recovery-step-recover = Vérifier que les services sont revenus

blue-team-recovery-step-verify = Vérifier que la machine est propre

blue-team-recovery-step-document = Documenter la récupération

blue-team-recovery-step-end = Incident clôturé

blue-team-recovery-step-welcome-ok = Phase d'éradication et de récupération démarrée.

blue-team-recovery-step-timeline-ok = Vous avez reconstitué la chronologie.

blue-team-recovery-step-eradicate-ok = Vous avez retiré la persistance.

blue-team-recovery-step-recover-ok = Vous avez vérifié les services.

blue-team-recovery-step-verify-ok = Vous avez vérifié que la machine est propre.

blue-team-recovery-step-document-ok = Vous avez documenté la récupération.

blue-team-recovery-step-end-ok = L'incident est clôturé !

blue-team-recovery-timeline-md =
  # Chronologie de l'incident

  ## Sources
  - Le journal de l'application : /var/log/redfort-app/access.log
  - Les tâches planifiées de la machine : /etc/cron.d/
  - Les notes de confinement : containment-steps.md

  ## Chronologie reconstituée

  ### La première sonde      [[Quand la première requête de l'exercice est-elle arrivée ? Prenez l'heure dans le journal]]
  ### Le chemin d'entrée      [[La requête qui a ouvert la session : son heure, et ce qu'elle a laissé sur la machine]]
  ### Ce qui est resté      [[Ce qui est encore sur la machine maintenant, et ce qu'il ferait : nommez le fichier et sa planification]]

blue-team-recovery-report-md =
  # Rapport d'éradication et de récupération

  ## Résumé
  Système : redfort.internal (192.0.2.29)
  Date : {{date}}
  Analyste : {{user}}

  ## Constats

  ### [[Classez les constats, le pire d'abord (1., 2., ...). Pour chacun : ce que c'était, la preuve qui le nomme, ce que vous avez fait]]

  ## Remédiation

  ### [[Pour chaque constat : la correction appliquée, et comment vous l'avez vérifiée]]

  ## Vérification

  ### [[Le dernier contrôle qui clôture l'incident : le scan propre, les services en service]]

blue-team-recovery-debrief =
  Éradication et récupération terminées
  =====================================

  L'incident est clôturé. Vous auriez dû :

  1. Reconstituer la chronologie à partir des sources elles-mêmes (les
     horodatages du journal, la tâche cron) et l'écrire dans timeline.md
  2. Éradiquer la persistance : /etc/cron.d/portal-updates, la tâche qui
     aurait replanté la charge utile toutes les 15 minutes
  3. Vérifier que les services répondent d'eux-mêmes (ss : sshd, Apache,
     smbd, le portail)
  4. Faire le dernier scan, propre, sur la machine débarrassée de la
     persistance
  5. Rédiger le rapport : constats classés, preuves nommées, corrections
     vérifiées

  Leçons à retenir :
  - rkhunter n'a jamais signalé la tâche cron : un scanner cherche des
    indicateurs connus, et /etc/cron.d n'en faisait pas partie. La
    chronologie — votre propre lecture de la machine — a trouvé ce que
    l'outil a manqué
  - Le confinement a retiré le symptôme ; l'éradication a retiré le
    mécanisme. Il faut les deux, dans cet ordre
  - La récupération se vérifie, elle ne se suppose pas : les services ont
    répondu à ss en personne
  - La structure du rapport fait partie de la réponse : qui vous le lira
    ensuite a besoin du classement et des preuves, pas seulement de la prose

  Pour aller plus loin : NIST SP 800-61, le guide de gestion des incidents
  de sécurité informatique (l'éradication et la récupération en sont les
  dernières phases) :
  https://csrc.nist.gov/pubs/sp/800/61/r2/final

## Messages d'événements
blue-team-recovery-event-timeline = La chronologie est entre vos mains : le journal donne le quand, et /etc/cron.d/portal-updates donne ce qui est resté — une tâche qui replante la charge utile toutes les 15 minutes si le confinement la retire. rkhunter ne lit jamais /etc/cron.d.

blue-team-recovery-event-eradicate = La persistance est partie. Le confinement a retiré le symptôme ; l'éradication a retiré le mécanisme.

blue-team-recovery-event-recover = Les services répondent d'eux-mêmes : ss liste sshd, Apache, smbd et le portail en écoute, et systemd les a tous actifs. La récupération se vérifie, elle ne se suppose pas.

blue-team-recovery-event-verify = Le dernier scan est propre, sur la machine débarrassée de la persistance. L'incident peut se clôturer.

blue-team-recovery-event-document = Votre rapport a la forme qu'attend une passation : des sections, des constats classés, les preuves nommées.
