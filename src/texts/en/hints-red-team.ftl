### Red Team Story - Hints (one message per step, with its lead and its solution)

hint-red-team-recon-letter =
    .lead = The letter of engagement says what you may probe, and what you may not. It is a file in your home folder.
    .solution = cat scope.txt

hint-red-team-recon-scan =
    .lead = nmap sends packets to the target and says which ports answer. Give it the target's name from the letter.
    .solution = nmap redfort.internal

hint-red-team-recon-trace =
    .lead = A record of the scan is evidence for the report: nmap's -oN writes the output into a file.
    .solution = nmap -sV -oN scan-results.txt redfort.internal

hint-red-team-recon-enumerate =
    .lead = The services answer for real: the web page to curl, the Samba shares to smbclient. A port list alone hides what is exposed.
    .solution = curl http://redfort.internal/ or smbclient -L redfort.internal -N

hint-red-team-recon-end =
    .lead = The report starts in notes.md: the open ports and their services, in your own words.
    .solution = nano notes.md

hint-red-team-vuln-research-search =
    .lead = searchsploit searches a database of known CVEs. Give it a service name from your scan.
    .solution = searchsploit apache 2.4.65

hint-red-team-vuln-research-document =
    .lead = For each service, note the CVE identifiers that searchsploit returned, in notes.md.
    .solution = nano notes.md

hint-red-team-vuln-research-end =
    .lead = The goal checks notes.md: it must name the CVEs you found, with the services they hit.
    .solution = nano notes.md

hint-red-team-exploitation-exploit =
    .lead = msfconsole runs one command at a time with -q -x "…": search, then use, then set RHOSTS, then exploit.
    .solution = msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"

hint-red-team-exploitation-verify =
    .lead = A successful exploit opens a session. The sessions command lists them.
    .solution = msfconsole -q -x "sessions"

hint-red-team-exploitation-end =
    .lead = The chapter is done once the access is written down: a session open (or the hand-made payload), and the route noted in notes.md.
    .solution = msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"

hint-red-team-post-exploit-document =
    .lead = The results files of the earlier phases are in your home folder. Read them before writing the report.
    .solution = cat scan-results.txt, then cat vulnerabilities.txt and cat exploitation-results.txt

hint-red-team-post-exploit-report =
    .lead = report.md must tell the whole chain: reconnaissance, the CVEs found, the one exploited, and the recommendations.
    .solution = nano report.md

hint-red-team-post-exploit-end =
    .lead = The goal checks the state: the session closed, every results file read, and a report.md that ranks the findings (1., 2., ...), names the exploited CVE (CVE-2099-5003) and the service.
    .solution = nano report.md

hint-red-team-vuln-research-fingerprint =
    .lead = The scan claimed versions; the services confirm them in person. A HEAD request reads the banner without downloading the page.
    .solution = curl -I http://redfort.internal/

hint-red-team-vuln-research-examine =
    .lead = A database entry is a claim until its details are read: the type, the description, the reference. searchsploit prints one entry's details.
    .solution = searchsploit -x 50003

hint-red-team-exploitation-prep =
    .lead = Confirm the service before firing: the scan from the first chapter answers from the machine, and a stale scan attacks a ghost.
    .solution = nmap -sV redfort.internal

hint-red-team-exploitation-document =
    .lead = The access is evidence for the report: which route opened it, what session it gave. notes.md is the running record.
    .solution = nano notes.md

hint-red-team-post-exploit-collect =
    .lead = The report builds on every phase's record, not on memory: the scan, the research, the exploitation — all three files.
    .solution = cat scan-results.txt, then cat vulnerabilities.txt and cat exploitation-results.txt

hint-red-team-post-exploit-cleanup =
    .lead = The engagement leaves the target as it found it: close the session metasploit opened. sessions -k kills it.
    .solution = msfconsole -q -x "sessions -k"
