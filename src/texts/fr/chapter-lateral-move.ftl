### Story "The Ghost Net", chapter "The Lateral Move": the consultant's own
### notes, synced to the room by their author; the crew's staging node; the
### decryption keys, published where the victims can read them.
### Addresses, file names, log lines and command outputs are not translated.

chapter-lateral-move = Le mouvement latéral
    .summary = La salle gardait plus que les copies de ton entreprise : le consultant y a synchronisé son propre dossier de travail, notes comprises. Suis ses notes jusqu'au nœud de staging de l'équipage, lis les clés de déchiffrement de chaque victime, et publie-les là où les victimes peuvent les lire.

## Files

lateral-move-message-ghost-net =
    From: ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 03:58

    Le même portefeuille des deux côtés — beau travail. Accroche-toi
    maintenant.

    La salle garde plus que les copies de ton entreprise. Le consultant
    qui a installé la tâche nocturne utilisait la même salle pour son
    propre dossier de travail, et ses notes ont voyagé avec tout le
    reste. Les gens sauvegardent leurs propres traces vers l'endroit le
    plus sûr qu'ils connaissent — et cet endroit le plus sûr, c'est une
    machine que quelqu'un d'autre peut lire.

    Retourne dans la salle. Cherche sous la copie synchronisée de
    prod-srv-04, ce qui n'aurait jamais dû s'y trouver. Ses notes
    ouvrent une porte : le nœud de staging de l'équipage, la machine où
    ils préparent leurs charges utiles et gardent ce dont leurs
    victimes ont le plus besoin.

    Avant de franchir la porte, lis le papier. Jusqu'à ce soir tu ne
    lisais que ce qui appartient à ton camp ; le nœud de staging est la
    machine de quelqu'un d'autre. Alors il y a maintenant un mandat :
    les trois victimes — Veloce-IT, la clinique, la coopérative de
    transport — ont signé un mandat d'incident conjoint, un avocat l'a
    contresigné, et l'unité cybercriminalité en détient une copie
    cachetée. Son périmètre est une machine : le nœud de staging de
    l'équipage, 198.51.100.77, et rien derrière. Chaque commande que tu
    y exécutes est journalisée au dossier — c'est le prix du papier, et
    ton bouclier.

    Ce que tu feras derrière cette porte, c'est la raison pour laquelle
    je t'ai choisi. Lis les clés. Puis mets-les là d'où les pages
    d'état de l'équipage servent : les victimes se rétablissent sans
    rien payer, et le modèle de l'abonnement perd son autre bout. Ne
    touche à rien d'autre, et ne laisse aucun nom.

    — g_n

lateral-move-night-log =
    # Journal de nuit — 4 novembre

    - 00h23 session root venue de l'extérieur (auth.log)
    - .sysupdate sous /var/lib (?) — COPIÉ, empreintes prises
    - « services de stockage externe - région UE » — la salle, les factures, PHOBOS_GROUP
    - Les notes du consultant (?) — le nœud de staging (?)
    -

lateral-move-stage-readme =
    nœud de staging — notes internes

    /srv/staging/keys/     une clé par victime, nommées d'après elles
    /srv/staging/publish/  ce que les pages d'état des victimes servent

    Règle de publication : la clé d'une victime va dans publish/ quand
    sa fenêtre se ferme impayée, pour le communiqué « de bonne
    volonté ». Jamais avant — les clés sont le seul levier que le
    groupe détient.

## Events

## The ops watch: the meter of the design brief rides the staging
## session's output ([OPS WATCH: n%]); the thresholds live in the engine.


lateral-move-event-notes =
    Le dossier du consultant, dans la copie synchronisée de
    prod-srv-04 : l'adresse du nœud de staging et son mot de passe, sous
    un titre qui dit « do not sync ». Synchronisé quand même — la tâche
    qu'il a installée a poussé son propre dossier vers la salle qu'il
    avait choisie. La machine de l'équipage est à 198.51.100.77, et les
    notes disent même où vivent les clés.

lateral-move-event-connected =
    Tu es sur le nœud de staging. La machine de l'équipage : les
    charges utiles qu'ils préparent, les fenêtres qu'ils comptent, et
    les clés. Tu es entré avec un secret qui a fui depuis une salle de
    sauvegarde — souviens-toi comment : pas un zero-day, pas un brute
    force. Un commentaire dans un script, synchronisé chaque nuit.

