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
    .lead = The chapter is done once a session is open on the target. Re-run the exploit if it failed: the research must have named the CVE first.
    .solution = msfconsole -q -x "use exploit/unix/webapp/cve_2099_5003; set RHOSTS 192.0.2.29; exploit"

hint-red-team-post-exploit-document =
    .lead = The results files of the earlier phases are in your home folder. Read them before writing the report.
    .solution = cat scan-results.txt, then cat vulnerabilities.txt and cat exploitation-results.txt

hint-red-team-post-exploit-report =
    .lead = report.md must tell the whole chain: reconnaissance, the CVEs found, the one exploited, and the recommendations.
    .solution = nano report.md

hint-red-team-post-exploit-end =
    .lead = The goal checks report.md: it must name the exploited CVE (CVE-2099-5003) and what to fix.
    .solution = nano report.md
