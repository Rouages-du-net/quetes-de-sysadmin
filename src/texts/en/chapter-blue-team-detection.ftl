### Story "Blue Team", chapter Detection: incident response on the machine the
### Red Team exercise left. One incident, two stories: the traces are the ones
### the exercise's commands really wrote; the tools and paths are those of a
### real Debian server.

chapter-blue-team-detection = Detection
    .summary = Read the log of the portal application on redfort.internal: find the source address, the tool that got in, and open the incident log.

## Chapter 1: Detection
blue-team-detection-welcome-txt =
  =================================================================================
  BLUE TEAM OPERATION - INCIDENT DETECTION
  =================================================================================

  Mission: an authorized Red Team exercise ran against redfort.internal
  (192.0.2.29) this morning. You are the SOC analyst of blueshield; the
  console of the machine was handed to you as it the exercise left it.

  Your objective: review the portal application's access log to identify
  and document what the exercise did.

  Available tools: cat, grep, less, ls

  Start by reading the incident log template: cat incident-log.md
  =================================================================================

blue-team-detection = Detection
    .summary = Review the application's access log to detect the exercise's traces. Identify the source and the tool from the log entries.

blue-team-detection-welcome =
  You are the SOC analyst. The machine in front of you is redfort.internal,
  as the Red Team exercise left it.

  Review the logs in /var/log/ to identify:
  - which service was probed, and from which address
  - the request that made the application fail (and leak)
  - the request that got in
  - the tool the last request came from

  Document all suspicious findings in incident-log.md

blue-team-detection-hint-1 = Check the application's log: cat /var/log/redfort-app/access.log

blue-team-detection-hint-2 = Follow one address: grep 192.0.2.36 /var/log/redfort-app/access.log

blue-team-detection-hint-3 = Search for the tool: grep -i metasploit /var/log/redfort-app/access.log

blue-team-detection-step-welcome = Welcome to detection phase

blue-team-detection-step-check-logs = Check system logs for suspicious activity

blue-team-detection-step-survey = Survey the machine you defend

blue-team-detection-step-identify-threats = Identify potential threats from logs

blue-team-detection-step-document = Document findings in incident-log.md

blue-team-detection-step-end = Detection complete

blue-team-detection-step-welcome-ok = Detection phase started.

blue-team-detection-step-check-logs-ok = You have checked the system logs.

blue-team-detection-step-survey-ok = You have surveyed what the machine exposes.

blue-team-detection-step-identify-threats-ok = You have identified threats.

blue-team-detection-step-document-ok = You have documented your findings.

blue-team-detection-step-end-ok = Detection complete!

blue-team-detection-debrief =
  Detection Phase Complete
  ========================

  You have successfully completed the detection phase. You should have:

  1. Reviewed /var/log/redfort-app/access.log (and seen that the classic
     auth.log and syslog hold nothing about this incident)
  2. Identified the exercise's traces:
     - reconnaissance through the web root (/ and /backup/)
     - the probe that made the login fail (HTTP 500, the query in the error)
     - the request that got in (HTTP 200 on /login)
  3. Documented your findings in incident-log.md

  Key Indicators of Compromise (IOCs) you may have found:
  - Source IP: 192.0.2.36 (the exercise desk)
  - Tool: Metasploit/SMBRelay3 (the last request's user agent)
  - The planted file to look for: /tmp/.portal-updates
  - The application logs in its own file, not in auth.log: know where
    each service writes before you hunt

  In the next phase, you will use rkhunter to perform a more thorough
  investigation of the machine itself.

  Further reading: NIST SP 800-61, the Computer Security Incident
  Handling Guide (detection is its first phase):
  https://csrc.nist.gov/pubs/sp/800/61/r2/final

## Common Messages
blue-team-incident-log-md =
  # Incident Log

  ## Initial Detection
  - Date: {{date}}
  - Analyst: {{user}}
  - System: redfort.internal (192.0.2.29)

  ## Suspicious Activity Detected

  ### Application Log (/var/log/redfort-app/access.log)      [[Document the suspicious requests here]]
  ### Indicators of Compromise (IOCs)
  - Source IPs:
  - User agents:
  - Files to check:
  - Services concerned:

  ## Actions Taken    [[Document actions taken in response]]

## Event messages
blue-team-detection-event-check-logs = You read the logs. The application's access log tells the story; auth.log has nothing on it.

blue-team-detection-event-survey = You know the machine you defend: ss lists, from the machine itself, what listens — sshd, smbd, the portal, and what Apache opened.

blue-team-detection-event-identify-threats = The exercise desk's address is in your incident log.

blue-team-detection-event-document = The tool that got in is noted too.
