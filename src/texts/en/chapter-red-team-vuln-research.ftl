### Story "Red Team", chapter Vulnerability Research: an authorized penetration test on an
### isolated lab machine. All CVEs are fictitious (CVE-2099-NNNN); package
### names, commands and paths are not translated.

chapter-red-team-vuln-research = Vulnerability Research
    .summary = Turn the scan's services into known CVEs with searchsploit, and write the research into notes.md.

## Chapter 2: Vulnerability Research
red-team-vuln-research = Vulnerability Research
    .summary = Use searchsploit to find known vulnerabilities for the services you discovered. Research CVEs and identify potential attack vectors.

red-team-vuln-welcome-txt = 
  =================================================================================
  RED TEAM OPERATION - VULNERABILITY RESEARCH
  =================================================================================
  
  Now that you have identified the services running on the target, it's time
  to research known vulnerabilities.
  
  Use searchsploit to look up vulnerabilities for:
  - Apache 2.4.65
  - OpenSSH 8.9
  - Samba 4.15.0
  
  Document your findings in notes.md
  
  IMPORTANT: All CVEs in this simulation are FICTITIOUS (CVE-2099-NNNN)
  =================================================================================

red-team-vuln-welcome = 
  You are in the vulnerability research phase. Use searchsploit to find
  known vulnerabilities for the services you discovered during reconnaissance.
  
  Try searching for:
  - searchsploit apache 2.4.65
  - searchsploit openssh 8.9
  - searchsploit samba 4.15.0
  
  Focus on remote exploits that can be executed from your position.

red-team-vuln-hint-1 = Use searchsploit to find vulnerabilities: searchsploit apache

red-team-vuln-hint-2 = Search for specific versions: searchsploit apache 2.4.65

red-team-vuln-hint-3 = Examine one result: searchsploit -x 50001

red-team-vuln-step-welcome = Welcome to vulnerability research

red-team-vuln-step-fingerprint = Fingerprint the services in person

red-team-vuln-step-fingerprint-ok = The services answered for themselves.

red-team-vuln-step-search = Search for vulnerabilities using searchsploit

red-team-vuln-step-examine = Examine one finding's details

red-team-vuln-step-examine-ok = You have read the finding's details.

red-team-vuln-step-document = Document findings in notes.md

red-team-vuln-step-end = Vulnerability research complete

red-team-vuln-step-welcome-ok = Vulnerability research phase started.

red-team-vuln-step-search-ok = You have searched for vulnerabilities.

red-team-vuln-step-document-ok = You have documented your findings.

red-team-vuln-step-end-ok = Vulnerability research complete!

red-team-vuln-debrief = 
  Vulnerability Research Phase Complete
  ======================================
  
  You have successfully completed the vulnerability research phase. You should have:
  
  1. Used searchsploit to find vulnerabilities for Apache, OpenSSH, and Samba
  2. Identified fictitious CVEs (CVE-2099-5001 through CVE-2099-5004)
  3. Documented your findings
  
  Key vulnerabilities you may have found:
  - CVE-2099-5001: Apache HTTP Server Remote Code Execution
  - CVE-2099-5002: OpenSSH User Enumeration
  - CVE-2099-5003: Custom Web Application SQL Injection
  - CVE-2099-5004: Samba Remote Code Execution
  
  In the next phase, you will use metasploit to exploit one of these vulnerabilities.
  
  Remember: In a real penetration test, you would verify each vulnerability
  manually before attempting exploitation.

  Further reading: Exploit-DB, the archive the real searchsploit queries
  (this story's database is fictitious, the workflow is the same):
  https://www.exploit-db.com/

red-team-vulnerabilities-txt = 
  # Vulnerability Research Results
  
  ## Apache 2.4.65
  - CVE-2099-5001: Apache HTTP Server Remote Code Execution
    Type: Remote
    Description: Allows remote attackers to execute arbitrary code via crafted HTTP requests
    Reference: EDB-ID:50001
  
  ## OpenSSH 8.9
  - CVE-2099-5002: OpenSSH User Enumeration
    Type: Remote
    Description: Allows remote attackers to enumerate valid usernames via timing attacks
    Reference: EDB-ID:50002
  
  ## Custom Web Application
  - CVE-2099-5003: Custom Web Application SQL Injection
    Type: Web
    Description: The custom web application is vulnerable to SQL injection via the login parameter
    Reference: EDB-ID:50003
  
  ## Samba 4.15.0
  - CVE-2099-5004: Samba Remote Code Execution
    Type: Remote
    Description: A vulnerability in Samba allows remote code execution via specially crafted packets
    Reference: EDB-ID:50004

red-team-vuln-event-fingerprint = The banner answers in person: the version the scan claimed is the version that serves.

red-team-vuln-event-search = A first search in the vulnerability database.

red-team-vuln-event-examine = The finding's details are read: you know what it targets before trusting it.

red-team-vuln-event-document = Your notes name a CVE the search really returned.

## The fictitious CVE database (shown by searchsploit; the stored English
## strings are the search terms and the fallback).

red-team-cve-5001-title = Apache HTTP Server Remote Code Execution
red-team-cve-5001-description = A vulnerability in Apache HTTP Server allows remote attackers to execute arbitrary code via crafted HTTP requests
red-team-cve-5002-title = OpenSSH User Enumeration
red-team-cve-5002-description = OpenSSH allows remote attackers to enumerate valid usernames via timing attacks
red-team-cve-5003-title = Custom Web Application SQL Injection
red-team-cve-5003-description = The custom web application is vulnerable to SQL injection via the login parameter
red-team-cve-5004-title = Samba Remote Code Execution
red-team-cve-5004-description = A vulnerability in Samba allows remote code execution via specially crafted packets
