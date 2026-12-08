### Story "The Ghost Net", chapter "The Backup Room": the ledger is booked
### as "offsite storage services"; the nightly job's script holds the room's
### credentials, and the room keeps a copy of the folder the company denies.
### Addresses, file names, log lines and command outputs are not translated.

chapter-backup-room = La salle des coffres
    .summary = Le grand livre est comptabilisé en « services de stockage externe ». Découvre où la tâche nocturne copie vraiment, entre avec ce que son script laisse traîner, et lis ce que la salle conserve : une copie synchronisée du dossier que l'entreprise nie, et les factures qui correspondent aux paiements.

## Files

backup-room-message-ghost-net =
    From: ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 02:47

    J'ai vérifié tes copies : les empreintes correspondent, le travail
    est propre. Maintenant, la ligne intéressante est celle que tu n'as
    pas citée.

    « Comptabilisé en services de stockage externe — région UE. »

    Un stockage, ça a une adresse. Tes serveurs font tourner une copie
    nocturne vers une machine que ta documentation ne mentionne jamais —
    la tâche du « consultant », celle dont personne ne se souvient avoir
    signé la commande. La crontab de root la connaît, et le script
    qu'elle lance en sait plus qu'il ne devrait : les gens écrivent des
    identifiants dans les scripts comme d'autres laissent les clés sous
    le paillasson.

    Lis la tâche. Suis-la jusqu'à la salle où elle copie. Puis regarde
    ce que la salle conserve pour ton entreprise, et ce que ton
    entreprise paie à la salle. Sur le papier : le mandat couvre le
    domaine que ton entreprise paie — la salle est facturée comme son
    propre stockage, donc lire ce qu'elle garde sur toi est dans le
    périmètre, et rien au-delà de la lecture ne l'est. Lis, prends des
    notes, ne touche à rien : une salle comme celle-là surveille ce
    qui en sort, et ce soir tu n'es là que pour écouter.

    — g_n

backup-room-night-log =
    # Journal de nuit — 4 novembre

    - 00h23 session root venue de l'extérieur (auth.log)
    - .sysupdate sous /var/lib (?) — COPIÉ, empreintes prises
    - « services de stockage externe - région UE » (?)
    -

backup-room-offsite-sync =
    #!/bin/sh
    # La copie externe, chaque nuit — installée par « le consultant » (2025).
    # La salle n'accepte qu'un mot de passe, pour la tâche comme pour une
    # personne : Vx4mTq9wL2ZpR7kD-h3Ns
    # (J. dit de ne jamais mettre ça dans un ticket. Alors c'est ici, à la place.)
    rsync -a --delete /srv/volatile/ vault.internal:/srv/vault/prod-srv-04/
    rsync -a /var/lib/.sysupdate/ vault.internal:/srv/vault/prod-srv-04/.sysupdate/

backup-room-vault-readme =
    La salle prend ce que la tâche envoie, le garde tant que la facture
    est payée, et ne demande pas d'où viennent les fichiers.

    /srv/vault/<machine>/   les copies nocturnes, telles qu'arrivées
    /srv/vault/invoices/    la paperasse du trimestre

## Events

backup-room-event-job =
    Une tâche nocturne dont personne ne se souvient avoir signé la
    commande : /usr/local/bin/offsite-sync, depuis la crontab de root,
    chaque nuit à 02h30. Lis le script lui-même (sudo cat
    /usr/local/bin/offsite-sync) — une commande planifiée n'est calme
    que si ce qu'elle lance l'est.

backup-room-event-script =
    Le voilà : le mot de passe de la salle, écrit dans le script
    lui-même, deux lignes sous le commentaire qui dit de ne jamais le
    mettre dans un ticket. C'est comme ça que les identifiants fuient
    sur les vraies parcs — pas par la porte d'entrée, mais par un
    fichier que quelqu'un a bien dû remettre à un consultant en 2025.
    La tâche pousse /srv/volatile, et un dossier de plus :
    /var/lib/.sysupdate. L'entreprise copie hors site, chaque nuit, le
    dossier dont elle nie l'existence.

