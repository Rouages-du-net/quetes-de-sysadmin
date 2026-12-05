### Story "The Ghost Net", chapter "Meltdown" : deux fronts, dans l'ordre
### que la télémetrie exige — l'implant sur ta propre machine d'abord, la
### boucle industrielle ensuite. Le piège garde le relais du responsable ;
### la boucle se met au repos à travers ses protections, pas contre elles.
### Les adresses, noms de fichiers, lignes de journal et sorties de commandes
### ne sont pas traduits.

chapter-meltdown = Meltdown
    .summary = L'implant du commanditaire s'est réveillé sur ta propre machine, et la boucle de refroidissement de l'installation a déclenché ses protections pendant la sonde. Deux fronts, un ordre : contiens le beacon d'abord (vois-le, piège son relais, arrête-le et désactive-le), puis ramène la boucle B au repos comme les verrouillages l'exigent — accuse réception, rampe par paliers, ferme la vanne lentement.

## Files

meltdown-message-ghost-net =
    From: ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 07h15

    Les salles vides ont été remarquées plus haut. Quelque chose s'est
    réveillé sur ta propre machine il y a une heure : un service hors
    de place, qui appelle chez lui à intervalles réguliers. Les
    équipages que tu as suivis étaient des locataires. Celui-ci a un
    propriétaire.

    Deux fronts, et l'ordre compte. Ta machine d'abord : vois le
    processus et où il appelle (ps, ss, et sa configuration sous
    /var/lib/.sysupdate), pointe le nom du relais vers ton piège
    local, et seulement ensuite arrête et désactive le service —
    contenu, pas supprimé : ce qu'il dit à son relais vaut d'être
    gardé. Le piège notera l'adresse. Garde-la. C'est le fil que
    tirera la fin.

    Puis l'installation. Le relais de maintenance qu'on t'a remis
    ouvre la passerelle SCADA, et la boucle B est debout sur ses
    protections : elle a déclenché pendant que l'implant sondait, et
    les verrouillages sont armés. Tu ne les combat pas et tu ne les
    fais pas taire — tu les lis, tu accuses réception, et tu descends
    la boucle comme le note d'exploitation le dit : la pompe par
    paliers, la vanne quand la pompe est lente. Une boucle de
    refroidissement arrêtée brutalement peut casser son propre
    matériel, et l'équipage adorerait la diversion.

    Sur le papier : l'accès maintenance a été remis pendant la
    conversation du chapitre 5, et l'avenant du mandat couvre l'usage
    que tu en fais cette nuit — et seulement cet usage. La boucle a
    déclenché pendant que l'implant sondait l'installation ; la laisser
    à pleine vitesse, vanne ouverte, c'est laisser le désordre de
    l'équipage casser le matériel de quelqu'un. Alors l'avenant
    autorise à la ramener au repos exactement comme le note
    d'exploitation l'exige, et rien au-delà : pas d'améliorations, pas
    d'expériences, rien que l'équipe du matin appellerait un
    changement. Ce soir tu es un technicien soigneux, pas un
    opérateur.

    L'implant d'abord. Puis la boucle. Après tu peux respirer.

    — g_n

meltdown-night-log =
    # Journal de nuit — 4 novembre

    - 00h23 session root venue de l'extérieur (auth.log)
    - .sysupdate — COPIÉ, empreintes prises
    - la salle, les factures, PHOBOS_GROUP
    - le nœud de staging — clés PUBLIÉES
    - les deux dépôts PARTIS — la trace a trouvé des salles vides
    - le canal d'astreinte — l'accès maintenance REMIS
    - un beacon sur ma propre machine (?) — le relais (?)
    - la boucle de l'installation, déclenchée (?) — la passerelle (?)
    -

meltdown-scada-readme =
    boucle B — note d'exploitation (à lire avant de toucher à quoi que
    ce soit)

    - La boucle a déclenché ses protections pendant que le réseau était
      sondé : les verrouillages sont debout et armés. Une consigne est
      refusée tant qu'ils le sont. Accuse réception des déclenchements
      d'abord (un humain les a vus), puis travaille.
    - La pompe suit son inertie : descends-la par paliers, jamais plus
      de 40 points en un seul geste. Un saut, c'est ainsi que meurent
      roulements et joints.
    - La vanne d'entrée ne se ferme que lorsque la pompe tourne à 40 %
      ou moins : la fermer à pleine vitesse fait caviter la pompe, et
      la protection mécanique rouvre la vanne en claquant.
    - Au repos : verrouillages accusés, pompe à 0, vanne d'entrée
      fermée.

