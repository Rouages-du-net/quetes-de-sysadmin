### Histoire « Équipe Bleue », chapitre Endiguement : la réponse à incident sur
### une machine attaquée. L'attaquant est fictif ; les journaux, les outils
### et les chemins sont ceux d'un vrai serveur Debian.

chapter-blue-team-containment = Endiguement
    .summary = Fermer la porte avec le pare-feu, supprimer le compte et les fichiers de l'intrus, et écrire les étapes d'endiguement.

## Chapitre 3 : Containment
blue-team-containment-welcome-txt = 
  =================================================================================
  ÉQUIPE BLEUE - CONTAINMENT
  =================================================================================
  
  Vous avez identifié une compromission. Maintenant, vous devez contenir la
  menace.
  
  Votre objectif :
  - Isoler le système compromis
  - Supprimer les menaces identifiées
  - Vérifier la sécurité du système
  
  Outils disponibles : ufw, fail2ban, userdel, rm
  
  =================================================================================

blue-team-containment-steps-md = 
  # Étapes de containment
  
  ## Actions effectuées
  - Bloqué l'adresse IP 198.51.100.5 avec ufw
  - Supprimé le compte utilisateur 'hacker'
  - Supprimé les fichiers malveillants
  - Fermé le port 31337
  
  ## Vérifications
  - Vérifier que l'adresse IP est bloquée
  - Vérifier que le compte 'hacker' n'existe plus
  - Vérifier que les fichiers malveillants sont supprimés
  - Vérifier que le port 31337 est fermé

blue-team-containment-debrief = 
  Bien joué ! Vous avez endigué la menace.
  
  Actions clés :
  - Adresse IP malveillante bloquée
  - Compte utilisateur malveillant supprimé
  - Fichiers malveillants supprimés
  - Port porte dérobée fermé
  
  Suite : durcissez le système contre de futures attaques.

blue-team-containment = Confinement
    .summary = Confiner la menace en isolant le système compromis, en supprimant l'accès de l'attaquant et en arrêtant les processus malveillants.

blue-team-containment-welcome =
  Vous êtes dans la phase de confinement. Votre objectif est d'arrêter
  l'attaque et d'éviter d'autres dommages au système.

  Étapes :
  1. Activez le pare-feu : sudo ufw enable
  2. Bloquez l'IP de l'attaquant : sudo ufw deny from 198.51.100.5
  3. Activez fail2ban : sudo systemctl enable --now fail2ban
  4. Supprimez le compte hacker : sudo userdel hacker
  5. Supprimez les fichiers suspects de /tmp/
  6. Documentez vos actions de confinement

blue-team-containment-hint-1 = Activez le pare-feu : sudo ufw enable

blue-team-containment-hint-2 = Bloquez l'IP de l'attaquant : sudo ufw deny from 198.51.100.5

blue-team-containment-hint-3 = Activez fail2ban : sudo systemctl enable --now fail2ban

blue-team-containment-hint-4 = Supprimez le compte hacker : sudo userdel hacker

blue-team-containment-step-welcome = Bienvenue dans la phase de confinement

blue-team-containment-step-isolate = Isoler le système compromis

blue-team-containment-step-remove-threats = Supprimer l'accès de l'attaquant et les fichiers malveillants

blue-team-containment-step-verify = Vérifier que le système est confiné

blue-team-containment-step-document = Documenter les actions de confinement

blue-team-containment-step-end = Confinement terminé

blue-team-containment-step-welcome-ok = Phase de confinement commencée.

blue-team-containment-step-isolate-ok = Vous avez isolé le système.

blue-team-containment-step-remove-threats-ok = Vous avez supprimé les menaces.

blue-team-containment-step-verify-ok = Vous avez vérifié le confinement.

blue-team-containment-step-document-ok = Vous avez documenté vos actions.

blue-team-containment-step-end-ok = Confinement terminé !

blue-team-containment-event-isolate = Le pare-feu est actif. L'adresse de l'attaquant est coupée.

blue-team-containment-event-remove-threats = Le compte et les fichiers de l'intrus ont disparu.

blue-team-containment-event-document = Vos étapes de confinement sont écrites.
