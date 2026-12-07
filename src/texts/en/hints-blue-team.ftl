### Blue Team Story - Hints (one message per step, with its lead and its solution)

hint-blue-team-detection-check-logs =
    .lead = Each service writes where it wants: the portal application logs in /var/log/redfort-app/. The exercise's traces are there.
    .solution = cat /var/log/redfort-app/access.log

hint-blue-team-detection-identify-threats =
    .lead = Every line starts with the source address. One address did all of it: the probes, the failed login, the exploit. Write it in incident-log.md.
    .solution = grep 192.0.2.36 /var/log/redfort-app/access.log, then nano incident-log.md

hint-blue-team-detection-document =
    .lead = The last line's user agent names the tool that got in. Its name belongs in the log too.
    .solution = grep -i metasploit /var/log/redfort-app/access.log, then nano incident-log.md

hint-blue-team-detection-end =
    .lead = The goal checks incident-log.md: it must name the source address (192.0.2.36) and the tool (Metasploit).
    .solution = nano incident-log.md

hint-blue-team-investigation-run-scan =
    .lead = rkhunter checks the machine's configuration and files for known indicators. Reserved for root, and --check runs everything.
    .solution = sudo rkhunter --check

hint-blue-team-investigation-analyze-results =
    .lead = The scan names a hidden file in /tmp and the SSH configuration. Look at them with your own eyes.
    .solution = ls -la /tmp/, then grep PermitRootLogin /etc/ssh/sshd_config

hint-blue-team-investigation-document =
    .lead = scan-results.md is for the investigation: each warning, each suspicious item, what it means.
    .solution = nano scan-results.md

hint-blue-team-investigation-end =
    .lead = The goal checks that rkhunter ran and that scan-results.md holds your analysis.
    .solution = sudo rkhunter --check, then nano scan-results.md

hint-blue-team-containment-isolate =
    .lead = ufw enables the firewall (it is installed, but inactive); a deny rule cuts the source address off.
    .solution = sudo ufw enable, then sudo ufw deny from 192.0.2.36

hint-blue-team-containment-remove-threats =
    .lead = The planted file in /tmp — /tmp/.portal-updates — is the exercise's foothold. It must go.
    .solution = sudo rm /tmp/.portal-updates

hint-blue-team-containment-document =
    .lead = containment-steps.md: what you blocked, what you deleted, in what order.
    .solution = nano containment-steps.md

hint-blue-team-containment-end =
    .lead = The goal checks that the firewall is on and that the planted file is gone.
    .solution = sudo ufw enable, then sudo rm /tmp/.portal-updates

hint-blue-team-hardening-update =
    .lead = The pending security updates go first: apt update, then apt upgrade.
    .solution = sudo apt update && sudo apt upgrade

hint-blue-team-hardening-configure =
    .lead = /etc/ssh/sshd_config still allows root logins (PermitRootLogin yes). Set it to no.
    .solution = sudo nano /etc/ssh/sshd_config

hint-blue-team-hardening-verify =
    .lead = rkhunter --check again: with the planted file gone and root logins closed, the warnings are gone too.
    .solution = sudo rkhunter --check

hint-blue-team-hardening-document =
    .lead = hardening-report.md: what was updated, what was changed in sshd_config, what the final scan says.
    .solution = nano hardening-report.md

hint-blue-team-hardening-end =
    .lead = The goal checks sshd_config (no root login) and the report you wrote.
    .solution = sudo nano /etc/ssh/sshd_config, then nano hardening-report.md
