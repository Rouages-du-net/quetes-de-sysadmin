### Red Team Story - Chapter Texts

chapter-red-team-recon = Reconnaissance
    .summary = Perform authorized reconnaissance on the target system to identify open ports and services.

chapter-red-team-vuln-research = Vulnerability Research
    .summary = Use searchsploit to find vulnerabilities for the services discovered during reconnaissance.

chapter-red-team-exploitation = Exploitation
    .summary = Use metasploit to exploit identified vulnerabilities in a simulated environment.

chapter-red-team-post-exploit = Post-Exploitation
    .summary = Document findings, clean up, and create a penetration test report.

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
  - Apache 2.4.53
  - OpenSSH 8.9
  - Samba 4.15.0
  
  Document your findings in notes.md
  
  IMPORTANT: All CVEs in this simulation are FICTITIOUS (CVE-2099-NNNN)
  =================================================================================

red-team-vuln-welcome = 
  You are in the vulnerability research phase. Use searchsploit to find
  known vulnerabilities for the services you discovered during reconnaissance.
  
  Try searching for:
  - searchsploit apache 2.4.53
  - searchsploit openssh 8.9
  - searchsploit samba 4.15.0
  
  Focus on remote exploits that can be executed from your position.

red-team-vuln-hint-1 = Use searchsploit to find vulnerabilities: searchsploit apache
red-team-vuln-hint-2 = Search for specific versions: searchsploit -s apache -v 2.4.53
red-team-vuln-hint-3 = List all available services: searchsploit -l

red-team-vuln-step-welcome = Welcome to vulnerability research
red-team-vuln-step-search = Search for vulnerabilities using searchsploit
red-team-vuln-step-analyze = Analyze the vulnerability results
red-team-vuln-step-document = Document findings in notes.md
red-team-vuln-step-end = Vulnerability research complete

red-team-vuln-step-welcome-ok = Vulnerability research phase started.
red-team-vuln-step-search-ok = You have searched for vulnerabilities.
red-team-vuln-step-analyze-ok = You have analyzed the results.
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

## Chapter 3: Exploitation

red-team-exploitation = Exploitation
    .summary = Use metasploit to exploit a vulnerability identified during your research. Establish a session on the target system.

red-team-exploit-welcome-txt = 
  =================================================================================
  RED TEAM OPERATION - EXPLOITATION
  =================================================================================
  
  You have identified vulnerabilities. Now it's time to exploit one of them.
  
  Use msfconsole to:
  1. Search for an appropriate exploit
  2. Select the exploit
  3. Configure the exploit with proper options
  4. Run the exploit
  
  IMPORTANT: This is a SIMULATED exploitation. No real systems are affected.
  All actions are within the authorized scope.
  =================================================================================

red-team-exploit-welcome = 
  You are in the exploitation phase. Use metasploit to exploit a vulnerability
  on the target system.
  
  Steps:
  1. Start msfconsole
  2. Search for exploits: search cve_2099
  3. Use an appropriate exploit: use exploit/unix/webapp/cve_2099_5003
  4. Set required options (RHOSTS, etc.)
  5. Run the exploit: exploit
  
  Focus on the Custom Web Application SQL Injection (CVE-2099-5003) as
  it's most likely to succeed based on your research.

red-team-exploit-hint-1 = Start metasploit: msfconsole
red-team-exploit-hint-2 = Search for exploits: search cve_2099
red-team-exploit-hint-3 = Select an exploit: use exploit/unix/webapp/cve_2099_5003
red-team-exploit-hint-4 = Set target: set RHOSTS 192.0.2.29
red-team-exploit-hint-5 = Run exploit: exploit

red-team-exploit-step-welcome = Welcome to exploitation phase
red-team-exploit-step-select = Select an exploit in metasploit
red-team-exploit-step-configure = Configure the exploit options
red-team-exploit-step-exploit = Run the exploit
red-team-exploit-step-verify = Verify the session was established
red-team-exploit-step-end = Exploitation complete

red-team-exploit-step-welcome-ok = Exploitation phase started.
red-team-exploit-step-select-ok = You have selected an exploit.
red-team-exploit-step-configure-ok = You have configured the exploit.
red-team-exploit-step-exploit-ok = You have run the exploit.
red-team-exploit-step-verify-ok = You have verified the session.
red-team-exploit-step-end-ok = Exploitation complete!

red-team-exploit-debrief = 
  Exploitation Phase Complete
  ============================
  
  You have successfully completed the exploitation phase. You should have:
  
  1. Started msfconsole
  2. Searched for available exploits
  3. Selected the Custom Web Application SQL Injection exploit (CVE-2099-5003)
  4. Configured the exploit with RHOSTS=192.0.2.29
  5. Executed the exploit successfully
  6. Established a session on the target system
  
  In a real penetration test, this is where you would:
  - Perform post-exploitation enumeration
  - Escalate privileges if necessary
  - Pivot to other systems (within scope)
  - Collect evidence for your report
  
  However, in this simulation, we focus on the educational aspects of
  understanding how exploitation works in a controlled environment.

## Chapter 4: Post-Exploitation

