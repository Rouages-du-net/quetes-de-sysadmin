### Story "The Ghost Net", chapter "The Hidden Partition": the evidence
### of the ransom payments, a purge coming at dawn. grep in the logs, the
### hidden directory, cp to the USB key, sha256sum of the copies.
### Addresses, file names, log lines and command outputs are not translated.

chapter-shadow-exfil = The Hidden Partition
    .summary = A root session from outside touched prod-srv-04 at 00:23, and the SOC is coming to "normalize" the machine at dawn. Find what the company hid in the logs and under /var/lib, and get it off the machine before the purge does.

## Files

shadow-exfil-message-ghost-net =
    From: ghost_net (via the on-call relay)
    Tuesday 4 November, 00:31

    You don't know me. I read the logs of the fleet for a living — and
    tonight I read yours.

    00:23:11, a root session on prod-srv-04 from outside, closed before
    anyone answered. That is not a scan. Somebody came for something, or
    left something.

    Look at /var/log/auth.log. Then ask yourself what the hidden folder
    named .sysupdate is doing under /var/lib: the dot keeps it out of a
    plain ls listing. The SOC lands at dawn to "normalize" the machine,
    which means wiping whatever it does not like, including what you
    found.

    One formality before you start, so the night stays clean: this is a
    documented incident, not a private hunt. Veloce-IT's counsel has
    signed the incident mandate — the origin of the paper you will see
    again — and it is filed with the cybercrime unit. The scope tonight
    is your own side only: your workstation, your employer's server,
    its logs. Everything you copy goes to the case file as evidence;
    nothing goes anywhere else.

    You have the night, but not all of it: their sweep is already
    running, and every command you type lands in its log — watch the
    counter it rides with. There is a USB key mounted at /media/usb.
    Copy everything before you touch anything else, and checksum the
    copies so you can prove they are what the machine held. When the
    sweep is done, the folder goes, the session goes, and the account
    is "normalized": the password is rotated, and sudo stops knowing
    you. What you haven't taken by then, you never will.

    — g_n

shadow-exfil-night-log =
    # Night log — 4 November

    - 00:23 root session from outside (auth.log)
    - .sysupdate under /var/lib (?)
    -

## Events

shadow-exfil-event-auth-line =
    00:23:11: a session opened for root from 198.51.100.89, closed before
    authentication ever completed. Read the lines around it: the invalid
    user at 23:40 came from the same address. That is reconnaissance,
    then a touch. grep -n on the log, with the address, lines up the
    whole visit.

shadow-exfil-event-hidden =
    The .sysupdate folder: a dot directory under /var/lib does not show
    in a plain ls (ls -a does). Nothing legitimate updates itself in
    /var/lib. Look inside (sudo ls -la), and read what is there.

shadow-exfil-event-ledger =
    Phobos_Group: the name of the crew that encrypted two of the
    company's file servers last spring. The ledger lists a payment every
    quarter, and the note says how it is booked. This is the proof that
    the "incident" was a subscription.

shadow-exfil-event-copied =
    All three pieces of evidence are on the USB key: the log, the
    ledger, the note. Keep them under a folder of their own — an
    evidence copy you cannot tell apart from the original is worth
    nothing.

shadow-exfil-event-checksum =
    sha256sum on the copies: one line per file, digest and name. The
    copies kept the original files' rights (a sudo cp copies as root),
    so read them as root: sudo sha256sum. Written down next to the
    originals' digests, that is the proof the copy was not touched
    between the machine and the room where you will hand it over.

shadow-exfil-event-warning =
    The sweep is at 60% and the night is not over: every command moves
    it, and the SOC's clock does not wait for your checksums. Finish
    the copies, run sha256sum, and be done before the counter is — the
    display rides with your output; watch it.

shadow-exfil-event-purge =
    The SOC's job ran: /var/lib/.sysupdate is gone — the folder, the
    ledger, the note, everything. This is what "normalize" means. And
    the account went with it: the password is rotated, the session is
    closed, and sudo no longer knows you. Officially, nothing ever
    happened here.

shadow-exfil-event-lost =
    The purge landed before the evidence did: the ledger and the note
    are gone with the folder, and no copy of them exists. The night is
    lost — leave the machine and come back: a fresh night restarts the
    sweep, and the reading you have already done goes faster the
    second time. The log line survived (logs are the SOC's own trail),
    but a log line without the ledger proves a visit, not a
    subscription.

shadow-exfil-event-end =
    Ghost_Net: "Good. The ledger, the note, the log line: three things
    the company will say never existed. Keep the checksums with the
    copies, and do not plug that key into anything Veloce-IT owns."

    Well done! You finished The Hidden Partition.

    WHAT HAPPENED
    The auth.log showed a root session from outside, closed before
    authentication completed, preceded by probing from the same address.
    A hidden directory under /var/lib held the payments ledger and the
    ransom terms: the "incident" of last spring was a subscription, paid
    quarterly and booked as storage services. While the SOC's sweep was
    still climbing, you copied the log line, the ledger and the note to
    the USB key, and checksummed the copies: when the purge lands, what
    it erases is the machine's copy, not the evidence.

    GOOD PRACTICE
    - Evidence first, analysis second: copy the original read-only, work
      on the copy, never on the live machine.
    - A checksum (sha256sum) written down at copy time proves later that
      the copy is the original.
    - Dot directories are invisible to a plain ls: audit with ls -la and
      find when you take over a machine.
    - An unexplained session in auth.log (root, from outside, preauth) is
      an incident, not noise.
    - Keep the copies off the machines the incident touches.

    DOCUMENTATION
    - grep: https://www.gnu.org/software/grep/manual/grep.html
    - sha256sum: https://www.gnu.org/software/coreutils/manual/coreutils.html#sha2-utilities
    - Debian wiki, securing a server: https://wiki.debian.org/Securing
