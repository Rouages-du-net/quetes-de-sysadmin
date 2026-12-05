### Story "Blue Team", chapter Containment: incident response on a machine that
### was attacked. The attacker is fictitious; the logs, tools and paths are
### those of a real Debian server.

chapter-blue-team-containment = Containment
    .summary = Close the door with the firewall, remove the intruder's account and files, and write the containment steps.

## Chapter 3: Containment
blue-team-containment-welcome-txt = 
  =================================================================================
  BLUE TEAM OPERATION - THREAT CONTAINMENT
  =================================================================================
  
  The investigation has confirmed that blueshield.internal has been compromised.
  Your priority now is to contain the threat and prevent further damage.
  
  Containment steps:
  1. Isolate the compromised system from the network
  2. Remove the attacker's access
  3. Stop malicious processes
  4. Remove malicious files
  5. Verify the system is no longer compromised
  
  Use ufw and fail2ban to help contain the threat.
  
  =================================================================================

blue-team-containment = Containment
    .summary = Contain the threat by isolating the compromised system, removing attacker access, and stopping malicious processes.

blue-team-containment-welcome = 
  You are in the containment phase. Your objective is to stop the attack
  and prevent further damage to the system.
  
  Steps:
  1. Enable the firewall: sudo ufw enable
  2. Block the attacker's IP: sudo ufw deny from 198.51.100.5
  3. Enable fail2ban: sudo systemctl enable --now fail2ban
  4. Remove the hacker user account: sudo userdel hacker
  5. Remove suspicious files from /tmp/
  6. Document your containment actions

blue-team-containment-hint-1 = Enable firewall: sudo ufw enable

blue-team-containment-hint-2 = Block attacker IP: sudo ufw deny from 198.51.100.5

blue-team-containment-hint-3 = Enable fail2ban: sudo systemctl enable --now fail2ban

blue-team-containment-hint-4 = Remove hacker account: sudo userdel hacker

blue-team-containment-step-welcome = Welcome to containment phase

blue-team-containment-step-isolate = Isolate the compromised system

blue-team-containment-step-remove-threats = Remove attacker access and malicious files

blue-team-containment-step-verify = Verify the system is contained

blue-team-containment-step-document = Document containment actions

blue-team-containment-step-end = Containment complete

blue-team-containment-step-welcome-ok = Containment phase started.

blue-team-containment-step-isolate-ok = You have isolated the system.

blue-team-containment-step-remove-threats-ok = You have removed threats.

blue-team-containment-step-verify-ok = You have verified containment.

blue-team-containment-step-document-ok = You have documented your actions.

blue-team-containment-step-end-ok = Containment complete!

blue-team-containment-debrief = 
  Containment Phase Complete
  ============================
  
  You have successfully completed the containment phase. You should have:
  
  1. Enabled the firewall (ufw)
  2. Blocked the attacker's IP address (198.51.100.5)
  3. Enabled fail2ban to prevent brute force attacks
  4. Removed the hacker user account
  5. Removed suspicious files from /tmp/
  6. Documented your containment actions
  
  These steps have contained the immediate threat and prevented the attacker
  from causing further damage. However, the system is still vulnerable to
  similar attacks in the future.
  
  In the next phase, you will harden the system to prevent future compromises.

blue-team-containment-steps-md = 
  # Containment Steps
  
  ## Immediate Actions
  - Date: {{date}}
  - Analyst: {{user}}
  - System: blueshield.internal (192.0.2.32)
  
  ## Actions Taken
  
  ### Network Isolation      [[Document network isolation steps]]
  ### Access Removal      [[Document steps to remove attacker access]]
  ### Malware Removal      [[Document steps to remove malicious files and processes]]
  ## Verification    [[Document verification that the system is contained]]

blue-team-containment-event-isolate = The firewall is on. The attacker's address is cut off.

blue-team-containment-event-remove-threats = The intruder's account and files are gone.

blue-team-containment-event-document = Your containment steps are written down.
