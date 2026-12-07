### Story "Blue Team", chapter Containment: incident response on the machine
### the Red Team exercise left. The firewall is ufw, as installed on the
### machine; the planted file is the one the exercise left.

chapter-blue-team-containment = Containment
    .summary = Close the door with the firewall, block the exercise desk's address, remove the planted file, and write the containment steps.

## Chapter 3: Containment
blue-team-containment-welcome-txt =
  =================================================================================
  BLUE TEAM OPERATION - THREAT CONTAINMENT
  =================================================================================

  The investigation confirmed it: the exercise left a file planted in /tmp
  and an SSH configuration that accepts root logins. Your priority now is
  to contain the threat on redfort.internal.

  Containment steps:
  1. Turn the firewall on (it is installed, but inactive)
  2. Cut the source address off
  3. Preserve the evidence: copy the planted file and record its checksum
     BEFORE touching it
  4. Remove the planted file
  5. Verify the machine no longer carries the threat

  Use ufw to contain the threat. The evidence clock runs: once the file is
  gone, nothing can say what it was.

  =================================================================================

blue-team-containment = Containment
    .summary = Contain the threat by enabling the firewall, blocking the source address, and removing the planted file.

blue-team-containment-welcome =
  You are in the containment phase. Your objective is to stop the incident
  and prevent further damage to redfort.internal.

  Steps:
  1. Enable the firewall: sudo ufw enable
  2. Block the source address: sudo ufw deny from 192.0.2.36
  3. Preserve the evidence before removing anything:
     cp /tmp/.portal-updates portal-updates-evidence, then sha256sum
     portal-updates-evidence, and record the checksum in
     containment-steps.md
  4. Remove the planted file: sudo rm /tmp/.portal-updates
  5. Document your containment actions

blue-team-containment-hint-1 = Enable firewall: sudo ufw enable

blue-team-containment-hint-2 = Block the source: sudo ufw deny from 192.0.2.36

blue-team-containment-hint-3 = Remove the planted file: sudo rm /tmp/.portal-updates

blue-team-containment-hint-4 = Check what is left: ls -la /tmp/

blue-team-containment-step-welcome = Welcome to containment phase

blue-team-containment-step-isolate = Isolate the compromised system

blue-team-containment-step-preserve = Preserve the evidence before removing anything

blue-team-containment-step-remove-threats = Remove the attacker's access and the planted file

blue-team-containment-step-verify = Verify the system is contained

blue-team-containment-step-document = Document containment actions

blue-team-containment-step-end = Containment complete

blue-team-containment-step-welcome-ok = Containment phase started.

blue-team-containment-step-isolate-ok = You have isolated the system.

blue-team-containment-step-preserve-ok = You have preserved the evidence.

blue-team-containment-step-remove-threats-ok = You have removed the threat.

blue-team-containment-step-verify-ok = You have verified containment.

blue-team-containment-step-document-ok = You have documented your actions.

blue-team-containment-step-end-ok = Containment complete!

blue-team-containment-debrief =
  Containment Phase Complete
  ============================

  You have successfully completed the containment phase. You should have:

  1. Enabled the firewall (ufw was installed, but inactive)
  2. Blocked the source address (192.0.2.36)
  3. Preserved the evidence: the copy in your home and its checksum in
     containment-steps.md let anyone re-examine what the exercise planted
  4. Removed the planted file (/tmp/.portal-updates)
  5. Documented your containment actions

  These steps have contained the immediate threat. The machine is not
  harder to attack than before, though: the flaw in the application's
  login is still there, and root can still log in over SSH.

  In the next phase, you will harden the system to prevent future
  compromises.

blue-team-containment-debrief-evidence-lost =
  Containment Phase Complete — the evidence is gone
  ==================================================

  The threat is contained: the firewall is on, the source address is
  blocked, and the planted file is removed.

  But the evidence clock ran out before you did: the file was removed
  before a copy and its checksum were kept. Nobody can now prove what it
  contained, when it was planted, or what else the exercise's tool did —
  the investigation ends on an assumption, not on a proof.

  Order matters in incident response: preserve, then contain, then remove.
  Restart the chapter and keep the evidence first.

blue-team-containment-event-preserve = The evidence is safe: the copy is in your home and its checksum is in the notes.

blue-team-containment-event-order = You removed the planted file while the machine was still wide open: the firewall is off. The containment still holds — but isolate first, then preserve, then remove: that order is what keeps you in control.

blue-team-containment-event-evidence-lost = The planted file is gone, and nothing recorded what it was: no copy, no checksum. The proof of the incident just left with it.

blue-team-containment-steps-md =
  # Containment Steps

  ## Immediate Actions
  - Date: {{date}}
  - Analyst: {{user}}
  - System: redfort.internal (192.0.2.29)

  ## Actions Taken

  ### Network Isolation      [[Document network isolation steps (ufw, deny rule)]]
  ### Evidence Preserved      [[The copy taken, and the checksum recorded (sha256sum) BEFORE the removal]]
  ### Threat Removal      [[Document steps to remove the planted file]]
  ## Verification    [[Document verification that the machine is contained]]

blue-team-containment-event-isolate = The firewall is on. The exercise desk's address is cut off.

blue-team-containment-event-remove-threats = The planted file is gone.

blue-team-containment-event-document = Your containment steps are written down.
