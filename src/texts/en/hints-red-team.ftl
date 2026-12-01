### Red Team Story - Hints

## Chapter 1: Reconnaissance

hints-red-team-recon-1 = Use nmap to scan the target system: nmap redfort.internal
hints-red-team-recon-2 = Use nmap with version detection: nmap -sV redfort.internal
hints-red-team-recon-3 = Save your scan results to a file: nmap -sV -oN scan-results.txt redfort.internal
hints-red-team-recon-4 = Read the scope document to understand what you're allowed to scan: cat scope.txt
hints-red-team-recon-5 = Check what files exist in your home directory: ls

## Chapter 2: Vulnerability Research

hints-red-team-vuln-research-1 = Use searchsploit to find vulnerabilities: searchsploit apache
hints-red-team-vuln-research-2 = Search for specific versions: searchsploit apache 2.4.53
hints-red-team-vuln-research-3 = List all available services in the database: searchsploit -l
hints-red-team-vuln-research-4 = Search for multiple services: searchsploit -s openssh -v 8.9
hints-red-team-vuln-research-5 = Check the scan results from the previous chapter: cat scan-results.txt

## Chapter 3: Exploitation

hints-red-team-exploitation-1 = Start metasploit: msfconsole
hints-red-team-exploitation-2 = Search for exploits: search cve_2099
hints-red-team-exploitation-3 = Use an exploit: use exploit/unix/webapp/cve_2099_5003
hints-red-team-exploitation-4 = Set the target IP: set RHOSTS 192.0.2.29
hints-red-team-exploitation-5 = Run the exploit: exploit
hints-red-team-exploitation-6 = Check what exploits are available: searchsploit -l

## Chapter 4: Post-Exploitation

hints-red-team-post-exploit-1 = Review your scan results: cat scan-results.txt
hints-red-team-post-exploit-2 = Review your vulnerability findings: cat vulnerabilities.txt
hints-red-team-post-exploit-3 = Create a comprehensive report: nano report.md
hints-red-team-post-exploit-4 = Check your notes: cat notes.md
hints-red-team-post-exploit-5 = Document the complete attack chain in your report
