### Histoire « Équipe Bleue », chapitre Durcissement : la réponse à incident sur
### une machine attaquée. L'attaquant est fictif ; les journaux, les outils
### et les chemins sont ceux d'un vrai serveur Debian.

chapter-blue-team-hardening = Durcissement
    .summary = Installer les mises à jour en attente, fermer l'accès root de SSH, relancer le scan, et écrire le rapport de durcissement.

## Chapitre 4 : Hardening
blue-team-hardening-welcome-txt = 
  =================================================================================
  ÉQUIPE BLEUE - HARDENING
  =================================================================================
  
  La menace a été contenue. Maintenant, vous devez renforcer le système pour
  prévenir de futures attaques.
  
  Votre objectif :
  - Mettre à jour les paquets
  - Configurer les pare-feux
  - Appliquer les bonnes pratiques de sécurité
  
  Outils disponibles : apt, ufw, fail2ban
  
  =================================================================================

blue-team-hardening-report-md = 
  # Rapport de renforcement
  
  ## Mises à jour effectuées
  - nginx : 1.18.0-6
  - openssh-server : 8.9p1-3
  
  ## Configuration de sécurité
  - Pare-feu activé (ufw)
  - Règles de pare-feu configurées
  - fail2ban activé
  - Connexion root SSH désactivée
  
  ## Recommandations
  - Audits de sécurité réguliers
  - Mises à jour automatiques
  - Surveillance continue

blue-team-hardening-debrief = 
  Congratulations! You have completed the Blue Team story.
  
  Summary:
  - Detected suspicious activity in logs
  - Investigated the system with rkhunter
  - Contained the threat
  - Hardened the system
  
  You have demonstrated the complete incident response process in a safe,
  educational environment.

blue-team-hardening = Durcissement
    .summary = Durcissez le système en mettant à jour les paquets, en configurant des réglages sûrs et en vérifiant que le système est protégé contre les attaques futures.

blue-team-hardening-welcome =
  Vous êtes dans la phase de durcissement. Votre objectif est de sécuriser
  le système contre les attaques futures.

  Étapes :
  1. Mettez à jour tous les paquets : sudo apt update && sudo apt upgrade
  2. Configurez SSH pour désactiver la connexion root
  3. Configurez le pare-feu pour n'autoriser que les ports nécessaires
  4. Activez fail2ban pour protéger SSH
  5. Relancez rkhunter pour vérifier que le système est propre
  6. Documentez vos étapes de durcissement

blue-team-hardening-hint-1 = Mettez à jour les paquets : sudo apt update && sudo apt upgrade

blue-team-hardening-hint-2 = Configurez SSH : sudo nano /etc/ssh/sshd_config

blue-team-hardening-hint-3 = Configurez le pare-feu : sudo ufw allow 22,80,443

blue-team-hardening-hint-4 = Lancez le scan final : sudo rkhunter --check

blue-team-hardening-step-welcome = Bienvenue dans la phase de durcissement

blue-team-hardening-step-update = Mettre à jour les paquets du système

blue-team-hardening-step-configure = Configurer les réglages de sécurité

blue-team-hardening-step-verify = Vérifier que le système est sécurisé

blue-team-hardening-step-document = Documenter les étapes de durcissement

blue-team-hardening-step-end = Durcissement terminé

blue-team-hardening-step-welcome-ok = Phase de durcissement commencée.

blue-team-hardening-step-update-ok = Vous avez mis à jour les paquets.

blue-team-hardening-step-configure-ok = Vous avez configuré les réglages de sécurité.

blue-team-hardening-step-verify-ok = Vous avez vérifié que le système est sécurisé.

blue-team-hardening-step-document-ok = Vous avez documenté vos étapes.

blue-team-hardening-step-end-ok = Durcissement terminé !

blue-team-hardening-event-update = Les mises à jour en attente sont installées.

blue-team-hardening-event-configure = sshd n'accepte plus les connexions root.

blue-team-hardening-event-verify = Le scan final est propre.

blue-team-hardening-event-document = Votre rapport de durcissement est écrit.
