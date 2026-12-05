### Story "Blue Team", chapter Hardening: incident response on a machine that
### was attacked. The attacker is fictitious; the logs, tools and paths are
### those of a real Debian server.

chapter-blue-team-hardening = Hardening
    .summary = Install the pending updates, close root's SSH access, run the scan again, and write the hardening report.

## Chapter 4: Hardening
blue-team-hardening-welcome-txt = 
  =================================================================================
  BLUE TEAM OPERATION - SYSTEM HARDENING
  =================================================================================
  
  Now that the immediate threat has been contained, you need to harden the
  system to prevent future attacks.
  
  Hardening steps:
  1. Update all installed packages
  2. Configure SSH securely
  3. Configure firewall rules
  4. Enable automatic security updates
  5. Run a final scan to verify the system is secure
  
  =================================================================================

blue-team-hardening = Hardening
    .summary = Harden the system by updating packages, configuring secure settings, and verifying the system is protected against future attacks.

blue-team-hardening-welcome = 
  You are in the hardening phase. Your objective is to secure the system
  against future attacks.
  
  Steps:
  1. Update all packages: sudo apt update && sudo apt upgrade
  2. Configure SSH to disable root login
  3. Configure firewall to allow only necessary ports
  4. Enable fail2ban for SSH protection
  5. Run rkhunter again to verify the system is clean
  6. Document your hardening steps

blue-team-hardening-hint-1 = Update packages: sudo apt update && sudo apt upgrade

blue-team-hardening-hint-2 = Configure SSH: sudo nano /etc/ssh/sshd_config

blue-team-hardening-hint-3 = Configure firewall: sudo ufw allow 22,80,443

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
  
  Congratulations! You have completed the Blue Team incident response simulation.
  
  You should have:
  1. Updated all installed packages to their latest versions
  2. Configured SSH to disable root login
  3. Configured the firewall to allow only necessary ports (22, 80, 443)
  4. Enabled fail2ban for SSH protection
  5. Run a final rkhunter scan to verify the system is clean
  6. Documented all your hardening steps
  
  Key Lessons Learned:
  - Detection: Monitoring logs is essential for identifying attacks
  - Investigation: Tools like rkhunter help identify indicators of compromise
  - Containment: Quick action can prevent further damage
  - Hardening: Proactive security measures prevent future attacks
  
  The system should now be secure against the types of attacks that were
  used in the Red Team simulation.
  
  REMEMBER: Security is an ongoing process. Regular monitoring, updating,
  and testing are essential to maintain a secure environment.

blue-team-hardening-report-md = 
  # System Hardening Report
  
  ## Executive Summary
  
  System: blueshield.internal (192.0.2.32)
  Date: {{date}}
  Analyst: {{user}}
  
  Following a security incident, the system has been hardened to prevent
  future compromises. This report documents the hardening measures implemented.
  
  ## Hardening Measures
  
  ### Package Updates
  All installed packages have been updated to their latest secure versions:
  - nginx: Updated to 1.18.0-6
  - openssh-server: Updated to 8.9p1-3
  
  ### SSH Configuration
  - Root login disabled
  - Password authentication: [[configured/disabled]]
  - SSH protocol version: 2
  
  ### Firewall Configuration
  - UFW enabled
  - Allowed ports: 22 (SSH), 80 (HTTP), 443 (HTTPS)
  - Blocked IPs: 198.51.100.5
  
  ### Intrusion Prevention
  - fail2ban enabled for SSH protection
  - Automatic banning of brute force attempts
  
  ### Verification
  - RKHunter scan: All checks passed (0 warnings)
  - System logs: No suspicious activity detected
  
  ## Recommendations
  
  1. **Monitoring**: Implement continuous monitoring for suspicious activity
  2. **Backups**: Ensure regular backups are being performed
  3. **Testing**: Conduct regular penetration tests to identify vulnerabilities
  4. **Training**: Provide security awareness training for all users
  5. **Incident Response**: Document and test incident response procedures
  
  ## Conclusion
  
  The system has been successfully hardened against the types of attacks
  that were identified during the security incident. However, security is
  an ongoing process that requires continuous monitoring and updating.
  
  Regular security audits and penetration tests are recommended to maintain
  the security posture of the system.

blue-team-hardening-event-update = The pending updates are installed.

blue-team-hardening-event-configure = sshd no longer accepts root logins.

blue-team-hardening-event-verify = The final scan is clean.

blue-team-hardening-event-document = Your hardening report is written.
