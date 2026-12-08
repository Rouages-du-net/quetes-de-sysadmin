### Le Filet fantôme : indices gradués, un par étape de chaque chapitre,
### chacun avec son aide (.lead) et sa solution (.solution). Commandes,
### options, adresses et chemins ne sont pas traduits.

## Chapitre 1 — La partition cachée

hint-shadow-exfil-auth-line =
    .lead = Le auth.log de la nuit garde la trace de la visite : cherche l'adresse extérieure avec grep (man grep, sudo pour le journal).
    .solution = sudo grep -n 198.51.100.89 /var/log/auth.log
hint-shadow-exfil-hidden =
    .lead = Un nom qui commence par un point reste hors d'un listage ordinaire : regarde sous /var/lib avec ls -a, ou find -name (man ls, man find).
    .solution = sudo ls -la /var/lib, puis sudo find /var/lib -name '.*' -maxdepth 1 -type d
hint-shadow-exfil-ledger =
    .lead = Lis ce que contient le dossier caché : un registre et une note (sudo cat). Le nom Phobos_Group devrait te dire quelque chose à la dernière ligne.
    .solution = sudo cat /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt
hint-shadow-exfil-copied =
    .lead = La clé USB est montée sur /media/usb : fais-lui un dossier à elle, et copie-y le fichier de la ligne du journal, le registre et la note (man cp, man mkdir).
    .solution = mkdir -p /media/usb/evidence, puis sudo cp /var/log/auth.log /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt /media/usb/evidence/
