### Story "Red Team", chapter Reconnaissance: an authorized penetration test on an
### isolated lab machine. All CVEs are fictitious (CVE-2099-NNNN); package
### names, commands and paths are not translated.

chapter-red-team-recon = Reconnaissance
    .summary = Read the letter of engagement, scan the target with nmap, and keep a written trace of the scan.

## Chapter 1: Reconnaissance
red-team-welcome-txt = 
  =================================================================================
  RED TEAM OPERATION - AUTHORIZED PENETRATION TEST
  =================================================================================

  Mission: Perform an authorized penetration test against the target system.
  
  SCOPE: redfort.internal (192.0.2.29) ONLY
  
  IMPORTANT: This is a SIMULATED authorized test. Real-world offensive actions
  without proper authorization are ILLEGAL and UNETHICAL.
  
  Your objective: Perform reconnaissance on the target system to identify
  open ports, running services, and their versions.
  
  Available tools: nmap, ss, curl
  
  Start by reading the scope document: cat scope.txt
  
  =================================================================================

red-team-scope-txt = 
  PENETRATION TEST - LETTER OF ENGAGEMENT
  =========================================
  
  Client: Security Training Organization
  Target: redfort.internal (192.0.2.29)
  Date: 2027-01-15
  
  AUTHORIZED ACTIVITIES:
  - Network scanning (nmap)
  - Service enumeration
  - Vulnerability research
  - Exploitation of identified vulnerabilities (simulated)
  
  SCOPE LIMITATIONS:
  - ONLY target redfort.internal (192.0.2.29)
  - Do NOT scan or attack any other systems
  - Do NOT perform denial of service attacks
  - All CVEs used are FICTITIOUS (CVE-2099-NNNN)
  
  LEGAL FRAMEWORK:
  This test is conducted under written authorization from the system owner.
  All actions are for educational purposes only in a simulated environment.
  
  REPORTING:
  Document all findings in notes.md
  
  =========================================

red-team-recon = Reconnaissance
    .summary = Scan the target system to identify open ports and running services. Use nmap to perform a comprehensive scan.

red-team-recon-welcome = 
  You are the penetration tester. Your first task is to perform reconnaissance
  on the target system.
  
  Use nmap to scan redfort.internal and identify:
  - Open ports
  - Running services
  - Service versions
  
  Save your scan results to a file for later analysis.

red-team-recon-hint-1 = Use nmap to scan the target: nmap redfort.internal

red-team-recon-hint-2 = Use nmap with version detection: nmap -sV redfort.internal

red-team-recon-hint-3 = Save the results to a file: nmap -sV -oN scan-results.txt redfort.internal

red-team-recon-step-letter = Read the scope document

red-team-recon-step-scan = Perform nmap scan on the target

red-team-recon-step-trace = Save scan results to a file

red-team-recon-step-end = Document findings in notes.md

red-team-recon-step-letter-ok = You have read the scope document.

red-team-recon-step-scan-ok = You have performed a scan on the target.

red-team-recon-step-trace-ok = You have saved scan results.

red-team-recon-step-end-ok = Reconnaissance complete!

red-team-recon-debrief = 
  Reconnaissance Phase Complete
  ==============================
  
  You have successfully completed the reconnaissance phase. You should have:
  
  1. Read the letter of engagement (scope.txt)
  2. Performed an nmap scan on redfort.internal
  3. Identified open ports and services
  4. Saved your scan results
  
  Key findings from a proper scan should include:
  - Port 22: OpenSSH 8.9
  - Port 80: Apache 2.4.53
  - Port 443: Apache 2.4.53 (HTTPS)
  - Port 445: Samba 4.15.0
  
  These services will be your targets for vulnerability research in the
  next phase.
  
  Remember: Always document your findings and stay within the authorized scope.

## Common Messages
red-team-notes-md = 
  # Penetration Test Notes
  
  ## Reconnaissance
  - Target: redfort.internal (192.0.2.29)
  - Date: {{date}}
  
  ## Scan Results      [[Add your nmap scan results here]]
  ## Vulnerabilities Found      [[Add vulnerabilities identified with searchsploit]]
  ## Exploitation      [[Document exploitation steps and results]]
  ## Recommendations    [[List remediation recommendations]]

red-team-scan-results-txt = 
  # Nmap Scan Results
  
  Nmap scan report for redfort.internal
  Host is up (0.50s latency).
  
  PORT    STATE SERVICE     VERSION
  22/tcp  open  ssh         OpenSSH 8.9
  80/tcp  open  http        Apache 2.4.53
  443/tcp open  ssl/http    Apache 2.4.53
  445/tcp open  netbios-ssn Samba 4.15.0
  
  Service detection performed. Please report any incorrect results.

## Event messages
red-team-recon-event-letter = You have read the letter of engagement. Stay inside the scope it grants.

red-team-recon-event-scan = A scan probed the target. Keep a record of it with -oN.

red-team-recon-event-trace = Your record of the scan is in place.