## Command messages

meltdown-reject-interlocks =
    consigne refusée : les verrouillages sont armés (voir
    /opt/scada/interlocks) — accuse réception des déclenchements
    avant de toucher aux consignes.

meltdown-fault-ramp =
    protection mécanique : changement de vitesse de la pompe trop
    brutal — le variateur l'a refusé et a gardé la vitesse précédente.
    Descends par paliers.

meltdown-fault-cavitation =
    protection mécanique : risque de cavitation — fermer la vanne
    d'entrée à cette vitesse la rouvre en claquant. Ralentis d'abord
    la pompe sous 40 %.

meltdown-fault-lockout =
    verrouillage du variateur : la troisième faute mécanique fait
    sauter le variateur pour de bon — la pompe s'arrête sur son élan,
    la vanne d'entrée reste ouverte, et la boucle ignore son opérateur
    jusqu'à ce que la clé du panneau le réarme. Le relais de maintenance
    n'emporte pas la clé : la boucle est hors d'atteinte pour cette
    partie. Quitte le chapitre et reviens pour un nouvel essai.

## Events

meltdown-event-implant =
    Le processus hors de place : systemupd, lancé depuis
    /var/lib/.sysupdate — le dossier que l'entreprise prétendait ne
    pas exister, devenu le logis du service de quelqu'un d'autre. Sa
    configuration nomme le relais qu'il appelle
    (cdn-updates.example:443), et ss montre la connexion vivante vers
    203.0.113.9. Ta machine a servi d'antenne ; la bonne nouvelle est
    qu'il appelle chez lui à horaire fixe, et un horaire fixe, ça se
    piège.

meltdown-event-contained =
    Contenu, et le piège a parlé : le beacon qui a appelé
    cdn-updates.example après la redirection du nom est tombé sur ta
    propre machine, et le journal de capture garde le relais du
    responsable — 203.0.113.9. Le service est arrêté et désactivé : il
    ne reviendra pas au prochain démarrage. Le supprimer aurait été
    plus discret — et un implant supprimé ne dit à personne où il
    appelait.

meltdown-event-fault =
    La protection mécanique a déclenché et annulé ce que tu as fait :
    la boucle protège son matériel contre son propre opérateur. Rien
    n'est cassé — cette fois. Les protections comptent, et à la
    troisième faute mécanique le variateur se verrouille pour de bon.
    L'ordre de la note d'exploitation n'est pas de la décoration :
    accuse réception, rampe par paliers, ferme la vanne lentement.

meltdown-event-tripped =
    La troisième faute mécanique fait sauter le variateur pour de bon :
    la pompe s'arrête sur son élan, la vanne d'entrée reste ouverte, et
    le verrouillage ignore tout ce que le relais envoie. La boucle ne
    peut plus atteindre son état de repos dans cette partie — quitte le
    chapitre et reviens pour un nouvel essai.

meltdown-event-gateway =
    Le VLAN de maintenance, par la porte que le chapitre 5 a ouverte :
    la passerelle SCADA, et sous /opt/scada la console de la boucle B
    en fichiers — les verrouillages et leurs déclenchements, la
    vitesse de la pompe, la vanne d'entrée, la télémetrie. La boucle a
    déclenché pendant que l'implant sondait l'installation :
    protections debout, pompe encore à vitesse, vanne ouverte. C'est
    ici que l'impatience casse des pompes.

meltdown-event-interlocks =
    Accusés : les déclenchements sont marqués comme vus, et la
    passerelle accepte de nouveau les consignes. Accuser réception n'est
    pas faire taire — les protections restent armées derrière
    l'accusé de réception, et elles annuleront encore tout geste trop
    rapide. Elles sont la mémoire de la boucle de ce que la sonde
    d'hier a failli coûter.

