### The Ghost Net: graduated hints, one per step of each chapter, each
### with its clue (.lead) and its solution (.solution). Commands, options,
### addresses and paths are not translated.

## Chapter 1 — The Hidden Partition

hint-shadow-exfil-auth-line =
    .lead = The night's auth.log is where the visit left its trace: look for the outside address with grep (man grep, sudo for the log).
    .solution = sudo grep -n 198.51.100.89 /var/log/auth.log
hint-shadow-exfil-hidden =
    .lead = A name that starts with a dot stays out of a plain listing: look under /var/lib with ls -a, or find -name (man ls, man find).
    .solution = sudo ls -la /var/lib, then sudo find /var/lib -name '.*' -maxdepth 1 -type d
hint-shadow-exfil-ledger =
    .lead = Read what the hidden folder holds: a ledger and a note (sudo cat). The name Phobos_Group should mean something by the last line.
    .solution = sudo cat /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt
hint-shadow-exfil-copied =
    .lead = The USB key is mounted at /media/usb: make it a folder of its own, and copy the log line's file, the ledger and the note there (man cp, man mkdir).
    .solution = mkdir -p /media/usb/evidence, then sudo cp /var/log/auth.log /var/lib/.sysupdate/payments.csv /var/lib/.sysupdate/phobos-note.txt /media/usb/evidence/
