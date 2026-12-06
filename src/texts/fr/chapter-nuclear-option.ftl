### Story "The Ghost Net", chapter "The Nuclear Option" : la publication a
### sonné le cloche, le traqueur remonte la piste, et la fenêtre est ouverte
### pendant qu'il court ; les deux dépôts que l'équipage reconstruirait,
### mesurés puis supprimés.
### Les adresses, noms de fichiers, lignes de journal et sorties de commandes
### ne sont pas traduits.

chapter-nuclear-option = L'option nucléaire
    .summary = Publier les clés a déclenché l'alerte : le responsable a lancé une trace, et elle monte. Pendant qu'elle court, fais tomber les deux dépôts que l'équipage reconstruirait — celui du nœud de staging et la copie de la salle. Mesure d'abord, supprime ensuite, ne gaspille rien.

## Files

nuclear-option-message-ghost-net =
    From: ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 05h12

    Ils ont remarqué. Publier les clés a déclenché l'alerte : le
    responsable a lancé une trace depuis son côté, et elle est à 38 %
    et grimpe. Quand elle se termine, ils reconstruisent à partir de ce
    qu'ils ont gardé et brûlent toute la chaîne — la salle, le nœud de
    staging, et les gens entre les deux.

    Tu as la fenêtre pendant que la trace court. Deux dépôts font
    d'eux ce qu'ils sont : celui du nœud de staging — les originaux
    des clés et les charges utiles préparées — et la copie de la salle,
    ce qu'ils ont pris à prod-srv-04. Rien de tout cela ne peut être
    reconstruit si ce n'est pas là pour être reconstruit.

    Le papier a grandi avec la nuit : l'avenant du mandat couvre ceci.
    Son périmètre, ce sont les deux dépôts que l'équipage reconstruirait
    — sur le nœud de staging et dans la salle — et rien d'autre sur
    aucune des deux machines. Le consortium l'a signé, l'avocat a
    contresigné la suppression de ce qui appartient, à coup sûr, à
    l'équipage, et le dossier journalise chaque geste. Les factures
    sont hors périmètre à dessein : ce que l'équipage a écrit sur ses
    clientes et clients est une preuve, et une preuve n'est pas à nous
    de brûler.

    Mesure d'abord, supprime ensuite — chaque dépôt en un seul geste,
    dans un ordre qui ne peut pas être pris à mi-chemin. Les clés sont
    déjà dehors : chaque victime qui a regardé les a, et le relais de
    presse garde sa copie. Ce qui reste sur les machines ne sert que
    l'équipage. Les factures restent où elles sont : ce sont à présent
    des preuves, et les preuves sont à toi.

    Le compteur que tu sens, c'est la trace. Avance dans l'ordre, ne
    gaspille rien.

    — g_n

nuclear-option-night-log =
    # Journal de nuit — 4 novembre

    - 00h23 session root venue de l'extérieur (auth.log)
    - .sysupdate — COPIÉ, empreintes prises
    - la salle, les factures, PHOBOS_GROUP
    - le nœud de staging — clés PUBLIÉES
    - une trace, depuis le côté du responsable (?) — 38 % (?)
    -

## Events

nuclear-option-event-sizes =
    Mesuré, avant de toucher à quoi que ce soit : du sur une machine,
    df sur l'autre, la taille de ce qui va cesser d'exister. La
    suppression est la seule commande qui n'écrit pas après avoir lu.
    Un ordre prévu maintenant — les originaux, les copies, les données
    volées de la salle — est un ordre qui survit à la trace qui monte.
    La trace chiffre chaque hésitation : une commande tapée sur
    n'importe quelle machine du chapitre la fait avancer. Mesure,
    ordre, suppression.

nuclear-option-event-staging =
    Le dépôt de staging est parti : les originaux des clés, les charges
    utiles préparées, le dossier que les pages d'état servaient. Rien à
    distribuer au calendrier, rien avec quoi réarmer. La machine tourne
    encore, mais ce n'est plus qu'une coquille — ce qui en faisait le
    levier de l'équipage n'est plus là pour être reconstruit.