meltdown-event-ramp =
    La pompe est sous 40 % et suit son inertie vers le bas. C'est la
    fenêtre que la note d'exploitation réservait à la vanne : à cette
    vitesse, fermer la vanne d'entrée est un geste contrôlé, pas une
    cavitation. Les derniers paliers descendent la pompe à 0.

meltdown-event-shutdown =
    Boucle B au repos : verrouillages accusés, pompe à 0, vanne
    d'entrée fermée — pas de cavitation, pas de rotor bloqué, aucun
    défaut au journal de maintenance. La passerelle ressemble
    exactement à ce que l'équipe du matin attend : une boucle qu'un
    technicien soigneux a arrêtée. Rien n'y dit intrus, et rien n'y
    dit accident.

meltdown-event-end =
    Ghost_Net : « Contenu, pas supprimé — le piège a gardé le relais,
    et le relais est un nom avec un propriétaire. La boucle est au
    repos, et l'équipe du matin la trouvera ennuyeuse, ce qui est le
    plus beau compliment qu'une intervention puisse recevoir. Assieds-toi
    maintenant : l'adresse du relais est le premier fil de la fin, et
    le tirer sera bruyant. »

    Bien joué ! Tu as terminé Meltdown.

    CE QUI S'EST PASSÉ
    L'implant du commanditaire s'est réveillé sur ta propre machine :
    un faux service de mise à jour qui appelait le relais du
    responsable à horaire fixe. Tu as d'abord stabilisé la machine —
    vu le processus et sa connexion vivante, pointé le nom du relais
    vers ton piège local, puis arrêté et désactivé le service, en
    gardant l'adresse du relais capturé pour la fin. Seulement ensuite
    le front industriel : par l'accès maintenance, tu as accusé
    réception des verrouillages déclenchés de la boucle B, descendu la
    pompe par paliers, et fermé la vanne d'entrée à basse vitesse —
    les protections annulant les gestes qui auraient cassé le
    matériel.

    LA BONNE PRATIQUE
    - Un horaire fixe est une poignée : un beacon qui appelle toutes
      les cinq minutes se piège, se compte et s'identifie sans le
      réveiller. Contiens avant de supprimer — une adresse de relais
      vivante est une preuve.
    - Arrête et désactive, pas seulement tuer : un service avec
      Restart=always revient, et un service activé revient au
      démarrage.
    - Sur les contrôles industriels, les verrouillages sont
      l'expérience de la machine rendue exécutable : accuse réception
      d'un déclenchement, ne le fais jamais taire, et laisse les
      vitesses de rampe — pas ton échéance — donner le tempo.
    - Change une consigne à la fois et lis la télémetrie entre deux
      gestes : la boucle te dit ce qu'elle pense de ton dernier
      changement avant que tu fasses le suivant.

    DU CÔTÉ DES DÉFENSEURS
    - La boucle a été ramenée au repos comme le note d'exploitation
      l'exige, et c'est tout ce qu'un visiteur devrait jamais faire :
      la vraie réponse à un intrus sur le VLAN maintenance, c'est de
      ne pas toucher une installation en service. Accuser, descendre,
      fermer — rien de plus. Une consigne que tu « améliores » est un
      changement que le propriétaire de l'installation n'a jamais
      accepté.
    - L'issue éthique d'une route trouvée vers une passerelle SCADA,
      c'est de la signaler : aux opérateurs de l'installation, au
      propriétaire du relais de maintenance, au dossier de l'unité
      cybercriminalité. Une porte non signalée reste ouverte ; une
      porte signalée se ferme pour tout le monde.
    - Les verrouillages et les protections mécaniques ont fait leur
      travail contre la sonde, et encore une fois contre le visiteur :
      ce sont les défenseurs de la machine elle-même. Finance-les,
      teste-les, ne câble jamais autour — le jour où ils sauvent
      l'installation, ils ressembleront à de la paperasse qui a
      ralenti quelqu'un.

    LA DOCUMENTATION
    - systemctl : https://man7.org/linux/man-pages/man1/systemctl.1.html
    - ss : https://man7.org/linux/man-pages/man8/ss.8.html
    - hosts : https://man7.org/linux/man-pages/man5/hosts.5.html
