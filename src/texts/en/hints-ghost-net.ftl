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