red-team-post-exploit = Post-Exploitation
    .summary = Document your findings, clean up any traces, and create a comprehensive report of your penetration test.

red-team-post-welcome-txt = 
  =================================================================================
  RED TEAM OPERATION - POST-EXPLOITATION
  =================================================================================
  
  You have successfully exploited a vulnerability and gained access to the
  target system. Now it's time to:
  
  1. Document all your findings
  2. Clean up any traces of your activity
  3. Create a comprehensive report
  
  IMPORTANT: In a real penetration test, you would never leave traces or
  cause damage. Always follow the principle of "leave no trace."
  =================================================================================

red-team-post-welcome = 
  You are in the post-exploitation phase. Your tasks are:
  
  1. Review all your findings from previous phases
  2. Document the complete attack chain in report.md
  3. Ensure you have cleaned up any test files or sessions
  
  Your report should include:
  - Reconnaissance findings
  - Vulnerabilities identified
  - Exploitation steps
  - Recommendations for remediation

red-team-post-hint-1 = Review your scan results: cat scan-results.txt
red-team-post-hint-2 = Review your vulnerability findings: cat vulnerabilities.txt
red-team-post-hint-3 = Create a comprehensive report in report.md

red-team-post-step-welcome = Welcome to post-exploitation phase
red-team-post-step-document = Document all findings
red-team-post-step-cleanup = Clean up any traces
red-team-post-step-report = Create the final report
red-team-post-step-end = Post-exploitation complete

red-team-post-step-welcome-ok = Post-exploitation phase started.
red-team-post-step-document-ok = You have documented your findings.
red-team-post-step-cleanup-ok = You have cleaned up traces.
red-team-post-step-report-ok = You have created the report.
red-team-post-step-end-ok = Post-exploitation complete!

red-team-post-debrief = 
  Penetration Test Complete
  ========================
  
  Congratulations! You have completed the Red Team penetration test simulation.
  
  You should have:
  1. Performed reconnaissance and identified open services
  2. Researched vulnerabilities using searchsploit
  3. Exploited a vulnerability using metasploit
  4. Documented your findings and created a report
  
  Key Lessons Learned:
  - Reconnaissance is the foundation of any penetration test
  - Vulnerability research helps identify attack vectors
  - Exploitation requires careful configuration and understanding
  - Documentation is critical for reporting and remediation
  
  ETHICAL REMINDER:
  The skills you've learned are powerful and must be used responsibly.
  Always obtain proper authorization before testing any system.
  Never perform offensive security actions without explicit permission.
  
  The Blue Team story will teach you how to detect and respond to these
  types of attacks.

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

red-team-vulnerabilities-txt = 
  # Vulnerability Research Results
  
  ## Apache 2.4.53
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

red-team-exploitation-results-txt = 
  # Exploitation Results
  
  ## Metasploit Session
  
  Exploit used: exploit/unix/webapp/cve_2099_5003
  Target: 192.0.2.29
  CVE: CVE-2099-5003
  
  Result: SUCCESS
  Session ID: 1
  Session Type: shell
  
  The exploit successfully established a reverse shell on the target system.

red-team-report-md = 
  # Penetration Test Report
  
  ## Executive Summary
  
  A penetration test was conducted against redfort.internal (192.0.2.29) on {{date}}.
  The test identified multiple vulnerabilities, and one was successfully exploited
  to gain access to the system.
  
  ## Methodology
  
  1. **Reconnaissance**: Nmap was used to identify open ports and services
  2. **Vulnerability Research**: Searchsploit was used to identify known vulnerabilities
  3. **Exploitation**: Metasploit was used to exploit identified vulnerabilities
  4. **Post-Exploitation**: Findings were documented and reported
  
  ## Findings
  
  ### Open Services
  - Port 22: OpenSSH 8.9
  - Port 80: Apache 2.4.53
  - Port 443: Apache 2.4.53 (HTTPS)
  - Port 445: Samba 4.15.0
  
  ### Vulnerabilities Identified
  - CVE-2099-5001: Apache HTTP Server Remote Code Execution
  - CVE-2099-5002: OpenSSH User Enumeration
  - CVE-2099-5003: Custom Web Application SQL Injection (EXPLOITED)
  - CVE-2099-5004: Samba Remote Code Execution
  
  ### Exploitation
  CVE-2099-5003 was successfully exploited using the Custom Web Application SQL
  Injection exploit module in Metasploit. A reverse shell session was established
  on the target system.
  
  ## Recommendations
  
  1. **Patch Management**: Update all software to the latest secure versions
  2. **Input Validation**: Implement proper input validation for all web applications
  3. **Network Segmentation**: Isolate critical services from the main network
  4. **Access Controls**: Implement least privilege access controls
  5. **Monitoring**: Deploy intrusion detection systems to monitor for attacks
  
  ## Conclusion
  
  The penetration test successfully identified and exploited vulnerabilities on the
  target system. All findings have been documented and recommendations provided
  for remediation.
  
  ---
  
  \*This was a simulated penetration test conducted in an authorized, controlled
  environment for educational purposes. All CVEs referenced are fictitious.*
