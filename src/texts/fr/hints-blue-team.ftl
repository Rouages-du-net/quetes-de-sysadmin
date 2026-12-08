### Histoire Équipe Bleue - Indices (un message par étape, avec son amorce et sa solution)

hint-blue-team-detection-check-logs =
    .lead = Chaque service écrit où il veut : l'application du portail journalise dans /var/log/redfort-app/. Les traces de l'exercice y sont.
    .solution = cat /var/log/redfort-app/access.log

hint-blue-team-detection-identify-threats =
    .lead = Chaque ligne commence par l'adresse source. Une adresse a tout fait : les sondes, la connexion qui échoue, l'exploit. Écrivez-la dans incident-log.md.
    .solution = grep 192.0.2.36 /var/log/redfort-app/access.log, puis nano incident-log.md

hint-blue-team-detection-document =
    .lead = L'agent utilisateur de la dernière ligne nomme l'outil qui est entré. Son nom a sa place dans le journal aussi.
    .solution = grep -i metasploit /var/log/redfort-app/access.log, puis nano incident-log.md

hint-blue-team-detection-end =
    .lead = Le but vérifie incident-log.md : il doit nommer l'adresse source (192.0.2.36) et l'outil (Metasploit).
    .solution = nano incident-log.md

hint-blue-team-investigation-run-scan =
    .lead = rkhunter vérifie la configuration et les fichiers de la machine à la recherche d'indicateurs connus. Réservé à root, et --check lance tout.
    .solution = sudo rkhunter --check

hint-blue-team-investigation-analyze-results =
    .lead = Le scan nomme un fichier caché dans /tmp et la configuration SSH. Regardez-les par vous-même.
    .solution = ls -la /tmp/, puis grep PermitRootLogin /etc/ssh/sshd_config

hint-blue-team-investigation-document =
    .lead = scan-results.md est fait pour l'investigation : chaque avertissement, chaque élément suspect, ce qu'il signifie.
    .solution = nano scan-results.md

hint-blue-team-investigation-end =
    .lead = Le but vérifie que rkhunter a tourné et que scan-results.md contient votre analyse.
    .solution = sudo rkhunter --check, puis nano scan-results.md

hint-blue-team-containment-isolate =
    .lead = ufw active le pare-feu (il est installé, mais inactif) ; une règle deny coupe l'adresse source.
    .solution = sudo ufw enable, puis sudo ufw deny from 192.0.2.36

hint-blue-team-containment-remove-threats =
    .lead = Le fichier planté dans /tmp — /tmp/.portal-updates — est le point d'appui de l'exercice. Il doit partir.
    .solution = sudo rm /tmp/.portal-updates

hint-blue-team-containment-document =
    .lead = containment-steps.md : ce que vous avez bloqué, ce que vous avez supprimé, dans quel ordre.
    .solution = nano containment-steps.md

hint-blue-team-containment-end =
    .lead = Le but vérifie que le pare-feu est actif et que le fichier planté a disparu.
    .solution = sudo ufw enable, puis sudo rm /tmp/.portal-updates

hint-blue-team-hardening-update =
    .lead = Les mises à jour de sécurité en attente passent d'abord : apt update, puis apt upgrade.
    .solution = sudo apt update && sudo apt upgrade

hint-blue-team-hardening-configure =
    .lead = /etc/ssh/sshd_config autorise encore les connexions root (PermitRootLogin yes). Passez-le à no.
    .solution = sudo nano /etc/ssh/sshd_config

hint-blue-team-hardening-verify =
    .lead = rkhunter --check encore : le fichier planté parti et les connexions root fermées, les avertissements partent aussi.
    .solution = sudo rkhunter --check

hint-blue-team-hardening-document =
    .lead = hardening-report.md : ce qui a été mis à jour, ce qui a changé dans sshd_config, ce que dit le scan final.
    .solution = nano hardening-report.md

hint-blue-team-hardening-end =
    .lead = Le but vérifie sshd_config (pas de connexion root) et le rapport que vous avez écrit.
    .solution = sudo nano /etc/ssh/sshd_config, puis nano hardening-report.md

hint-blue-team-detection-survey =
    .lead = Avant de chercher, connaissez la machine que vous défendez : ss liste, telle que la machine la voit, ce qui est en écoute et sur quel port.
    .solution = sudo ss -tlnp

hint-blue-team-investigation-persistence =
    .lead = La persistance se cache dans les tâches planifiées de la machine. rkhunter ne lit pas /etc/cron.d — regardez-y vous-même.
    .solution = ls -la /etc/cron.d/

hint-blue-team-containment-preserve =
    .lead = L'horloge des preuves : copiez le fichier planté et consignez sa somme de contrôle AVANT de le retirer — une fois parti, plus rien ne peut dire ce qu'il était.
    .solution = cp /tmp/.portal-updates portal-updates-evidence, puis sha256sum portal-updates-evidence, puis nano containment-steps.md

hint-blue-team-recovery-timeline =
    .lead = La chronologie vient des sources : le journal de l'application donne le quand ; la tâche cron donne ce qui est resté. Lisez la tâche pour savoir ce qu'elle ferait.
    .solution = cat /var/log/redfort-app/access.log, puis ls -la /etc/cron.d/ et cat /etc/cron.d/portal-updates, puis nano timeline.md

hint-blue-team-recovery-eradicate =
    .lead = Le confinement a retiré le fichier planté ; la tâche cron le replanterait. L'éradication retire le mécanisme, pas le symptôme.
    .solution = sudo rm /etc/cron.d/portal-updates

hint-blue-team-recovery-recover =
    .lead = La récupération se vérifie, elle ne se suppose pas : les services répondent à ss en personne, et systemd les a actifs.
    .solution = sudo ss -tlnp

hint-blue-team-recovery-verify =
    .lead = L'incident se clôt sur l'étape de vérification : un dernier scan, propre, sur la machine débarrassée de la persistance.
    .solution = sudo rkhunter --check

hint-blue-team-recovery-document =
    .lead = Le rapport a besoin d'une structure qu'une passation peut utiliser : des sections, les constats classés (1., 2., ...), et les preuves nommées par leur chemin.
    .solution = nano recovery-report.md

hint-blue-team-recovery-end =
    .lead = Le but vérifie trois choses, sur l'état : la tâche cron partie, le dernier scan propre, et le rapport structuré avec les preuves nommées.
    .solution = sudo rm /etc/cron.d/portal-updates, sudo rkhunter --check, puis nano recovery-report.md
