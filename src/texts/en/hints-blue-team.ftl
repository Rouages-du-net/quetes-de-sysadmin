### Blue Team Story - Hints (one message per step, with its lead and its solution)

hint-blue-team-detection-check-logs =
    .lead = The authentication log and the system log are in /var/log. The failed passwords come from one address.
    .solution = cat /var/log/auth.log

hint-blue-team-detection-identify-threats =
    .lead = The same address tried three accounts, then got in. Write the address in incident-log.md.
    .solution = grep "Failed password" /var/log/auth.log, then nano incident-log.md

hint-blue-team-detection-document =
    .lead = One login succeeded for an account nobody uses. Its name belongs in the log too.
    .solution = grep Accepted /var/log/auth.log, then nano incident-log.md

hint-blue-team-detection-end =
    .lead = The goal checks incident-log.md: it must name the attacker's address and the account that got in.
    .solution = nano incident-log.md

hint-blue-team-investigation-run-scan =
    .lead = rkhunter checks the system for known indicators. Reserved for root, and --check runs everything.
    .solution = sudo rkhunter --check

hint-blue-team-investigation-analyze-results =
    .lead = The scan names a hidden file in /tmp and a strange account. Look at them with your own eyes.
    .solution = ls -la /tmp/, then grep hacker /etc/passwd

hint-blue-team-investigation-document =
    .lead = scan-results.md is for the investigation: each warning, each suspicious item, what it means.
    .solution = nano scan-results.md

hint-blue-team-investigation-end =
    .lead = The goal checks that rkhunter ran and that scan-results.md holds your analysis.
    .solution = sudo rkhunter --check, then nano scan-results.md

hint-blue-team-containment-isolate =
    .lead = ufw enables the firewall; a deny rule cuts the attacker's address off.
    .solution = sudo ufw enable, then sudo ufw deny from 198.51.100.5

hint-blue-team-containment-remove-threats =
    .lead = The hacker account, the hidden file in /tmp and the malicious script must all go.
    .solution = sudo userdel hacker, then sudo rm /tmp/.hacker /tmp/.malicious_script.sh

hint-blue-team-containment-document =
    .lead = containment-steps.md: what you blocked, what you deleted, in what order.
    .solution = nano containment-steps.md

hint-blue-team-containment-end =
    .lead = The goal checks that the firewall is on and that the account and the files are gone.
    .solution = sudo ufw enable, then sudo userdel hacker and sudo rm /tmp/.hacker /tmp/.malicious_script.sh

hint-blue-team-hardening-update =
    .lead = The pending security updates go first: apt update, then apt upgrade.
    .solution = sudo apt update && sudo apt upgrade

hint-blue-team-hardening-configure =
    .lead = /etc/ssh/sshd_config still allows root logins (PermitRootLogin yes). Set it to no.
    .solution = sudo nano /etc/ssh/sshd_config

hint-blue-team-hardening-verify =
    .lead = rkhunter --check again: with the account and the files gone, the warnings are gone too.
    .solution = sudo rkhunter --check

hint-blue-team-hardening-document =
    .lead = hardening-report.md: what was updated, what was changed in sshd_config, what the final scan says.
    .solution = nano hardening-report.md

hint-blue-team-hardening-end =
    .lead = The goal checks sshd_config (no root login) and the report you wrote.
    .solution = sudo nano /etc/ssh/sshd_config, then nano hardening-report.md
