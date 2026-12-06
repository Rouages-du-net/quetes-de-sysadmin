### Story "The Ghost Net", chapter "The Voice on the Channel" : pas
### d'exploit, une conversation. Le canal d'astreinte en relais local ; les
### faits OSINT ; l'indice de suspicion ; l'accès maintenance remis.
### Les adresses, noms de fichiers, lignes de journal et sorties de commandes
### ne sont pas traduits.

chapter-impersonation = La voix sur le canal
    .summary = Pas d'exploit cette fois : un appel téléphonique. Ghost_Net ouvre le canal d'astreinte de l'installation en relais, et le coordinateur répond à ce que tu y écris. Appuie chaque réponse sur les faits du dossier — le prestataire, le ticket, la fenêtre, le périmètre — ou l'indice de suspicion monte vers un verrouillage.

## Files

impersonation-message-ghost-net =
    From: ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 06h40

    Les dépôts sont partis, et la trace du responsable s'est terminée
    dans des salles vides. Maintenant vient la partie qu'aucun terminal
    ne fera à ta place : une voix.

    Le canal d'astreinte de l'installation ne prend que les appels de
    maintenance pendant la fenêtre, et c'est le coordinateur de
    permanence qui répond. J'ai ouvert le canal en relais sur ta
    machine : la transcription est dans ~/comms, le protocole dans son
    README, et le dossier à côté contient chaque fait que tu as
    récolté en route. Le prestataire. Le ticket du tableau de
    permanence. La fenêtre. Le périmètre.

    Le coordinateur a un seul instrument, et tu vas le sentir du
    début à la fin : l'indice de suspicion. Une réponse appuyée sur
    les faits du dossier le fait baisser. Une réponse vague — urgence,
    noms lâchés, pression — le fait monter, et en haut le canal se
    verrouille. Les équipages que tu as vus jusqu'ici utilisaient des
    zero-days et des identifiants volés. L'outil bon marché, c'est une
    voix sûre d'elle sur un canal tranquille, et ça marche parce que
    l'autre côté est fatigué.

    Ton objectif : l'accès maintenance. Le coordinateur le remettra
    quand tes réponses sonneront comme celles de l'équipage.

    Une ligne sur le papier, parce que tu vas demander : l'avenant
    couvre cette conversation — un engagement contrôlé avec le canal
    d'astreinte, pour obtenir l'accès maintenance qu'il faut pour
    ramener la boucle au repos. Il couvre la conversation, pas
    l'habitude : ce que ce chapitre apprend à un répartiteur à
    vérifier est exactement ce que tu exploites, et la transcription
    part au dossier pour que le propriétaire du canal se durcisse
    contre ça.

    — g_n

impersonation-night-log =
    # Journal de nuit — 4 novembre

    - 00h23 session root venue de l'extérieur (auth.log)
    - .sysupdate — COPIÉ, empreintes prises
    - la salle, les factures, PHOBOS_GROUP
    - le nœud de staging — clés PUBLIÉES
    - les deux dépôts PARTIS — la trace a trouvé des salles vides
    - le canal d'astreinte (?) — l'accès maintenance (?)
    -

impersonation-comms-readme =
    Le relais ouvre le canal d'astreinte #04 sous forme de journal local.

    - Lis la transcription : cat ~/comms/channel-04.log
    - Réponds en ajoutant ta ligne, comme parlerait un équipage :
      echo "[YOU] ta réponse" >> ~/comms/channel-04.log
    - La réponse du coordinateur est ajoutée au journal, et affichée
      après ta commande. La ligne [SUSPICION INDEX] te dit comment tu
      sonnes.
    - Appuie chaque réponse sur le dossier (~/osint.md) : le
      prestataire, le ticket, la fenêtre, le périmètre. Les réponses
      génériques montent l'indice ; à 100 % le canal se verrouille.
    - S'il se verrouille, la fenêtre est perdue : le coordinateur ne
      rappelle pas une ligne signalée. Quitte le chapitre et reviens
      passer un nouvel appel — l'habitude à prendre, c'est de ne pas en
      avoir besoin.