lateral-move-event-keys =
    Les clés : une par victime, nommées d'après elles, prêtes à être
    distribuées au calendrier. La tienne y est aussi —
    veloce-it-2026 — à côté d'une clinique et d'une coopérative de
    transport. Ce dossier est tout le levier de l'abonnement : sans ces
    fichiers, les données chiffrées des victimes sont perdues pour de
    bon. Avec, personne n'a besoin de rien payer.

lateral-move-event-published =
    Publié : les clés sont dans le dossier que servent les pages d'état
    des victimes. Désormais, toute victime qui sait où regarder se
    rétablit sans payer — et le « communiqué de bonne volonté » que
    l'équipage gardait comme une carotte ne vaut plus rien, parce que
    la presse a déjà tout. L'autre bout de l'abonnement vient de sauter.

lateral-move-event-warning =
    Le nœud de staging commence à remarquer : l'observateur de l'équipe
    journalise chaque commande de cette session, un balayage depuis /
    est un cri, et publier les clés est le geste le plus bruyant de
    tous. Finis ce pour quoi tu es venu, et pars — un invité indésirable
    ne s'attarde pas sur la boîte ops.

lateral-move-event-watched =
    Le nœud de staging a coupé ta session : le lien a été fermé de
    l'autre côté. L'équipe surveille désormais le compte, donc la
    prochaine visite commence déjà remarquée — reste court, ne prends
    que ce qu'il te manque encore, et ne laisse aucun nom.

lateral-move-event-end =
    Ghost_Net : « Le fil est bouclé de bout en bout : les visites dans
    les journaux, les paiements dans les comptes, le stockage derrière,
    et maintenant les clés rendues à leurs propriétaires. Ne copie rien
    pour toi — les clés sont là où elles doivent être. Et laisse le
    nœud de staging exactement comme il était, sauf le dossier qui les
    sert maintenant. »

    Bravo ! Tu as terminé Le mouvement latéral.

    CE QUI S'EST PASSÉ
    Les notes du consultant s'étaient synchronisées vers la salle de
    sauvegarde avec son dossier de travail : l'adresse du nœud de
    staging, un compte, un mot de passe. Sur la machine de l'équipage
    se trouvaient la clé de déchiffrement de chaque victime — celle de
    Veloce-IT comprise. Publier les clés dans le dossier que servent
    les pages d'état des victimes permet à chacune de se rétablir sans
    payer, et retire le levier de l'abonnement.

    LA BONNE PRATIQUE
    - Les sauvegardes héritent de tous les défauts de ce qu'elles
      copient : un secret dans un dossier synchronisé est un secret sur
      chaque machine que la sauvegarde atteint.
    - « Do not sync » n'est pas un contrôle. Si un dossier ne doit pas
      quitter une machine, il ne doit pas être dans le chemin de la
      tâche du tout.
    - Un secret réutilisé à travers les frontières de confiance
      transforme une tête de pont en lecture seule (une salle de
      sauvegarde) en pivot (l'infrastructure de l'adversaire même).
      Des comptes séparés par rôle, par machine.
    - Les clés de déchiffrement existaient depuis le début : le « sans
      nous, c'est irrécupérable » d'un abonnement est un argument
      commercial, pas un argument cryptographique.

    DU CÔTÉ DES DÉFENSEURS
    - La surveillance de l'équipage a fonctionné : chaque commande a
      été journalisée, le balayage a été remarqué, et la session a été
      coupée pendant qu'elle courait encore. Avec les mêmes journaux,
      un défenseur aurait pu terminer cette visite en une commande.
      Journalise tes propres machines comme l'équipage journalise les
      siennes.
    - Tout le levier tenait dans un dossier ordinaire, à un cp d'être
      servi au monde entier. Les clés de déchiffrement doivent rester
      hors ligne — un gestionnaire de clés, un HSM, un coffre — et
      « publier » ne devrait jamais être une commande distraite. Si
      l'équipage peut copier les clés si vite, quiconque se pose une
      fois le peut aussi.
    - Et le papier est ce qui te garde hors d'une cellule : sans le
      mandat signé, cette visite est un accès sans autorisation — un
      délit, même contre des criminels. Le périmètre (une machine), la
      journalisation au dossier, et la copie déposée auprès de l'unité
      cybercriminalité sont ce qui transforme une intrusion en réponse
      d'incident documentée.

    LA DOCUMENTATION
    - ssh : https://man.openbsd.org/ssh
    - cp : https://man7.org/linux/man-pages/man1/cp.1.html
    - find : https://man7.org/linux/man-pages/man1/find.1.html
