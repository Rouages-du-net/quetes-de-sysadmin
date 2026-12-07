### Story "Blue Team", chapter Eradicate and recover: the phase the drill ends
### on. The persistence the scanner missed, the services verified in person,
### the final clean scan — and the incident closes on the VERIFICATION step
### (NIST SP 800-61's last phase), not on the report alone.

chapter-blue-team-recovery = Eradicate and recover
    .summary = Reconstruct the incident's timeline, remove the persistence the scanner missed, verify the services answer for themselves, and close on a clean scan and a structured report.

## Chapter 5: Eradicate and recover
blue-team-recovery-welcome-txt =
  =================================================================================
  BLUE TEAM OPERATION - ERADICATION AND RECOVERY
  =================================================================================

  The threat is contained and the machine is hardened. One thing is still
  missing before the incident can close: proof that nothing of the exercise
  is left.

  Eradication and recovery steps:
  1. Reconstruct the timeline: the application's log gives the when; look
     in /etc/cron.d/ for what stayed
  2. Eradicate: remove the persistence, not just the symptom
  3. Recover: verify the services answer for themselves (ss, systemd)
  4. Verify: a final rkhunter scan, clean, on the machine the persistence
     is gone from
  5. Write the report: ranked findings, the evidence named, the fixes
     verified

  rkhunter never reads /etc/cron.d. The timeline has to.

  =================================================================================

blue-team-recovery = Eradicate and recover
    .summary = Remove the persistence containment never saw, verify the services, and close the incident on the verification step.

blue-team-recovery-welcome =
  You are in the eradication and recovery phase. The machine is contained
  and hardened; your objective is to close the incident for good.

  Steps:
  1. Reconstruct the timeline: cat /var/log/redfort-app/access.log, then
     look in /etc/cron.d/ (ls -la /etc/cron.d/, cat /etc/cron.d/portal-updates)
     and write what you find in timeline.md
  2. Eradicate: sudo rm /etc/cron.d/portal-updates
  3. Recover: verify the services are up (sudo ss -tlnp)
  4. Verify: sudo rkhunter --check
  5. Document: recovery-report.md, with ranked findings and the evidence

blue-team-recovery-hint-1 = Reconstruct the timeline: cat /var/log/redfort-app/access.log, then ls -la /etc/cron.d/ and cat /etc/cron.d/portal-updates

blue-team-recovery-hint-2 = Eradicate the persistence: sudo rm /etc/cron.d/portal-updates

blue-team-recovery-hint-3 = Verify the services answer: sudo ss -tlnp

blue-team-recovery-hint-4 = The incident closes on a clean scan: sudo rkhunter --check

blue-team-recovery-hint-5 = The report needs a structure: sections, findings ranked 1., 2., ..., and the evidence named (/etc/cron.d/portal-updates)

blue-team-recovery-step-welcome = Welcome to eradication and recovery phase

blue-team-recovery-step-timeline = Reconstruct the incident's timeline

blue-team-recovery-step-eradicate = Remove the attacker's persistence

blue-team-recovery-step-recover = Verify the services are back

blue-team-recovery-step-verify = Verify the machine is clean

blue-team-recovery-step-document = Document the recovery

blue-team-recovery-step-end = Incident closed

blue-team-recovery-step-welcome-ok = Eradication and recovery phase started.

blue-team-recovery-step-timeline-ok = You have reconstructed the timeline.

blue-team-recovery-step-eradicate-ok = You have removed the persistence.

blue-team-recovery-step-recover-ok = You have verified the services.

blue-team-recovery-step-verify-ok = You have verified the machine is clean.

blue-team-recovery-step-document-ok = You have documented the recovery.

blue-team-recovery-step-end-ok = The incident is closed!

blue-team-recovery-timeline-md =
  # Incident Timeline

  ## Sources
  - The application's log: /var/log/redfort-app/access.log
  - The machine's scheduled tasks: /etc/cron.d/
  - The containment notes: containment-steps.md

  ## Reconstructed Timeline

  ### The first probe      [[When did the exercise's first request land? Take the time from the log]]
  ### The way in      [[The request that opened the session: its time, and what it left on the machine]]
  ### What stayed      [[What is still on the machine now, and what it would do: name the file and its schedule]]

blue-team-recovery-report-md =
  # Eradication and Recovery Report

  ## Summary
  System: redfort.internal (192.0.2.29)
  Date: {{date}}
  Analyst: {{user}}

  ## Findings

  ### [[Rank the findings, worst first (1., 2., ...). For each: what it was, the evidence that names it, what you did]]

  ## Remediation

  ### [[For each finding: the fix applied, and how you verified it]]

  ## Verification

  ### [[The final check that closes the incident: the clean scan, the services up]]

blue-team-recovery-debrief =
  Eradication and Recovery Complete
  ==================================

  The incident is closed. You should have:

  1. Reconstructed the timeline from the sources themselves (the log's
     timestamps, the cron drop-in) and written it in timeline.md
  2. Eradicated the persistence: /etc/cron.d/portal-updates, the task that
     would have re-dropped the payload every 15 minutes
  3. Verified the services answer for themselves (ss: sshd, Apache, smbd,
     the portal)
  4. Run the final scan, clean, on the machine the persistence is gone from
  5. Written the report: findings ranked, the evidence named, the fixes
     verified

  Key Lessons Learned:
  - rkhunter never flagged the cron task: a scanner checks known
    indicators, and /etc/cron.d was not among them. The timeline — your
    own reading of the machine — found what the tool missed
  - Containment removed the symptom; eradication removed the mechanism.
    Both are needed, in that order
  - Recovery is verified, not assumed: the services answered ss in person
  - The report's structure is part of the response: whoever reads it after
    you needs the ranking and the evidence, not just the prose

  Further reading: NIST SP 800-61, the Computer Security Incident
  Handling Guide (eradication and recovery are its last phases):
  https://csrc.nist.gov/pubs/sp/800/61/r2/final

## Event messages
blue-team-recovery-event-timeline = The timeline is in your hands now: the log gives the when, and /etc/cron.d/portal-updates gives the what-stayed — a task that re-drops the payload every 15 minutes if containment removes it. rkhunter never reads /etc/cron.d.

blue-team-recovery-event-eradicate = The persistence is gone. Containment removed the symptom; eradication removed the mechanism.

blue-team-recovery-event-recover = The services answer for themselves: ss lists sshd, Apache, smbd and the portal listening, and systemd has them all active. Recovery is verified, not assumed.

blue-team-recovery-event-verify = The final scan is clean, on the machine the persistence is gone from. The incident can close.

blue-team-recovery-event-document = Your report has the shape a handover needs: sections, findings ranked, the evidence named.