## Events

impersonation-event-osint =
    Le dossier : le nom du prestataire (Meridian Mechanical), le ticket
    du tableau de permanence public (ML-0417), la fenêtre (02:00-04:00,
    deuxième mardi du mois), le périmètre (remplacement des capteurs de
    la pompe de la boucle B, rien d'autre). C'est ce qu'un véritable
    équipage aurait réuni avant d'appeler — et ce sur quoi chacune de
    tes réponses doit reposer. Le coordinateur ne peut pas distinguer
    une voix volée d'une vraie quand les faits collent au journal de
    permanence.

impersonation-event-identity =
    Le coordinateur a acheté l'identité : la référence du ticket colle
    au journal de permanence, et le canal reste ouvert. « Keep it brief
    — we're running hot » n'est pas de la politesse : c'est le son d'une
    porte tenue ouverte par quelqu'un qui presse. La réponse suivante
    porte la fenêtre et le périmètre, ou l'indice commence à monter.

impersonation-event-warning =
    L'indice est à 80 % et les réponses du coordinateur se sont
    raccourcies : encore une réponse générique et le canal se
    verrouille. Ralentis. La réponse est dans le dossier — la fenêtre,
    le périmètre, la formulation exacte qu'emploierait un équipage.
    L'urgence est la signature de l'imposteur, pas celle du
    coordinateur.

impersonation-event-locked =
    Le canal s'est verrouillé : à 100 %, le coordinateur renvoie les
    appels de maintenance au bureau du prestataire, en heures
    ouvrées — et un bureau garde des traces. Le verrouillage est
    définitif : personne ne rappelle une ligne signalée, et la fenêtre
    se ferme avec lui. Quitte le chapitre et reviens passer un nouvel
    appel ; l'habitude à prendre, c'est de ne pas en avoir besoin.

impersonation-event-handover =
    Remise : la passerelle a dégagé « l'équipage Meridian » pour le VLAN
    de maintenance. Relay 10.105.4.20, compte svc-maint, code à usage
    unique K4RL-2207, valable jusqu'à la fermeture de la fenêtre à
    04:00. Aucun exploit n'a été lancé, aucun mot de passe fissuré —
    une voix, appuyée sur des faits publics, sur un canal qui a répondu
    parce qu'il répond toujours. Cet accès, c'est la porte des
    contrôles industriels de l'installation.

impersonation-event-end =
    Ghost_Net : « Tu as obtenu l'accès par la voie ennuyeuse : les
    faits, la fenêtre, le ton. Garde le code — la prochaine porte est
    faite de pompes, et elle ne pardonne pas l'improvisation. »

    Bien joué ! Tu as terminé La voix sur le canal.

    CE QUI S'EST PASSÉ
    Pas d'exploit cette fois : le chapitre était une conversation sur
    le canal d'astreinte de l'installation. Les réponses appuyées sur
    les faits du dossier — le prestataire, le ticket du journal de
    permanence, la fenêtre, le périmètre — ont fait baisser l'indice
    de suspicion, et le coordinateur a remis l'accès maintenance : un
    relais, un compte, un code à usage unique.

    LA BONNE PRATIQUE
    - Un canal qui répond parce qu'il répond toujours est une surface
      d'attaque : vérifie l'appelant, pas l'histoire. Une référence qui
      colle à un tableau de permanence public n'est pas une identité.
    - Coordinateurs : fais porter à l'appelant les faits (le périmètre
      du ticket, le nom de la boucle) au lieu de les confirmer. Chaque
      fait que tu révèles est un fait qu'un imposteur peut réutiliser.
    - L'urgence générique est la signature. Les vrais équipages sont
      ennuyeux : des références, des fenêtres, des périmètres.
    - Un verrouillage est une détection. Traite-le comme un incident,
      pas comme un appel bloqué.

    LA DOCUMENTATION
    - echo : https://man7.org/linux/man-pages/man1/echo.1.html
    - Coreutils : https://www.gnu.org/software/coreutils/manual/coreutils.html
