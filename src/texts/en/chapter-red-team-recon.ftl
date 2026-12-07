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
  open ports, running services, and their versions. The target is a real
  machine on this network: every service answers for itself.
  
  Available tools: nmap, ss, curl, smbclient
  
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
  - Stay QUIET: this machine is watched. Loud scans (full port range,
    aggressive timing) fill its logs, and its defenders answer: the
    firewall comes up and your address is dropped.
  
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
  on the target system. redfort.internal is a real machine on this network:
  its web pages answer to curl, and its file shares to smbclient.
  
  Use nmap to scan redfort.internal and identify:
  - Open ports
  - Running services
  - Service versions
  
  Then enumerate what you found: fetch the web pages with curl, list the
  Samba shares with smbclient, and note what is exposed.
  
  Save your scan results to a file for later analysis.

red-team-recon-hint-1 = Use nmap to scan the target: nmap redfort.internal

red-team-recon-hint-2 = Use nmap with version detection: nmap -sV redfort.internal

red-team-recon-hint-3 = Save the results to a file: nmap -sV -oN scan-results.txt redfort.internal

red-team-recon-step-letter = Read the scope document

red-team-recon-step-scan = Perform nmap scan on the target

red-team-recon-step-trace = Save scan results to a file

red-team-recon-step-enumerate = Enumerate the services you found

red-team-recon-step-end = Document findings in notes.md

red-team-recon-step-letter-ok = You have read the scope document.

red-team-recon-step-scan-ok = You have performed a scan on the target.

red-team-recon-step-trace-ok = You have saved scan results.

red-team-recon-step-enumerate-ok = You have touched the services yourself: the web page and the shares answered.

red-team-recon-step-end-ok = Reconnaissance complete!

red-team-recon-debrief = 
  Reconnaissance Phase Complete
  ==============================
  
  You have successfully completed the reconnaissance phase. You should have:
  
  1. Read the letter of engagement (scope.txt)
  2. Performed an nmap scan on redfort.internal
  3. Identified open ports and services
  4. Saved your scan results
  5. Enumerated the services yourself (curl, smbclient)
  
  Key findings from a proper scan should include:
  - Port 22: OpenSSH 8.9
  - Port 80: Apache 2.4.65
  - Port 445: Samba smbd 4.15.0
  - Port 8080: Custom Web App 1.0
  
  And from the enumeration:
  - The Apache site lists a backup/ folder in its web root
  - The Samba server offers a guest-accessible [maintenance] share
  - The web app on 8080 exposes its database errors
  
  These services will be your targets for vulnerability research in the
  next phase.
  
  Remember: Always document your findings and stay within the authorized scope.

  Further reading: the nmap reference guide (what -sV, -p and -oN really do):
  https://nmap.org/book/man.html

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
  
  PORT     STATE SERVICE     VERSION
  22/tcp   open  ssh         OpenSSH 8.9
  80/tcp   open  http        Apache httpd 2.4.65
  445/tcp  open  netbios-ssn Samba smbd 4.15.0
  8080/tcp open  http-proxy  Custom Web App 1.0
  
  Service detection performed. Please report any incorrect results.

## Event messages
red-team-recon-event-letter = You have read the letter of engagement. Stay inside the scope it grants.

red-team-recon-event-scan = A scan probed the target. Keep a record of it with -oN.

red-team-recon-event-trace = Your record of the scan is in place.

red-team-recon-event-enumerate = The services answered you in person: the web page and the shares are on your side of the story now.

red-team-recon-event-noise = The target's logs are growing: a full-port scan and aggressive timing are loud. A real defender reads them too — stay narrow (-sV, default ports).

red-team-recon-event-banned = Your address just got dropped: the target's firewall came up and the packets go nowhere now. The exercise is over for this run — restart the chapter and scan more quietly.
