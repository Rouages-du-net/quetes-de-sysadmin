### Histoire « Équipe Bleue », chapitre Confinement : la réponse à incident sur
### la machine que l'exercice d'équipe rouge a laissée. Le pare-feu est ufw,
### tel qu'installé sur la machine ; le fichier planté est celui que
### l'exercice a laissé.

chapter-blue-team-containment = Confinement
    .summary = Fermer la porte avec le pare-feu, bloquer l'adresse du pupitre de l'exercice, retirer le fichier planté, et écrire les étapes de confinement.

## Chapitre 3 : Confinement
blue-team-containment-welcome-txt =
  =================================================================================
  OPÉRATION ÉQUIPE BLEUE - CONFINEMENT DE LA MENACE
  =================================================================================

  L'investigation l'a confirmé : l'exercice a laissé un fichier planté
  dans /tmp et une configuration SSH qui accepte les connexions root.
  Votre priorité maintenant est de contenir la menace sur redfort.internal.

  Étapes de confinement :
  1. Activer le pare-feu (il est installé, mais inactif)
  2. Couper l'adresse source
  3. Préserver les preuves : copier le fichier planté et noter sa somme de
     contrôle AVANT d'y toucher
  4. Retirer le fichier planté
  5. Vérifier que la machine ne porte plus la menace

  Utilisez ufw pour contenir la menace. L'horloge des preuves tourne : une
  fois le fichier parti, plus rien ne peut dire ce qu'il était.

  =================================================================================

blue-team-containment-steps-md =
  # Étapes de confinement

  ## Actions immédiates
  - Date : {{date}}
  - Analyste : {{user}}
  - Système : redfort.internal (192.0.2.29)

  ## Actions menées

  ### Isolement réseau      [[Documentez les étapes d'isolement réseau (ufw, règle deny)]]
  ### Preuves préservées      [[La copie faite, et la somme notée (sha256sum) AVANT le retrait]]
  ### Retrait de la menace      [[Documentez les étapes de retrait du fichier planté]]
  ## Vérification    [[Documentez la vérification que la machine est contenue]]

## Débriefings
blue-team-containment-debrief =
  Phase de confinement terminée
  =============================

  Vous avez mené la phase de confinement à son terme. Vous auriez dû :

  1. Activer le pare-feu (ufw était installé, mais inactif)
  2. Bloquer l'adresse source (192.0.2.36)
  3. Préserver les preuves : la copie dans votre home et sa somme dans
     containment-steps.md permettent de réexaminer ce que l'exercice a
     planté
  4. Retirer le fichier planté (/tmp/.portal-updates)
  5. Documenter vos actions de confinement

  Ces étapes ont contenu la menace immédiate. La machine n'est pas plus
  difficile à attaquer qu'avant, cependant : la faille dans la connexion
  de l'application y est toujours, et root peut toujours se connecter
  par SSH.

  Suite : durcissez le système pour prévenir de futures compromissions.

blue-team-containment-debrief-evidence-lost =
  Phase de confinement terminée — les preuves sont perdues
  ========================================================

  La menace est contenue : le pare-feu est actif, l'adresse source est
  bloquée, et le fichier planté est retiré.

  Mais l'horloge des preuves a expiré avant vous : le fichier a été
  retiré avant qu'une copie et sa somme de contrôle soient conservées.
  Personne ne peut plus prouver ce qu'il contenait, quand il a été planté,
  ni ce que l'outil de l'exercice a fait d'autre — l'investigation se
  termine sur une supposition, pas sur une preuve.

  L'ordre compte dans la réponse à incident : préserver, puis contenir,
  puis retirer. Redémarrez le chapitre et gardez les preuves d'abord.

blue-team-containment-event-preserve = Les preuves sont à l'abri : la copie est dans votre home et sa somme est dans les notes.

blue-team-containment-event-order = Vous avez retiré le fichier planté alors que la machine était encore grande ouverte : le pare-feu est inactif. Le confinement tient toujours — mais isolez d'abord, puis préservez, puis retirez : cet ordre est ce qui vous garde la main.

blue-team-containment-event-evidence-lost = Le fichier planté a disparu, et rien n'a noté ce qu'il était : ni copie, ni somme de contrôle. La preuve de l'incident vient de partir avec lui.

## Étapes et indices (traductions des textes du moteur)
blue-team-containment = Confinement
    .summary = Contenir la menace en activant le pare-feu, en bloquant l'adresse source, et en retirant le fichier planté.

blue-team-containment-welcome =
  Vous êtes dans la phase de confinement. Votre objectif est d'arrêter
  l'incident et de prévenir d'autres dégâts sur redfort.internal.

  Étapes :
  1. Activer le pare-feu : sudo ufw enable
  2. Bloquer l'adresse source : sudo ufw deny from 192.0.2.36
  3. Préserver les preuves avant de retirer quoi que ce soit :
     cp /tmp/.portal-updates portal-updates-evidence, puis sha256sum
     portal-updates-evidence, et notez la somme dans containment-steps.md
  4. Retirer le fichier planté : sudo rm /tmp/.portal-updates
  5. Documenter vos actions de confinement

blue-team-containment-step-welcome = Bienvenue dans la phase de confinement

blue-team-containment-step-isolate = Isoler le système compromis

blue-team-containment-step-preserve = Préserver les preuves avant de retirer quoi que ce soit

blue-team-containment-step-remove-threats = Retirer l'accès de l'attaquant et le fichier planté

blue-team-containment-step-verify = Vérifier que le système est confiné

blue-team-containment-step-document = Documenter les actions de confinement

blue-team-containment-step-end = Confinement terminé

blue-team-containment-step-welcome-ok = Phase de confinement commencée.

blue-team-containment-step-isolate-ok = Vous avez isolé le système.

blue-team-containment-step-preserve-ok = Vous avez préservé les preuves.

blue-team-containment-step-remove-threats-ok = Vous avez retiré la menace.

blue-team-containment-step-verify-ok = Vous avez vérifié le confinement.

blue-team-containment-step-document-ok = Vous avez documenté vos actions.

blue-team-containment-step-end-ok = Confinement terminé !

## Messages d'événements
blue-team-containment-event-isolate = Le pare-feu est actif. L'adresse du pupitre de l'exercice est coupée.

blue-team-containment-event-remove-threats = Le fichier planté a disparu.

blue-team-containment-event-document = Vos étapes de confinement sont écrites.

blue-team-containment-hint-1 = Activez le pare-feu : sudo ufw enable

blue-team-containment-hint-2 = Bloquez la source : sudo ufw deny from 192.0.2.36

blue-team-containment-hint-3 = Retirez le fichier planté : sudo rm /tmp/.portal-updates

blue-team-containment-hint-4 = Vérifiez ce qui reste : ls -la /tmp/
