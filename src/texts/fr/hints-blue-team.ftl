### Équipe Bleue - Indices

## Chapitre 1 : Détection

hints-blue-team-detection-1 = Vérifiez les journaux d'authentification : cat /var/log/auth.log
hints-blue-team-detection-2 = Vérifiez les journaux système : cat /var/log/syslog
hints-blue-team-detection-3 = Recherchez les tentatives de mot de passe échouées : grep "Failed password" /var/log/auth.log
hints-blue-team-detection-4 = Recherchez les connexions réussies : grep "Accepted password" /var/log/auth.log
hints-blue-team-detection-5 = Recherchez les IP suspectes : grep "198.51.100.5" /var/log/auth.log

## Chapitre 2 : Investigation

hints-blue-team-investigation-1 = Exécutez l'analyse rkhunter : sudo rkhunter --check
hints-blue-team-investigation-2 = Vérifiez les fichiers suspects dans /tmp : ls -la /tmp/
hints-blue-team-investigation-3 = Vérifiez les utilisateurs suspects : grep hacker /etc/passwd
hints-blue-team-investigation-4 = Vérifiez les processus suspects : ps aux | grep malicious
hints-blue-team-investigation-5 = Vérifiez les ports d'écoute suspects : ss -tlnp

## Chapitre 3 : Endiguement

hints-blue-team-containment-1 = Activez le pare-feu : sudo ufw enable
hints-blue-team-containment-2 = Bloquez l'IP de l'attaquant : sudo ufw deny from 198.51.100.5
hints-blue-team-containment-3 = Activez fail2ban : sudo systemctl enable --now fail2ban
hints-blue-team-containment-4 = Supprimez l'utilisateur hacker : sudo userdel hacker
ints-blue-team-containment-5 = Supprimez les fichiers suspects : sudo rm /tmp/.hacker /tmp/.malicious_script.sh

## Chapitre 4 : Renforcement

hints-blue-team-hardening-1 = Mettez à jour tous les paquets : sudo apt update && sudo apt upgrade
hints-blue-team-hardening-2 = Configurez SSH : sudo nano /etc/ssh/sshd_config
hints-blue-team-hardening-3 = Configurez les règles du pare-feu : sudo ufw allow 22,80,443
hints-blue-team-hardening-4 = Exécutez une analyse finale rkhunter : sudo rkhunter --check
hints-blue-team-hardening-5 = Vérifiez les mises à jour disponibles : sudo apt list --upgradable