backup-room-event-connected =
    Tu es dedans — le mot de passe qui fuyait a ouvert la salle. Une
    machine absente de la documentation, qui répond sur le réseau
    interne, qui garde tout ce que la tâche envoie. Tu es entré avec un
    secret qui n'a jamais été le tien : lis avec ses yeux, et
    souviens-toi que tout ce que tu tapes ici est la frappe d'un invité
    dans la maison de quelqu'un d'autre.

backup-room-event-ledger-copy =
    La salle garde sa propre copie de .sysupdate : le grand livre, la
    note, tout le dossier caché, synchronisé chaque nuit. Le « dossier
    qui n'existe pas » quitte donc les locaux à 02h30 depuis des mois.
    Qui tient cette salle tient la même preuve que celle de ta clé USB —
    et celui des deux qui paie les factures de la salle paie le
    stockage.

backup-room-event-invoice =
    Les factures : « services de stockage externe, région UE », une par
    trimestre, en bitcoin, via le portefeuille des Caïmans, avec les
    mêmes références que le grand livre — PHOBOS_GROUP. Le prestataire
    de stockage que paient tes livres est l'équipage même avec lequel
    ton équipe incident a négocié. Tu lis la paperasse de l'abonnement
    côté prestataire.

backup-room-event-warning =
    La télémétrie de la salle commence à remarquer : chaque commande de
    cette session finit dans un journal que quelqu'un lit, et un balayage
    depuis / est un cri. Finis les lectures pour lesquelles tu es venu,
    et pars — un invité discret ne flâne pas.

backup-room-event-watched =
    La SOC a coupé ta session sur vault : la connexion a été fermée de
    l'autre côté. Elle surveille désormais le compte de sauvegarde, donc
    la prochaine visite commence déjà remarquée — reste court, reste
    discret, et ne prends que ce qu'il te manque encore.

backup-room-event-end =
    Ghost_Net : « Bien. Le même portefeuille des deux côtés : les
    paiements du grand livre et les factures de la salle. C'est le fil
    qui va des comptes à l'équipage. Laisse la salle exactement comme tu
    l'as trouvée — nous n'avons pas fini avec elle, et je pense qu'eux
    non plus. »

    Bravo ! Tu as terminé La salle des coffres.

    CE QUI S'EST PASSÉ
    La crontab de root lançait chaque nuit une « copie externe » que
    personne ne pouvait attribuer, vers une machine absente de la
    documentation. Son script contenait le mot de passe du compte de
    sauvegarde dans un commentaire — un secret écrit là où toute
    personne avec root (ou une fuite d'une sauvegarde du fichier) peut
    le lire. La tâche expédiait elle-même /var/lib/.sysupdate :
    l'entreprise répliquait le dossier qu'elle nie. Sur le serveur de
    sauvegarde, la copie synchronisée du dossier caché jouxtait des
    factures trimestrielles — même portefeuille, mêmes références que le
    grand livre. Le « prestataire de stockage » est Phobos_Group.

    LA BONNE PRATIQUE
    - Un secret dans un script est un secret dans chaque sauvegarde,
      chaque miroir et chaque ticket que ce fichier a jamais fréquentés.
      Garde les secrets hors des scripts ; donne aux tâches une clé qui
      ne se connecte nulle part ailleurs.
    - Suis les données, pas l'organigramme : ce qu'une machine envoie la
      nuit en dit plus que ce que sa documentation prétend.
    - Un inventaire qui oublie une machine est une surface d'incident :
      la salle des coffres était dans la frontière de confiance et hors
      des comptes.
    - La lecture seule est une posture : sur une machine que tu ne
      possèdes pas, observe, note, ne change rien.

    LA DOCUMENTATION
    - ssh : https://man.openbsd.org/ssh
    - crontab : https://man7.org/linux/man-pages/man5/crontab.5.html
    - rsync : https://download.samba.org/pub/rsync/rsync.html
