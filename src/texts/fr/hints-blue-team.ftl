### Équipe Bleue - Indices : un message par étape, avec sa piste et sa
### solution (voir src/engine/hints.ts).

hint-blue-team-detection-check-logs =
    .lead = Le journal d'authentification et le journal système sont dans /var/log. Les mots de passe refusés viennent d'une seule adresse.
    .solution = cat /var/log/auth.log

hint-blue-team-detection-identify-threats =
    .lead = La même adresse a essayé trois comptes, puis est entrée. Écris l'adresse dans incident-log.md.
    .solution = grep "Failed password" /var/log/auth.log, puis nano incident-log.md

hint-blue-team-detection-document =
    .lead = Une connexion a réussi sur un compte que personne n'utilise. Son nom a sa place dans le journal aussi.
    .solution = grep Accepted /var/log/auth.log, puis nano incident-log.md

hint-blue-team-detection-end =
    .lead = Le but vérifie incident-log.md : il doit nommer l'adresse de l'attaquant et le compte par lequel il est entré.
    .solution = nano incident-log.md

hint-blue-team-investigation-run-scan =
    .lead = rkhunter vérifie le système à la recherche d'indicateurs connus. Réservé à root, et --check lance tout.
    .solution = sudo rkhunter --check

hint-blue-team-investigation-analyze-results =
    .lead = Le scan nomme un fichier caché dans /tmp et un compte étrange. Regarde-les de tes propres yeux.
    .solution = ls -la /tmp/, puis grep hacker /etc/passwd

hint-blue-team-investigation-document =
    .lead = scan-results.md recueille l'enquête : chaque alerte, chaque élément suspect, ce qu'il veut dire.
    .solution = nano scan-results.md

hint-blue-team-investigation-end =
    .lead = Le but vérifie que rkhunter a tourné et que scan-results.md porte ton analyse.
    .solution = sudo rkhunter --check, puis nano scan-results.md

hint-blue-team-containment-isolate =
    .lead = ufw active le pare-feu ; une règle deny coupe l'adresse de l'attaquant.
    .solution = sudo ufw enable, puis sudo ufw deny from 198.51.100.5

hint-blue-team-containment-remove-threats =
    .lead = Le compte hacker, le fichier caché dans /tmp et le script malveillant doivent tous partir.
    .solution = sudo userdel hacker, puis sudo rm /tmp/.hacker /tmp/.malicious_script.sh

hint-blue-team-containment-document =
    .lead = containment-steps.md : ce que tu as bloqué, ce que tu as supprimé, et dans quel ordre.
    .solution = nano containment-steps.md

hint-blue-team-containment-end =
    .lead = Le but vérifie que le pare-feu est actif et que le compte et les fichiers sont partis.
    .solution = sudo ufw enable, puis sudo userdel hacker et sudo rm /tmp/.hacker /tmp/.malicious_script.sh

hint-blue-team-hardening-update =
    .lead = Les mises à jour de sécurité en attente passent d'abord : apt update, puis apt upgrade.
    .solution = sudo apt update && sudo apt upgrade

hint-blue-team-hardening-configure =
    .lead = /etc/ssh/sshd_config autorise encore les connexions root (PermitRootLogin yes). Passe-le à no.
    .solution = sudo nano /etc/ssh/sshd_config

hint-blue-team-hardening-verify =
    .lead = rkhunter --check encore : le compte et les fichiers partis, les alertes sont parties aussi.
    .solution = sudo rkhunter --check

hint-blue-team-hardening-document =
    .lead = hardening-report.md : ce qui a été mis à jour, ce qui a changé dans sshd_config, ce que dit le scan final.
    .solution = nano hardening-report.md

hint-blue-team-hardening-end =
    .lead = Le but vérifie sshd_config (plus de connexion root) et le rapport que tu as écrit.
    .solution = sudo nano /etc/ssh/sshd_config, puis nano hardening-report.md
