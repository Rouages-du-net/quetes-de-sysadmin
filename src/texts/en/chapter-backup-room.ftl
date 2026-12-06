### Story "The Ghost Net", chapter "The Backup Room": the ledger is booked
### as "offsite storage services"; the nightly job's script holds the room's
### credentials, and the room keeps a copy of the folder the company denies.
### Addresses, file names, log lines and command outputs are not translated.

chapter-backup-room = The Backup Room
    .summary = The ledger is booked as "offsite storage services". Find where the nightly job really copies to, get in with what its script leaves lying around, and read what the room keeps: a synced copy of the folder the company denies, and the invoices that match the payments.

## Files

backup-room-message-ghost-net =
    From: ghost_net (via the on-call relay)
    Tuesday 4 November, 02:47

    Checked your copies: the digests match, the work is clean. Now the
    interesting line is the one you did not quote.

    "Booked as offsite storage services - EU region."

    Storage has an address. Your servers run a nightly copy job to a
    machine your documentation never mentions — the consultant's job, the
    one nobody remembers signing. Root's crontab knows it, and the script
    it runs knows more than it should: people write credentials into
    scripts the way other people leave keys under the mat.

    Read the job. Follow it to the room it copies to. Then look at what
    the room keeps for your company, and at what your company pays the
    room. On the paper: the mandate covers the estate your company
    pays for — the room is booked as its own storage, so reading what
    it holds about you is in scope, and nothing beyond the reading is.
    Read, note, and touch nothing: a room like that watches what
    leaves, and tonight you are only listening.

    — g_n

backup-room-night-log =
    # Night log — 4 November

    - 00:23 root session from outside (auth.log)
    - .sysupdate under /var/lib (?) — COPIED, checksummed
    - "offsite storage services - EU region" (?)
    -

backup-room-offsite-sync =
    #!/bin/sh
    # The offsite copy, nightly — installed by "the consultant" (2025).
    # The room takes one password for whoever holds it, job or person:
    # Vx4mTq9wL2ZpR7kD-h3Ns
    # (J. says never put this in a ticket. So it is here instead.)
    rsync -a --delete /srv/volatile/ vault.internal:/srv/vault/prod-srv-04/
    rsync -a /var/lib/.sysupdate/ vault.internal:/srv/vault/prod-srv-04/.sysupdate/

backup-room-vault-readme =
    The room takes what the job sends, keeps it as long as the invoice is
    paid, and does not ask where the files come from.

    /srv/vault/<machine>/   the nightly copies, as they arrived
    /srv/vault/invoices/    the quarter's paperwork

## Events

backup-room-event-job =
    A nightly job nobody remembers signing: /usr/local/bin/offsite-sync,
    from root's crontab, every night at 02:30. Read the script itself
    (sudo cat /usr/local/bin/offsite-sync) — scheduled commands are only
    as quiet as whatever they run.

backup-room-event-script =
    There it is: the room's password, written in the script itself, two
    lines below the comment that says never to write it in a ticket.
    This is how credentials leak on real fleets — not through the front
    door, but through a file someone had to hand to a consultant in
    2025. The job pushes /srv/volatile, and one more folder:
    /var/lib/.sysupdate. The company copies the folder it denies off
    the premises, every night.

backup-room-event-connected =
    You are in — the leaked password opened the room. A machine the
    documentation does not name, that answers on the internal network,
    that keeps whatever the job sends. You walked in with a credential
    that was never yours: read with its eyes, and remember that
    everything you type here is a guest's keystrokes in someone else's
    house.

backup-room-event-ledger-copy =
    The room keeps its own copy of .sysupdate: the ledger, the note, the
    whole hidden folder, synced nightly. So the "folder that does not
    exist" has been leaving the building at 02:30 for months. Whoever
    holds this room holds the same proof you carry on your USB key —
    and whichever of you pays the room's invoices pays for the storage.

backup-room-event-invoice =
    The invoices: "offsite storage, EU region", one per quarter, in
    bitcoin, through the Cayman wallet, with the same references as the
    ledger — PHOBOS_GROUP. The storage service your books pay is the
    same crew your incident team negotiated with. You are reading the
    subscription's paperwork from the provider's side.

backup-room-event-warning =
    The room's telemetry is taking notice: every command of this session
    lands in a log somebody reads, and a sweep from / is a shout. Finish
    the reads you came for, and go — a quiet guest does not wander.

backup-room-event-watched =
    The SOC closed your session on vault: the connection was cut from the
    other side. They are watching the backup account now, so the next
    visit starts already noticed — keep it short, keep it quiet, and take
    only what you still need.

backup-room-event-end =
    Ghost_Net: "Good. Same wallet on both sides: the ledger's payments
    and the room's invoices. That is the trail from the books to the
    crew. Leave the room exactly as you found it — we are not done with
    it, and neither, I think, are they."

    Well done! You finished The Backup Room.

    WHAT HAPPENED
    Root's crontab ran a nightly "offsite sync" nobody could attribute,
    to a machine missing from the documentation. Its script held the
    backup account's password in a comment — a credential written where
    anyone with root (or a leaked backup of the file) can read it. The
    job shipped /var/lib/.sysupdate itself: the company replicated the
    folder it denies. On the backup host, the synced copy of the hidden
    folder sat next to quarterly invoices — same wallet, same
    references as the ledger. The "storage provider" is Phobos_Group.

    GOOD PRACTICE
    - A credential in a script is a credential on every backup, every
      mirror and every ticket that file ever touched. Keep secrets out
      of scripts; give jobs a key that cannot log in anywhere else.
    - Follow the data, not the org chart: what a machine sends at night
      says more than what its documentation claims.
    - An inventory that misses a machine is an incident surface: the
      backup room was inside the trust boundary and outside the books.
    - Read-only is a stance: on a host you do not own, observe, note,
      and change nothing.

    DOCUMENTATION
    - ssh: https://man.openbsd.org/ssh
    - crontab: https://man7.org/linux/man-pages/man5/crontab.5.html
    - rsync: https://download.samba.org/pub/rsync/rsync.html