nuclear-option-event-room =
    La copie de prod-srv-04 est partie de la salle : les données volées,
    le dossier synchronisé du consultant, le jumeau du registre caché.
    L'équipage ne garde rien de toi — et rien de personne. Les factures
    restent : ce sont les propres livres de la salle, et les livres sont
    lus par plus de gens que leurs auteurs ne le pensent.

nuclear-option-event-warning =
    La trace a dépassé 75 % : la fenêtre se referme plus vite que la
    démolition n'avance. Ce qui tient encore sur les deux machines
    quand le compteur arrive au bout est ce dont l'équipage se
    ressert — finis les suppressions dans l'ordre prévu, et ne
    commence rien de neuf.

nuclear-option-event-traced =
    La trace est arrivée au bout : le handler sait d'où la démolition
    est partie, et la fenêtre est fermée. Ce que les machines gardaient
    est ce dont l'équipage se ressert — cette manche est perdue. La
    prochaine repart avec une trace fraîche à 38 % : mesure d'abord,
    ordre ensuite, et ne perds rien.

nuclear-option-event-end =
    Ghost_Net : « La trace se termine dans une salle vide : rien sur le
    nœud de staging à reconstruire, rien dans la salle de sauvegarde à
    garder sur quelqu'un. Deux dépôts, mesurés puis supprimés, et
    l'abonnement n'a plus d'infrastructure. Laisse les machines telles
    quelles — les coquilles racontent leur histoire toutes seules. »

    Bien joué ! Tu as terminé L'option nucléaire.

    CE QUI S'EST PASSÉ
    La publication a déclenché l'alerte : le responsable a lancé une trace,
    et la fenêtre s'est ouverte pendant qu'elle courait. Avant qu'elle
    se termine, les deux dépôts que l'équipage reconstruirait sont
    partis — mesurés d'abord avec du et df, puis supprimés en un geste
    chacun : les clés du nœud de staging et leurs copies publiées, la
    copie des données volées dans la salle.

    LA BONNE PRATIQUE
    - Mesure avant une commande destructive : du et df te disent ce qui
      va cesser d'exister, et rm n'écrit pas après avoir lu.
    - rm -r n'a pas d'annulation. Prévois l'ordre des suppressions pour
      qu'aucune étape ne puisse être prise à mi-chemin, et préfère un
      geste précis à dix gestes hésitants.
    - Cadre une suppression sur la cible : les dépôts sont partis, le
      reste des machines est resté. Effacer une machine entière emporte
      les preuves et les passants avec elle.
    - Un compte à rebours est un budget : mesure, ordre, action. La
      panique dépense deux fois les mêmes secondes.

    DU CÔTÉ DES DÉFENSEURS
    - L'équipage reconstruisait son levier depuis deux endroits
      ordinaires : un dossier synchronisé dans une salle louée, et une
      machine de staging qui garde ses secrets dans un dossier
      ordinaire. Les défenses qui supposent que l'adversaire garde une
      copie — un séquestre de clés hors ligne, des restaurations
      testées — se moquent de ce qu'on supprime ensuite.
    - La suppression est la décision du propriétaire, pas du visiteur :
      le mandat a borné les suppressions aux dépôts de l'équipage
      même, et laissé en place les données de chaque victime et de
      chaque prestataire. Sans ce périmètre, journalisé geste par
      geste au dossier, ce chapitre serait la destruction du système
      de quelqu'un d'autre.
    - Une trace est une fenêtre à double sens : le responsable pouvait
      suivre la démolition jusqu'à la salle, et la salle jusqu'à toi.
      Les défenseurs tracent les intrusions de la même façon, session
      par session — et c'est le dossier, pas la mémoire, qui rend une
      piste utilisable plus tard.

    LA DOCUMENTATION
    - rm : https://man7.org/linux/man-pages/man1/rm.1.html
    - du : https://man7.org/linux/man-pages/man1/du.1.html
    - df : https://man7.org/linux/man-pages/man1/df.1.html
