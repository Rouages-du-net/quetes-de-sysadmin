### Blue Team Story - Hints

## Chapter 1: Detection

hints-blue-team-detection-1 = Check authentication logs: cat /var/log/auth.log
hints-blue-team-detection-2 = Check system logs: cat /var/log/syslog
hints-blue-team-detection-3 = Search for failed password attempts: grep "Failed password" /var/log/auth.log
hints-blue-team-detection-4 = Search for successful logins: grep "Accepted password" /var/log/auth.log
hints-blue-team-detection-5 = Look for suspicious IPs: grep "198.51.100.5" /var/log/auth.log

## Chapter 2: Investigation

hints-blue-team-investigation-1 = Run rkhunter as root: sudo rkhunter --check
hints-blue-team-investigation-2 = Check for suspicious files in /tmp: ls -la /tmp/
hints-blue-team-investigation-3 = Check for suspicious users: grep hacker /etc/passwd
hints-blue-team-investigation-4 = Check for suspicious processes: ps aux | grep malicious
hints-blue-team-investigation-5 = Check for suspicious listening ports: ss -tlnp

## Chapter 3: Containment

hints-blue-team-containment-1 = Enable the firewall: sudo ufw enable
hints-blue-team-containment-2 = Block the attacker's IP: sudo ufw deny from 198.51.100.5
hints-blue-team-containment-3 = Enable fail2ban: sudo systemctl enable --now fail2ban
hints-blue-team-containment-4 = Remove the hacker user: sudo userdel hacker
ints-blue-team-containment-5 = Remove suspicious files: sudo rm /tmp/.hacker /tmp/.malicious_script.sh

## Chapter 4: Hardening

hints-blue-team-hardening-1 = Update all packages: sudo apt update && sudo apt upgrade
hints-blue-team-hardening-2 = Configure SSH: sudo nano /etc/ssh/sshd_config
hints-blue-team-hardening-3 = Configure firewall rules: sudo ufw allow 22,80,443
hints-blue-team-hardening-4 = Run a final rkhunter scan: sudo rkhunter --check
hints-blue-team-hardening-5 = Check for available updates: sudo apt list --upgradable
