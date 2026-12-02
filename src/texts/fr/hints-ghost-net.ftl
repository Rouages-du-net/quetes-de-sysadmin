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