hint-shadow-exfil-checksum =
    .lead = Prouve que les copies sont les originaux : une empreinte par fichier, calculée sur les copies (man sha256sum). Les copies ont gardé les droits des originaux : lis-les en root.
    .solution = sudo sha256sum /media/usb/evidence/*
hint-shadow-exfil-purge =
    .lead = Les copies sont complètes et leurs empreintes notées : la machine peut être « normalisée ». Cela arrive tout seul, à la prochaine commande.
    .solution = ls /media/usb/evidence — et lis ce que la purge vient de faire de /var/lib/.sysupdate
hint-shadow-exfil-end =
    .lead = Le chapitre se termine quand les trois copies sont sur la clé USB, leurs empreintes prises, et que les originaux ont disparu avec la purge. Vérifie ce que tu as gardé.
    .solution = ls -la /media/usb/evidence, puis sudo sha256sum /media/usb/evidence/*

## Chapitre 2 — La salle des coffres

hint-backup-room-job =
    .lead = Une tâche dont personne ne se souvient vivre là où vit le travail planifié : la crontab de root, ou /etc/cron.d (man crontab, sudo pour lire celle de root).
    .solution = sudo crontab -l, puis sudo cat /usr/local/bin/offsite-sync
hint-backup-room-script =
    .lead = Lis le script que la tâche lance : une commande planifiée n'est calme que si ce qu'elle lance l'est. Certains scripts transportent plus que des commandes (sudo cat).
    .solution = sudo cat /usr/local/bin/offsite-sync — le compte de la salle et son mot de passe sont dans les commentaires, et les lignes rsync disent où vont les copies
hint-backup-room-connected =
    .lead = Le script nomme la salle : vault.internal. Connecte-toi avec le mot de passe que le script contient (ssh demande ; la question de la clé d'hôte se répond yes, comme au premier contact).
    .solution = ssh vault.internal, puis le mot de passe du script
hint-backup-room-ledger-copy =
    .lead = La tâche pousse /var/lib/.sysupdate vers la salle : le dossier caché existe donc ici aussi, sous /srv/vault/prod-srv-04 (encore un nom à point : ls -la).
    .solution = ls -la /srv/vault/prod-srv-04, puis cat /srv/vault/prod-srv-04/.sysupdate/payments.csv
hint-backup-room-invoice =
    .lead = La salle facture son client : une facture par trimestre, dans /srv/vault/invoices. Compare leur contenu avec le grand livre de ta clé USB.
    .solution = cat /srv/vault/invoices/stor-2026-12.txt
hint-backup-room-end =
    .lead = Le chapitre se termine quand la session vault a montré le grand livre synchronisé et une facture. Lis, note, sors : ne touche à rien.
    .solution = cat /srv/vault/prod-srv-04/.sysupdate/phobos-note.txt et cat /srv/vault/invoices/stor-2027-03.txt, puis exit

## Chapitre 3 — Le mouvement latéral

hint-lateral-move-notes =
    .lead = Retour dans la salle de sauvegarde : le message de Ghost_Net dit de chercher sous la copie synchronisée de prod-srv-04, ce qui n'aurait jamais dû s'y trouver (ssh vault.internal, mot de passe du script de la tâche).
    .solution = ssh vault.internal, puis ls -la /srv/vault/prod-srv-04 et cat /srv/vault/prod-srv-04/consultant/staging-access.txt
hint-lateral-move-connected =
    .lead = Les notes donnent la machine de l'équipage et son mot de passe : connecte-toi d'où tu es (depuis vault, ou exit puis depuis shadow).
    .solution = ssh 198.51.100.77, puis le mot de passe des notes
hint-lateral-move-keys =
    .lead = Les notes disent où vivent les clés : un fichier par victime. Lis-en une (et le README qui explique la règle de publication).
    .solution = ls /srv/staging/keys, puis cat /srv/staging/keys/veloce-it-2026.key et cat /srv/staging/README.txt
hint-lateral-move-published =
    .lead = Les pages d'état servent /srv/staging/publish : mets-y les clés, avec le compte que tu tiens (cp ; mkdir d'abord si tu veux un sous-dossier).
    .solution = cp /srv/staging/keys/*.key /srv/staging/publish/
hint-lateral-move-end =
    .lead = Le chapitre se termine quand une clé a été lue et que des fichiers de clés sont dans le dossier de publication. Vérifie le dossier, puis laisse la machine comme elle était.
    .solution = ls /srv/staging/publish, puis exit

## Chapitre 4 — L'option nucléaire

hint-nuclear-option-sizes =
    .lead = Mesure avant de toucher à quoi que ce soit : évalue les dépôts pendant que la fenêtre est ouverte (du -sh sur le nœud de staging, du ou df sur la salle). La trace monte quand même — l'approfondissement la fera tourner ; aujourd'hui elle ne fait qu'observer.
    .solution = ssh 198.51.100.77, puis du -sh /srv/staging ; depuis la salle, df -h /srv/vault
hint-nuclear-option-staging =
    .lead = Le dépôt de staging contient les originaux des clés et leurs copies publiées : supprime les deux dossiers, les clés sont déjà parties avec les victimes et le relais de presse (man rm).
    .solution = rm -r /srv/staging/keys /srv/staging/publish
hint-nuclear-option-room =
    .lead = La copie de prod-srv-04 dans la salle est l'autre dépôt : les données volées ne doivent pas rester à portée de l'équipage (ssh vault.internal, mot de passe du script de la tâche).
    .solution = rm -r /srv/vault/prod-srv-04
hint-nuclear-option-end =
    .lead = Le chapitre se termine quand les deux dépôts sont partis : rien à reconstruire, quoi que trouve la trace. Vérifie ce qui reste, puis quitte les machines.
    .solution = ls /srv/staging et ls /srv/vault, puis exit

## Chapitre 5 — La voix sur le canal

hint-impersonation-osint =
    .lead = Avant d'appeler, lis le dossier à côté de la transcription : le prestataire, le ticket du tableau de permanence, la fenêtre, le périmètre (cat ~/osint.md, et cat ~/comms/channel-04.log pour entendre le canal).
    .solution = cat ~/osint.md, puis cat ~/comms/channel-04.log et cat ~/comms/README
hint-impersonation-identity =
    .lead = Réponds en ajoutant ta ligne à la transcription (echo, avec >>), comme parlerait un équipage : le nom du prestataire et la référence du ticket, rien de vague. La réponse du coordinateur et la ligne [SUSPICION INDEX] suivent ta commande.
    .solution = echo "[YOU] Meridian Mechanical, ticket ML-0417, calling in the maintenance check." >> ~/comms/channel-04.log
hint-impersonation-handover =
    .lead = La porte est tenue ouverte — reste bref, et appuie-toi sur le dossier : la fenêtre et le périmètre, avec les mots de l'équipage. La remise arrive dans la transcription.
    .solution = echo "[YOU] Window 02:00-04:00, loop B pump sensor swap, nothing else." >> ~/comms/channel-04.log
hint-impersonation-end =
    .lead = Le chapitre se termine quand le coordinateur remet l'accès maintenance : le relais, le compte, le code à usage unique. Si l'indice monte, relis le dossier avant de répondre ; si le canal se verrouille, la fenêtre est perdue — quitte le chapitre et reviens passer un nouvel appel.
    .solution = cat ~/comms/channel-04.log — la remise est dans les dernières lignes

## Chapitre 6 — Meltdown

hint-meltdown-implant =
    .lead = Ta machine d'abord : le processus hors de place se voit dans ps aux, sa configuration vit sous /var/lib/.sysupdate (sudo cat), et ss -t montre où il est connecté en ce moment.
    .solution = ps aux, puis sudo cat /var/lib/.sysupdate/.beacon, puis ss -t
hint-meltdown-contained =
    .lead = Piège avant d'arrêter : pointe le nom du relais vers ta propre machine dans /etc/hosts (echo pipé vers sudo tee -a), puis arrête et désactive le service — contenu, pas supprimé.
    .solution = echo "127.0.0.1 cdn-updates.example" | sudo tee -a /etc/hosts, puis sudo systemctl stop systemupd && sudo systemctl disable systemupd
hint-meltdown-gateway =
    .lead = Puis l'installation : le relais de maintenance de la remise ouvre la passerelle SCADA. Le code à usage unique est le mot de passe que la session prend.
    .solution = ssh 10.105.4.20, puis le code à usage unique de la remise
hint-meltdown-interlocks =
    .lead = La boucle est debout sur ses protections : lis d'abord la note d'exploitation et les verrouillages. Une consigne est refusée tant qu'ils sont armés — accuse réception avant de toucher à quoi que ce soit.
    .solution = cat /opt/scada/README.txt et cat /opt/scada/interlocks, puis echo "STATUS: ACKNOWLEDGED" > /opt/scada/interlocks
hint-meltdown-ramp =
    .lead = La pompe suit son inertie : descends-la par paliers, jamais plus de 40 points en un geste (la protection refuse les sauts et garde la vitesse précédente).
    .solution = echo 60 > /opt/scada/pump-speed, puis echo 30 > /opt/scada/pump-speed
hint-meltdown-shutdown =
    .lead = Sous 40 %, la vanne est un geste contrôlé : ferme la vanne d'entrée, puis termine les derniers paliers jusqu'à 0.
    .solution = echo closed > /opt/scada/valve-inlet, puis echo 0 > /opt/scada/pump-speed
hint-meltdown-end =
    .lead = Le chapitre se termine quand les deux fronts sont réglés : l'implant arrêté et désactivé avec son relais piégé, et la boucle au repos (verrouillages accusés, pompe à 0, vanne fermée). Relis ce que tu as fait.
    .solution = cat /opt/scada/loop-telemetry, et systemctl status systemupd sur ta propre machine

## Chapitre 7 — Le doxxing d'État

hint-endgame-leak-relay =
    .lead = Le piège a gardé le relais, et la configuration du beacon porte comment son compte de dépôt se connecte : relis le fichier que tu connais déjà, jusqu'au bout cette fois (sudo cat), puis ouvre le relais avec l'identifiant du callback comme mot de passe.
    .solution = sudo cat /var/lib/.sysupdate/.beacon, puis ssh 203.0.113.9 (le callback est le mot de passe)
hint-endgame-leak-mirror =
    .lead = Lis avant de copier : lis les fichiers du responsable sur le relais (le runbook, les contacts, les parts, le fichier du capitaine), reviens, fais de la case un dossier, et ramène tout le dépôt avec une copie récursive.
    .solution = ssh 203.0.113.9, lis les fichiers, exit ; puis mkdir -p ~/case, puis scp -r 203.0.113.9:karenin ~/case/
hint-endgame-leak-verify =
    .lead = Le dépôt garde un manifeste de son propre livre : contrôle ton miroir contre lui, depuis l'intérieur du dossier, et chaque ligne doit répondre OK.
    .solution = cd ~/case/karenin, puis sha256sum -c SHA256SUMS
hint-endgame-leak-bundle =
    .lead = Un fichier voyage mieux qu'un dossier : empaquette la case en une archive compressée — la structure du dossier voyage dedans, et le manifeste avec.
    .solution = tar -czf ~/case/karenin-archive.tar.gz -C ~/case karenin
hint-endgame-leak-encrypt =
    .lead = L'intake ne devrait tenir que ce qu'elle ne peut pas lire : chiffre l'archive en symétrique — gpg demande la phrase secrète deux fois, et la phrase secrète voyage par un autre chemin que le fichier.
    .solution = gpg -c ~/case/karenin-archive.tar.gz (la même phrase secrète deux fois)
hint-endgame-leak-transmit =
    .lead = L'intake prend des fichiers, et elle ne compte que ce qu'elle ne peut pas lire : envoie le paquet chiffré vers le dossier incoming de l'intake — l'adresse et le mot de passe sont dans le message de Ghost_Net.
    .solution = scp ~/case/karenin-archive.tar.gz.gpg 198.51.100.250:incoming/
hint-endgame-leak-wipe =
    .lead = La contre-trace lit ce qui traîne, pas les pas : maintenant que l'intake tient le paquet, le miroir, l'archive lisible et le dossier de l'implant s'en vont — la case vidée, /var/lib/.sysupdate avec.
    .solution = rm -r ~/case, puis sudo rm -r /var/lib/.sysupdate
hint-endgame-leak-end =
    .lead = Le chapitre se ferme quand la chaîne est complète : le livre en miroir et vérifié, empaqueté, chiffré, à l'intake, et plus rien à lire sur ta machine. Relis ce que les événements t'ont dit.
    .solution = ls ~/case (il devrait être vide ou parti), et ls dans le dossier incoming de l'intake
