### Story "Blue Team", chapter Hardening: incident response on the machine the
### Red Team exercise left. The checks read the machine's real configuration:
### sshd_config really says what rkhunter will report.

chapter-blue-team-hardening = Hardening
    .summary = Install the pending updates, close root's SSH access, run the scan again, and write the hardening report.

## Chapter 4: Hardening
blue-team-hardening-welcome-txt =
  =================================================================================
  BLUE TEAM OPERATION - SYSTEM HARDENING
  =================================================================================

  Now that the immediate threat has been contained, you need to harden
  redfort.internal against future attacks.

  Hardening steps:
  1. Install the pending security updates
  2. Configure SSH securely (no root logins)
  3. Keep the firewall up
  4. Run a final scan to verify the machine is clean

  =================================================================================

blue-team-hardening = Hardening
    .summary = Harden the machine by updating packages, configuring secure settings, and verifying the machine is protected against future attacks.

blue-team-hardening-welcome =
  You are in the hardening phase. Your objective is to secure redfort.internal
  against a repeat of the exercise.

  Steps:
  1. Install the updates: sudo apt update && sudo apt upgrade
  2. Configure SSH to disable root login: /etc/ssh/sshd_config
  3. Run rkhunter again to verify the machine is clean
  4. Document your hardening steps in hardening-report.md

blue-team-hardening-hint-1 = Update packages: sudo apt update && sudo apt upgrade

blue-team-hardening-hint-2 = Configure SSH: sudo nano /etc/ssh/sshd_config

blue-team-hardening-hint-3 = Check the firewall is still on: sudo ufw status

blue-team-hardening-hint-4 = Run final scan: sudo rkhunter --check

blue-team-hardening-step-welcome = Welcome to hardening phase

blue-team-hardening-step-update = Update system packages

blue-team-hardening-step-configure = Configure secure settings

blue-team-hardening-step-verify = Verify system is secure

blue-team-hardening-step-document = Document hardening steps

blue-team-hardening-step-end = Hardening complete

blue-team-hardening-step-welcome-ok = Hardening phase started.

blue-team-hardening-step-update-ok = You have updated the packages.

blue-team-hardening-step-configure-ok = You have configured secure settings.

blue-team-hardening-step-verify-ok = You have verified the system is secure.

blue-team-hardening-step-document-ok = You have documented your steps.

blue-team-hardening-step-end-ok = Hardening complete!

blue-team-hardening-debrief =
  Hardening Phase Complete
  ========================

  Congratulations! You have completed the Blue Team incident response drill.

  You should have:
  1. Installed the pending security updates (openssl)
  2. Configured SSH to disable root login (PermitRootLogin no)
  3. Left the firewall up (ufw, 192.0.2.36 denied)
  4. Run a final rkhunter scan to verify the machine is clean
  5. Documented all your hardening steps

  Key Lessons Learned:
  - Detection: know where each service writes its logs
  - Investigation: tools like rkhunter confirm what the logs suggest;
    confirm each warning with your own eyes
  - Containment: firewall first, then remove what the intruder planted
  - Hardening: the flaw that let the exercise in is still in the
    application's login — parameterized queries are the real fix, and a
    follow-up with the Red Team is how you verify it

  The machine should now be secure against the paths the exercise used.

  REMEMBER: Security is an ongoing process. Regular monitoring, updating,
  and testing are essential to maintain a secure environment.

blue-team-hardening-report-md =
  # System Hardening Report

  ## Executive Summary

  System: redfort.internal (192.0.2.29)
  Date: {{date}}
  Analyst: {{user}}

  Following the incident response drill, the machine has been hardened to
  prevent future compromises. This report documents the hardening measures
  implemented.

  ## Hardening Measures

  ### Package Updates
  All pending updates have been installed:
  - openssl: Updated to 3.0.0-1

  ### SSH Configuration
  - Root login disabled (PermitRootLogin no)

  ### Firewall Configuration
  - UFW enabled
  - Blocked IPs: 192.0.2.36 (the exercise desk)

  ### Verification
  - RKHunter scan: All checks passed (0 warnings)
  - The planted file is removed from /tmp

  ## Recommendations

  1. **Application**: fix the login's SQL concatenation with parameterized
     queries (the flaw the exercise exploited)
  2. **Backups**: the snapshot in the web root must move out of it — it
     gave the exercise its source and its credentials
  3. **Testing**: schedule regular authorized exercises like this one, and
     have the Blue Team read their traces
  4. **Incident Response**: document and test incident response procedures

  ## Conclusion

  The machine has been hardened against the paths the exercise used.
  However, security is an ongoing process that requires continuous
  monitoring and updating.

  Regular security audits and penetration tests are recommended to maintain
  the security posture of the system.

blue-team-hardening-event-update = The pending updates are installed.

blue-team-hardening-event-configure = sshd no longer accepts root logins.

blue-team-hardening-event-verify = The final scan is clean.

blue-team-hardening-event-document = Your hardening report is written.
