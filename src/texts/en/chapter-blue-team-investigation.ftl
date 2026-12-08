### Story "Blue Team", chapter Investigation: incident response on the machine
### the Red Team exercise left. rkhunter reads the machine's real state: the
### warnings it shows are the ones the configuration and the files carry.

chapter-blue-team-investigation = Investigation
    .summary = Run rkhunter on redfort.internal as it the exercise left it, confirm its warnings with your own eyes, and write the investigation notes.

## Chapter 2: Investigation
blue-team-investigation-welcome-txt =
  =================================================================================
  BLUE TEAM OPERATION - INCIDENT INVESTIGATION
  =================================================================================

  Your log analysis points at the portal application and at the exercise
  desk. Now you need to check the machine itself.

  Use rkhunter to check for:
  - weak SSH configuration (root logins)
  - hidden or suspicious files
  - anything else it knows to look for

  Run rkhunter as root to perform a comprehensive scan.

  =================================================================================

blue-team-investigation = Investigation
    .summary = Use rkhunter to investigate the machine for indicators of compromise, then confirm each warning on the file system.

blue-team-investigation-welcome =
  You are in the investigation phase. Use rkhunter to perform a comprehensive
  scan of the machine for indicators of compromise.

  Steps:
  1. Run rkhunter as root: sudo rkhunter --check
  2. Review the scan results
  3. Confirm each warning with your own eyes (the file in /tmp, the SSH
     configuration)
  4. Document your investigation in scan-results.md

blue-team-investigation-hint-1 = Run rkhunter scan: sudo rkhunter --check

blue-team-investigation-hint-2 = Confirm the planted file: ls -la /tmp/

blue-team-investigation-hint-3 = Confirm the configuration warning: grep PermitRootLogin /etc/ssh/sshd_config

blue-team-investigation-step-welcome = Welcome to investigation phase

blue-team-investigation-step-run-scan = Run rkhunter scan

blue-team-investigation-step-analyze-results = Analyze the scan results

blue-team-investigation-step-persistence = Look where persistence hides

blue-team-investigation-step-document = Document investigation findings

blue-team-investigation-step-end = Investigation complete

blue-team-investigation-step-welcome-ok = Investigation phase started.

blue-team-investigation-step-run-scan-ok = You have run the rkhunter scan.

blue-team-investigation-step-analyze-results-ok = You have analyzed the results.

blue-team-investigation-step-persistence-ok = You have looked where persistence hides.

blue-team-investigation-step-document-ok = You have documented your findings.

blue-team-investigation-step-end-ok = Investigation complete!

blue-team-investigation-debrief =
  Investigation Phase Complete
  ==============================

  You have successfully completed the investigation phase. You should have:

  1. Run rkhunter as root
  2. Reviewed the scan results which identified:
     - Root login allowed in SSH configuration (PermitRootLogin yes)
     - Suspicious file: /tmp/.portal-updates (owned by www-data)
  3. Confirmed each warning with your own eyes:
     - ls -la /tmp/ shows the planted file
     - grep PermitRootLogin /etc/ssh/sshd_config shows the weak setting
  4. Documented your investigation findings

  The picture matches the log: the application runs as www-data, the
  session it was tricked into let the exercise plant its proof in /tmp,
  and the machine accepts root logins over SSH — the next foothold if
  the password leaks.

  In the next phase, you will take steps to contain the threat and
  prevent further damage — in the right order: preserve the evidence
  first, then remove.

blue-team-scan-results-md =
  # RKHunter Scan Results

  ## Scan Summary
  - Date: {{date}}
  - Analyst: {{user}}
  - System: redfort.internal (192.0.2.29)

  ## Findings

  ### Warnings      [[List all warning findings from rkhunter scan]]
  ### Suspicious Items      [[List all suspicious findings from rkhunter scan]]
  ### Clean Items      [[List all clean findings from rkhunter scan]]
  ## Analysis      [[Analyze the findings and their significance]]
  ## Recommendations    [[Provide recommendations based on findings]]

## Event messages
blue-team-investigation-event-run-scan = rkhunter ran: the machine's configuration and files decide what it reports.

blue-team-investigation-event-analyze-results = Two warnings, two places to check: /tmp and /etc/ssh/sshd_config.

blue-team-investigation-event-persistence = /etc/cron.d/ holds a task the drill's tool scheduled. rkhunter never reads that directory — a scanner checks known indicators, not every drop-in. Remember this folder for the eradication phase.

blue-team-investigation-event-document = The findings are written down.
