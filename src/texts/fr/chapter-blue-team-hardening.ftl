### Histoire « Équipe Bleue », chapitre Durcissement : la réponse à incident
### sur la machine que l'exercice d'équipe rouge a laissée. Les vérifications
### lisent la vraie configuration de la machine : sshd_config dit vraiment ce
### que rkhunter rapportera.

chapter-blue-team-hardening = Durcissement
    .summary = Installer les mises à jour en attente, fermer l'accès SSH de root, relancer le scan, et écrire le rapport de durcissement.

## Chapitre 4 : Durcissement
blue-team-hardening-welcome-txt =
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - DURCISSEMENT DU SYSTÈME
  =================================================================================

  La menace immédiate est contenue ; il faut maintenant durcir
  redfort.internal contre de futures attaques.

  Étapes de durcissement :
  1. Installer les mises à jour de sécurité en attente
  2. Configurer SSH sainement (pas de connexions root)
  3. Garder le pare-feu actif
  4. Lancer un scan final pour vérifier que la machine est saine

  =================================================================================

blue-team-hardening-report-md =
  # Rapport de durcissement du système

  ## Résumé

  Système : redfort.internal (192.0.2.29)
  Date : {{date}}
  Analyste : {{user}}

  À la suite de l'exercice de réponse à incident, la machine a été durcie
  pour prévenir de futures compromissions. Ce rapport documente les mesures
  de durcissement appliquées.

  ## Mesures de durcissement

  ### Mises à jour de paquets
  Toutes les mises à jour en attente ont été installées :
  - openssl : mis à jour vers 3.0.0-1

  ### Configuration SSH
  - Connexion root désactivée (PermitRootLogin no)

  ### Configuration du pare-feu
  - UFW activé
  - IP bloquées : 192.0.2.36 (le pupitre de l'exercice)

  ### Vérification
  - Scan RKHunter : toutes les vérifications passées (0 avertissement)
  - Le fichier planté est retiré de /tmp

  ## Recommandations

  1. **Application** : corriger la concaténation SQL de la connexion avec
     des requêtes paramétrées (la faille que l'exercice a exploitée)
  2. **Sauvegardes** : l'instantané dans la racine web doit en sortir —
     il a donné à l'exercice son code source et ses identifiants
  3. **Tests** : planifier des exercices autorisés réguliers comme celui-ci,
     et faire relire leurs traces à l'équipe bleue
  4. **Réponse à incident** : documenter et tester les procédures

  ## Conclusion

  La machine a été durcie contre les chemins qu'utilisait l'exercice.
  Cependant, la sécurité est un processus continu qui demande une
  surveillance et des mises à jour permanentes.

  Des audits de sécurité réguliers et des tests d'intrusion sont
  recommandés pour maintenir le niveau de sécurité du système.

## Débriefings
blue-team-hardening-debrief =
  Phase de durcissement terminée
  ==============================

  Bravo ! Vous avez terminé l'exercice de réponse à incident de l'équipe bleue.

  Vous auriez dû :
  1. Installer les mises à jour de sécurité en attente (openssl)
  2. Configurer SSH pour interdire les connexions root (PermitRootLogin no)
  3. Laisser le pare-feu actif (ufw, 192.0.2.36 bloquée)
  4. Lancer un scan rkhunter final pour vérifier que la machine est saine
  5. Documenter toutes vos étapes de durcissement

  Leçons clés :
  - Détection : sachez où chaque service écrit ses journaux
  - Investigation : des outils comme rkhunter confirment ce que les
    journaux suggèrent ; confirmez chaque avertissement par vous-même
  - Confinement : le pare-feu d'abord, puis retirez ce que l'intrus a planté
  - Durcissement : la faille qui a laissé entrer l'exercice est toujours
    dans la connexion de l'application — les requêtes paramétrées sont la
    vraie correction, et une revanche avec l'équipe rouge est la façon de
    la vérifier

  La machine devrait maintenant être à l'abri des chemins qu'utilisait
  l'exercice.

  RAPPEL : la sécurité est un processus continu. Une surveillance, des
  mises à jour et des tests réguliers sont indispensables pour garder un
  environnement sûr.

## Étapes et indices (traductions des textes du moteur)
blue-team-hardening = Durcissement
    .summary = Durcir la machine en mettant à jour les paquets, en configurant des réglages sûrs, et en vérifiant que la machine est protégée contre de futures attaques.

blue-team-hardening-welcome =
  Vous êtes dans la phase de durcissement. Votre objectif est de sécuriser
  redfort.internal contre une répétition de l'exercice.

  Étapes :
  1. Installer les mises à jour : sudo apt update && sudo apt upgrade
  2. Configurer SSH pour interdire les connexions root : /etc/ssh/sshd_config
  3. Relancer rkhunter pour vérifier que la machine est saine
  4. Documenter vos étapes de durcissement dans hardening-report.md

blue-team-hardening-step-welcome = Bienvenue dans la phase de durcissement

blue-team-hardening-step-update = Mettre à jour les paquets du système

blue-team-hardening-step-configure = Configurer des réglages sûrs

blue-team-hardening-step-verify = Vérifier que le système est sûr

blue-team-hardening-step-document = Documenter les étapes de durcissement

blue-team-hardening-step-end = Durcissement terminé

blue-team-hardening-step-welcome-ok = Phase de durcissement commencée.

blue-team-hardening-step-update-ok = Vous avez mis à jour les paquets.

blue-team-hardening-step-configure-ok = Vous avez configuré des réglages sûrs.

blue-team-hardening-step-verify-ok = Vous avez vérifié que le système est sûr.

blue-team-hardening-step-document-ok = Vous avez documenté vos étapes.

blue-team-hardening-step-end-ok = Durcissement terminé !

## Messages d'événements
blue-team-hardening-event-update = Les mises à jour en attente sont installées.

blue-team-hardening-event-configure = sshd n'accepte plus les connexions root.

blue-team-hardening-event-verify = Le scan final est sain.

blue-team-hardening-event-document = Votre rapport de durcissement est écrit.

blue-team-hardening-hint-1 = Mettez à jour les paquets : sudo apt update && sudo apt upgrade

blue-team-hardening-hint-2 = Configurez SSH : sudo nano /etc/ssh/sshd_config

blue-team-hardening-hint-3 = Vérifiez que le pare-feu est toujours actif : sudo ufw status

blue-team-hardening-hint-4 = Lancez le scan final : sudo rkhunter --check
