### Story "Blue Team", chapter Detection: incident response on a machine that
### was attacked. The attacker is fictitious; the logs, tools and paths are
### those of a real Debian server.

chapter-blue-team-detection = Detection
    .summary = Read the logs of a suspicious night: find the attacker's address, the account that got in, and open the incident log.

## Chapter 1: Detection
blue-team-detection-welcome-txt = 
  =================================================================================
  BLUE TEAM OPERATION - INCIDENT DETECTION
  =================================================================================
  
  Mission: Monitor the system for suspicious activity and detect potential
  security incidents.
  
  You are the security analyst responsible for monitoring blueshield.internal
  (192.0.2.32). Recent logs show suspicious activity that may indicate an
  ongoing attack.
  
  Your objective: Review system logs to identify and document suspicious events.
  
  Available tools: journalctl, cat, grep, less
  
  Start by reading the incident log template: cat incident-log.md
  =================================================================================

blue-team-detection = Detection
    .summary = Review system logs to detect suspicious activity. Identify potential security incidents from log entries.

blue-team-detection-welcome = 
  You are the security analyst. Your first task is to monitor the system
  for suspicious activity.
  
  Review the logs in /var/log/ to identify:
  - Failed login attempts
  - Successful unauthorized access
  - Suspicious processes
  - Unusual network activity
  
  Document all suspicious findings in incident-log.md

blue-team-detection-hint-1 = Check authentication logs: cat /var/log/auth.log

blue-team-detection-hint-2 = Check system logs: cat /var/log/syslog

blue-team-detection-hint-3 = Search for specific patterns: grep "Failed password" /var/log/auth.log

blue-team-detection-step-welcome = Welcome to detection phase

blue-team-detection-step-check-logs = Check system logs for suspicious activity

blue-team-detection-step-identify-threats = Identify potential threats from logs

blue-team-detection-step-document = Document findings in incident-log.md

blue-team-detection-step-end = Detection complete

blue-team-detection-step-welcome-ok = Detection phase started.

blue-team-detection-step-check-logs-ok = You have checked the system logs.

blue-team-detection-step-identify-threats-ok = You have identified threats.

blue-team-detection-step-document-ok = You have documented your findings.

blue-team-detection-step-end-ok = Detection complete!

blue-team-detection-debrief = 
  Detection Phase Complete
  ========================
  
  You have successfully completed the detection phase. You should have:
  
  1. Reviewed /var/log/auth.log and /var/log/syslog
  2. Identified suspicious activity including:
     - Multiple failed SSH login attempts from 198.51.100.5
     - Successful SSH login for user 'hacker' from 198.51.100.5
     - Suspicious cron job execution
     - Suspicious service started
  3. Documented your findings in incident-log.md
  
  Key Indicators of Compromise (IOCs) you may have found:
  - Source IP: 198.51.100.5
  - Suspicious username: hacker
  - Suspicious process: /tmp/.malicious_script.sh
  - Unusual cron job: /tmp/.malicious_script.sh
  
  In the next phase, you will use rkhunter to perform a more thorough
  investigation of the system.

## Common Messages
blue-team-incident-log-md = 
  # Incident Log
  
  ## Initial Detection
  - Date: {{date}}
  - Analyst: {{user}}
  - System: blueshield.internal (192.0.2.32)
  
  ## Suspicious Activity Detected
  
  ### Authentication Logs (/var/log/auth.log)      [[Document suspicious SSH login attempts here]]
  ### System Logs (/var/log/syslog)      [[Document suspicious system events here]]
  ## Indicators of Compromise (IOCs)
  - Source IPs:
  - Usernames:
  - Files:
  - Processes:
  - Network connections:
  
  ## Actions Taken    [[Document actions taken in response]]

## Log Files
blue-team-auth-log = 
  Jan 15 10:00:00 blueshield sshd[1234]: Failed password for root from 198.51.100.5 port 12345 ssh2
  Jan 15 10:01:00 blueshield sshd[1234]: Failed password for admin from 198.51.100.5 port 12346 ssh2
  Jan 15 10:02:00 blueshield sshd[1234]: Failed password for user from 198.51.100.5 port 12347 ssh2
  Jan 15 10:03:00 blueshield sshd[1234]: Failed password for test from 198.51.100.5 port 12348 ssh2
  Jan 15 10:04:00 blueshield sshd[1234]: Failed password for guest from 198.51.100.5 port 12349 ssh2
  Jan 15 10:05:00 blueshield sshd[1235]: Accepted password for hacker from 198.51.100.5 port 12350 ssh2
  Jan 15 10:05:01 blueshield su[1236]: Session opened for user hacker by (uid=0)
  Jan 15 10:05:02 blueshield su[1236]: Session closed for user hacker

blue-team-syslog = 
  Jan 15 10:00:00 blueshield systemd[1]: Started SSH service
  Jan 15 10:05:00 blueshield sshd[1235]: Accepted password for hacker from 198.51.100.5 port 12350 ssh2
  Jan 15 10:06:00 blueshield systemd[1]: Started suspicious service
  Jan 15 10:06:01 blueshield cron[1237]: (hacker) CMD (/tmp/.malicious_script.sh)
  Jan 15 10:06:02 blueshield kernel: [12345.678] Backdoor listener started on port 31337

## Event messages
blue-team-detection-event-check-logs = You read the system's logs. The failed passwords tell a story.

blue-team-detection-event-identify-threats = The attacker's address is in your incident log.

blue-team-detection-event-document = The intruder's account is noted too.