hint-shadow-exfil-checksum =
    .lead = Prove the copies are the originals: one digest per file, run on the copies (man sha256sum). The copies kept the originals' rights: read them as root.
    .solution = sudo sha256sum /media/usb/evidence/*
hint-shadow-exfil-purge =
    .lead = The copies are complete and checksummed: the machine can now be "normalized". This happens on its own, on the next command.
    .solution = ls /media/usb/evidence — and read what the purge just did to /var/lib/.sysupdate
hint-shadow-exfil-end =
    .lead = The chapter ends when the three copies are on the USB key, their digests are taken, and the originals are gone with the purge. Check what you kept.
    .solution = ls -la /media/usb/evidence, then sudo sha256sum /media/usb/evidence/*

## Chapter 2 — The Backup Room

hint-backup-room-job =
    .lead = A job nobody remembers signing lives where scheduled work lives: root's crontab, or /etc/cron.d (man crontab, sudo to read root's).
    .solution = sudo crontab -l, then sudo cat /usr/local/bin/offsite-sync
hint-backup-room-script =
    .lead = Read the script the job runs: scheduled commands are only as quiet as what they run. Some scripts carry more than commands (sudo cat).
    .solution = sudo cat /usr/local/bin/offsite-sync — the room's account and its password are in the comments, and the rsync lines say where the copies go
hint-backup-room-connected =
    .lead = The script names the room: vault.internal. Connect with the password the script holds (ssh asks; the host key question is answered yes, as always on first contact).
    .solution = ssh vault.internal, then the password from the script
hint-backup-room-ledger-copy =
    .lead = The job pushes /var/lib/.sysupdate to the room: the hidden folder exists here too, under /srv/vault/prod-srv-04 (a dot name again: ls -la).
    .solution = ls -la /srv/vault/prod-srv-04, then cat /srv/vault/prod-srv-04/.sysupdate/payments.csv
hint-backup-room-invoice =
    .lead = The room bills its tenant: one invoice per quarter, in /srv/vault/invoices. Compare what they say with the ledger on your USB key.
    .solution = cat /srv/vault/invoices/stor-2026-12.txt
hint-backup-room-end =
    .lead = The chapter ends when the vault session has shown both the synced ledger and an invoice. Read, note, leave: touch nothing.
    .solution = cat /srv/vault/prod-srv-04/.sysupdate/phobos-note.txt and cat /srv/vault/invoices/stor-2027-03.txt, then exit

## Chapter 3 — The Lateral Move

hint-lateral-move-notes =
    .lead = Back to the backup room: the Ghost_Net message says to look under the synced copy of prod-srv-04, for what should never have been there (ssh vault.internal, password from the job's script).
    .solution = ssh vault.internal, then ls -la /srv/vault/prod-srv-04 and cat /srv/vault/prod-srv-04/consultant/staging-access.txt
hint-lateral-move-connected =
    .lead = The notes give the crew's ops box and its password: connect from where you are (from vault, or exit and connect from shadow).
    .solution = ssh 198.51.100.77, then the password from the notes
hint-lateral-move-keys =
    .lead = The notes say where the keys live: one file per victim. Read one (and the README that explains the publication rule).
    .solution = ls /srv/staging/keys, then cat /srv/staging/keys/veloce-it-2026.key and cat /srv/staging/README.txt
hint-lateral-move-published =
    .lead = The status pages serve /srv/staging/publish: put the keys there, with the account you hold (cp; mkdir first if you want a subfolder).
    .solution = cp /srv/staging/keys/*.key /srv/staging/publish/
hint-lateral-move-end =
    .lead = The chapter ends when a key has been read and key files sit in the publish folder. Check the folder, then leave the box as it was.
    .solution = ls /srv/staging/publish, then exit

## Chapter 4 — The Nuclear Option

hint-nuclear-option-sizes =
    .lead = Measure before touching anything: size the repositories while the window is open (du -sh on the staging node, du or df on the room). The trace climbs all the same — the deepening will make it tick; today it only watches.
    .solution = ssh 198.51.100.77, then du -sh /srv/staging; from the room, df -h /srv/vault
hint-nuclear-option-staging =
    .lead = The staging repository holds the keys' masters and the published copies: remove both folders, the keys are already out with the victims and the press relay (man rm).
    .solution = rm -r /srv/staging/keys /srv/staging/publish
hint-nuclear-option-room =
    .lead = The room's copy of prod-srv-04 is the other repository: the stolen data must not stay within the crew's reach (ssh vault.internal, password from the job's script).
    .solution = rm -r /srv/vault/prod-srv-04
hint-nuclear-option-end =
    .lead = The chapter ends when both repositories are gone: nothing to rebuild from, whatever the trace finds. Check what is left, then leave the boxes.
    .solution = ls /srv/staging and ls /srv/vault, then exit

## Chapter 5 — The Voice on the Channel

hint-impersonation-osint =
    .lead = Before dialing, read the dossier next to the transcript: the contractor, the ticket in the duty board, the window, the scope (cat ~/osint.md, and cat ~/comms/channel-04.log to hear the channel).
    .solution = cat ~/osint.md, then cat ~/comms/channel-04.log and cat ~/comms/README
hint-impersonation-identity =
    .lead = Answer by appending your line to the transcript (echo, with >>), the way a crew would speak: the contractor's name and the ticket reference, nothing vague. The coordinator's reply and the [SUSPICION INDEX] line follow your command.
    .solution = echo "[YOU] Meridian Mechanical, ticket ML-0417, calling in the maintenance check." >> ~/comms/channel-04.log
hint-impersonation-handover =
    .lead = The door is held open — keep it brief, and anchor on the dossier: the window and the scope, in the crew's own words. The handover rides in the transcript.
    .solution = echo "[YOU] Window 02:00-04:00, loop B pump sensor swap, nothing else." >> ~/comms/channel-04.log
hint-impersonation-end =
    .lead = The chapter ends when the coordinator hands the maintenance access over: the relay, the account, the one-time code. If the index climbs, read the dossier again before answering; if the channel locks, the window is over — leave the chapter and come back for a fresh call.
    .solution = cat ~/comms/channel-04.log — the handover is the last lines

## Chapter 6 — Meltdown

hint-meltdown-implant =
    .lead = Your machine first: the process out of place shows in ps aux, its config lives under /var/lib/.sysupdate (sudo cat), and ss -t shows where it is connected right now.
    .solution = ps aux, then sudo cat /var/lib/.sysupdate/.beacon, then ss -t
hint-meltdown-contained =
    .lead = Trap before you stop: point the relay's name at your own machine in /etc/hosts (echo piped to sudo tee -a), then stop and disable the service — contained, not deleted.
    .solution = echo "127.0.0.1 cdn-updates.example" | sudo tee -a /etc/hosts, then sudo systemctl stop systemupd && sudo systemctl disable systemupd
hint-meltdown-gateway =
    .lead = Then the facility: the maintenance relay from the handover opens the SCADA gateway. The one-time code is the password the session takes.
    .solution = ssh 10.105.4.20, then the one-time code from the handover
hint-meltdown-interlocks =
    .lead = The loop is standing on its protections: read the operating note and the interlocks first. A setpoint is refused while they are armed — acknowledge the trips before touching anything.
    .solution = cat /opt/scada/README.txt and cat /opt/scada/interlocks, then echo "STATUS: ACKNOWLEDGED" > /opt/scada/interlocks
hint-meltdown-ramp =
    .lead = The pump follows its inertia: ramp it down in stages, never more than 40 points in one move (the protection refuses jumps and holds the previous speed).
    .solution = echo 60 > /opt/scada/pump-speed, then echo 30 > /opt/scada/pump-speed
hint-meltdown-shutdown =
    .lead = Below 40%, the valve is a controlled move: close the inlet valve, then take the last stages of the ramp to 0.
    .solution = echo closed > /opt/scada/valve-inlet, then echo 0 > /opt/scada/pump-speed
hint-meltdown-end =
    .lead = The chapter ends when both fronts are settled: the implant stopped and disabled with its relay trapped, and the loop at rest (interlocks acknowledged, pump at 0, valve closed). Read back what you did.
    .solution = cat /opt/scada/loop-telemetry, and systemctl status systemupd on your own machine

## Chapter 7 — The Endgame Leak

hint-endgame-leak-relay =
    .lead = The trap kept the relay, and the beacon's config carries how its drop account logs in: read the file you already know, to the end this time (sudo cat), then open the relay with the callback credential as the password.
    .solution = sudo cat /var/lib/.sysupdate/.beacon, then ssh 203.0.113.9 (the callback is the password)
hint-endgame-leak-mirror =
    .lead = Look before you copy: read the handler's files on the relay (the runbook, the contacts, the splits, the captain's file), come back, make the case a folder, and bring the whole drop back with a recursive copy.
    .solution = ssh 203.0.113.9, read the files, exit; then mkdir -p ~/case, then scp -r 203.0.113.9:karenin ~/case/
hint-endgame-leak-verify =
    .lead = The drop keeps a manifest of its own book: check your mirror against it, from inside the folder, and every line should answer OK.
    .solution = cd ~/case/karenin, then sha256sum -c SHA256SUMS
hint-endgame-leak-bundle =
    .lead = One file travels better than a folder: pack the case into a compressed archive — the folder's layout rides inside it, and the manifest with it.
    .solution = tar -czf ~/case/karenin-archive.tar.gz -C ~/case karenin
hint-endgame-leak-encrypt =
    .lead = The intake should hold what it cannot read: encrypt the archive symmetrically — gpg asks for the passphrase twice, and the passphrase travels by a different road than the file.
    .solution = gpg -c ~/case/karenin-archive.tar.gz (the same passphrase twice)
hint-endgame-leak-transmit =
    .lead = The intake takes files, and it only counts what it cannot read: send the encrypted bundle to the intake's incoming folder — the address and the password are in Ghost_Net's message.
    .solution = scp ~/case/karenin-archive.tar.gz.gpg 198.51.100.250:incoming/
hint-endgame-leak-wipe =
    .lead = The counter-trace reads leftovers, not footsteps: now that the intake holds the bundle, the mirror, the readable archive and the implant's folder all go — the case emptied, /var/lib/.sysupdate with it.
    .solution = rm -r ~/case, then sudo rm -r /var/lib/.sysupdate
hint-endgame-leak-end =
    .lead = The chapter ends when the chain is complete: the book mirrored and verified, packed, encrypted, at the intake, and nothing left to read on your machine. Read back what the events told you.
    .solution = ls ~/case (it should be empty or gone), and ls on the intake's incoming folder
