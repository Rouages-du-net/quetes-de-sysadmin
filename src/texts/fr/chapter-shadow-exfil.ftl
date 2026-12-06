### Histoire « Le Filet fantôme », chapitre « La partition cachée » : les
### preuves des paiements de rançon, une purge à l'aube. grep dans les
### journaux, le répertoire caché, cp vers la clé USB, sha256sum des
### copies. Adresses, noms de fichiers, lignes de journal et sorties de
### commandes ne sont pas traduits.

chapter-shadow-exfil = La partition cachée
    .summary = Une session root venue de l'extérieur a touché prod-srv-04 à 00:23, et la cellule SOC vient « normaliser » la machine à l'aube. Trouve ce que l'entreprise cache dans les journaux et sous /var/lib, et fais-le sortir de la machine avant la purge.

## Files

shadow-exfil-message-ghost-net =
    De : ghost_net (via le relais d'astreinte)
    Mardi 4 novembre, 00:31

    Tu ne me connais pas. Je lis les journaux d'un parc de machines pour
    vivre — et ce soir, j'ai lu les tiens.

    00:23:11, une session root sur prod-srv-04 venue de l'extérieur,
    fermée avant toute réponse. Ce n'est pas un scan. Quelqu'un est venu
    chercher quelque chose, ou en a déposé.

    Regarde /var/log/auth.log. Puis demande-toi ce que fait le dossier
    nommé .sysupdate sous /var/lib — le point le cache à un ls
    ordinaire. Le SOC se pose à l'aube pour « normaliser » la machine,
    c'est-à-dire effacer tout ce qui ne lui plaît pas, y compris ce que
    tu viens de trouver.

    Une formalité avant de commencer, pour que la nuit reste propre :
    c'est un incident documenté, pas une chasse privée. L'avocat de
    Veloce-IT a signé le mandat d'incident — l'origine du papier que tu
    reverras — et il est déposé auprès de l'unité cybercriminalité. Le
    périmètre ce soir, c'est ton camp seulement : ta station de
    travail, le serveur de ton employeur, ses journaux. Tout ce que tu
    copies part au dossier comme pièce à conviction ; rien ne part
    ailleurs.

    Tu as la nuit, mais pas toute la nuit : leur balayage tourne déjà,
    et chaque commande tapée atterrit dans son journal — surveille le
    compteur qui voyage avec. Une clé USB est montée sur /media/usb.
    Copie tout avant de toucher au reste, et calcule les empreintes des
    copies pour pouvoir prouver qu'elles sont bien ce que la machine
    contenait. Quand le balayage sera terminé, le dossier disparaîtra,
    la session avec, et le compte sera « normalisé » : le mot de passe
    est tourné, et sudo ne te connaît plus. Ce que tu n'auras pas pris
    d'ici là, tu ne le prendras jamais.

    — g_n

shadow-exfil-night-log =
    # Journal de nuit — 4 novembre

    - 00:23 session root depuis l'extérieur (auth.log)
    - .sysupdate sous /var/lib (?)
    -

## Events

shadow-exfil-event-auth-line =
    00:23:11 : une session ouverte pour root depuis 198.51.100.89, fermée
    avant que l'authentification n'aboutisse. Lis les lignes autour :
    l'utilisateur invalide de 23:40 vient de la même adresse. C'est de la
    reconnaissance, puis un contact. Un grep -n sur le journal, avec
    l'adresse, aligne toute la visite.

shadow-exfil-event-hidden =
    Le dossier .sysupdate : un répertoire point sous /var/lib n'apparaît
    pas dans un ls ordinaire (ls -a, si). Rien de légitime ne se met à
    jour dans /var/lib. Regarde dedans (sudo ls -la), et lis ce qui
    s'y trouve.

shadow-exfil-event-ledger =
    Phobos_Group : le nom de la bande qui a chiffré deux serveurs de
    fichiers de l'entreprise le printemps dernier. Le registre liste un
    paiement par trimestre, et la note dit comment il est comptabilisé.
    Voilà la preuve que « l'incident » était un abonnement.

shadow-exfil-event-copied =
    Les trois preuves sont sur la clé USB : le journal, le registre, la
    note. Range-les dans un dossier à elles — une copie qu'on ne sait pas
    distinguer de l'original ne vaut rien.

shadow-exfil-event-checksum =
    sha256sum sur les copies : une ligne par fichier, empreinte et nom.
    Les copies ont gardé les droits des originaux (un sudo cp copie en
    root), lis-les donc en root : sudo sha256sum. Notées à côté des
    empreintes des originaux, elles prouvent que la copie n'a pas été
    touchée entre la machine et la salle où tu la remettras.

shadow-exfil-event-warning =
    Le balayage est à 60 % et la nuit n'est pas finie : chaque commande
    le fait avancer, et l'horloge du SOC n'attend pas tes empreintes.
    Termine les copies, lance sha256sum, et aies fini avant le compteur
    — l'afficheur voyage avec tes sorties ; surveille-le.

shadow-exfil-event-purge =
    Le travail du SOC est passé : /var/lib/.sysupdate a disparu — le
    dossier, le registre, la note, tout. C'est ça, « normaliser ». Et
    le compte est parti avec : le mot de passe est tourné, la session
    est fermée, et sudo ne te connaît plus. Officiellement, il ne s'est
    rien passé ici.

shadow-exfil-event-lost =
    La purge a atterri avant les preuves : le registre et la note sont
    partis avec le dossier, et il n'en existe aucune copie. La nuit est
    perdue — quitte la machine et reviens : une nuit neuve remet le
    balayage à zéro, et la lecture déjà faite va plus vite la deuxième
    fois. La ligne du journal a survécu (les journaux sont la piste du
    SOC), mais une ligne sans le registre prouve une visite, pas un
    abonnement.

shadow-exfil-event-end =
    Ghost_Net : « Bien. Le registre, la note, la ligne du journal : trois
    choses que l'entreprise dira n'avoir jamais existé. Garde les
    empreintes avec les copies, et ne branche pas cette clé sur quoi que
    ce soit qui appartienne à Veloce-IT. »

    Tu as terminé La partition cachée.

    CE QUI S'EST PASSÉ
    auth.log montrait une session root venue de l'extérieur, fermée avant
    l'authentification, précédée de sondes de la même adresse. Un
    répertoire caché sous /var/lib contenait le registre des paiements et
    les conditions de la rançon : « l'incident » du printemps dernier
    était un abonnement, payé chaque trimestre et comptabilisé en
    prestations de stockage. Pendant que le balayage du SOC montait
    encore, tu as copié la ligne du journal, le registre et la note sur
    la clé USB, et calculé les empreintes des copies : quand la purge
    atterrit, elle efface la copie de la machine, pas les preuves.

    LA BONNE PRATIQUE
    - Les preuves d'abord, l'analyse ensuite : copie l'original en
      lecture seule, travaille sur la copie, jamais sur la machine
      vivante.
    - Une empreinte (sha256sum) notée au moment de la copie prouve plus
      tard que la copie est bien l'original.
    - Les répertoires point sont invisibles d'un ls ordinaire : audite
      avec ls -la et find quand tu reprends une machine.
    - Une session inexpliquée dans auth.log (root, de l'extérieur,
      preauth) est un incident, pas du bruit.
    - Garde les copies hors des machines touchées par l'incident.

    LA DOCUMENTATION
    - grep : https://www.gnu.org/software/grep/manual/grep.html
    - sha256sum : https://www.gnu.org/software/coreutils/manual/coreutils.html#sha2-utilities
    - Debian wiki, securing a server : https://wiki.debian.org/Securing
