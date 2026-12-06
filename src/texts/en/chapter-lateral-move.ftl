### Story "The Ghost Net", chapter "The Lateral Move": the consultant's own
### notes, synced to the room by their author; the crew's staging node; the
### decryption keys, published where the victims can read them.
### Addresses, file names, log lines and command outputs are not translated.

chapter-lateral-move = The Lateral Move
    .summary = The room kept more than your company's copies: the consultant synced his own working folder there, notes included. Follow his notes into the crew's staging node, read the decryption keys of every victim, and publish them where the victims can read them.

## Files

lateral-move-message-ghost-net =
    From: ghost_net (via the on-call relay)
    Tuesday 4 November, 03:58

    Same wallet on both sides — good work. Now hold on to your seat.

    The room keeps more than your company's copies. The consultant who
    installed the nightly job used the same room for his own working
    folder, and his notes travelled with everything else. People back up
    their own tracks to the safest place they know — and then the safest
    place they know is a machine somebody else can read.

    Go back to the room. Look under the synced copy of prod-srv-04, for
    what should never have been there. His notes open a door: the crew's
    staging node, the box where they stage their payloads and keep what
    their victims need most.

    Before you cross, read the paper. Until tonight you only read what
    your own side holds; the staging node is someone else's machine. So
    there is a mandate now: the three victims — Veloce-IT, the clinic,
    the transit cooperative — signed a joint incident mandate, counsel
    countersigned it, and the cybercrime unit holds a stamped copy. Its
    scope is one box: the crew's staging node, 198.51.100.77, and
    nothing behind it. Every command you run there is logged to the
    case file — that is the paper's price, and your shield.

    What you do behind that door is the reason I picked you. Read the
    keys. Then put them where the crews' own status pages serve from:
    the victims recover, without paying, and the subscription model
    loses its other end. Touch nothing else, and leave no name.

    — g_n

lateral-move-night-log =
    # Night log — 4 November

    - 00:23 root session from outside (auth.log)
    - .sysupdate under /var/lib (?) — COPIED, checksummed
    - "offsite storage services - EU region" — the room, the invoices, PHOBOS_GROUP
    - The consultant's notes (?) — the staging node (?)
    -

lateral-move-stage-readme =
    staging node — internal notes

    /srv/staging/keys/     one key per victim, named after them
    /srv/staging/publish/  what the victims' status pages serve

    Publication rule: a victim's key goes to publish/ when their window
    closes unpaid, for the "goodwill" press release. Never before — the
    keys are the only leverage the group holds.

## Events

## The ops watch: the meter of the design brief rides the staging
## session's output ([OPS WATCH: n%]); the thresholds live in the engine.

lateral-move-event-notes =
    The consultant's folder, inside the synced copy of prod-srv-04: the
    staging node's address and its password, under a heading that says
    "do not sync". It synced anyway — the job he installed pushed his
    own folder to the room he chose. The crew's ops box is at
    198.51.100.77, and the notes even say where the keys live.

lateral-move-event-connected =
    You are on the staging node. The crew's ops box: the payloads they
    stage, the windows they count, and the keys. You walked in through
    a credential that leaked from a backup room — remember how: not a
    zero-day, not a brute force. A comment in a script, synced nightly.

lateral-move-event-keys =
    The keys: one per victim, named after them, ready to hand out on
    schedule. Yours is there too — veloce-it-2026 — next to a clinic
    and a transit cooperative. This folder is the whole leverage of the
    subscription: without these files, the victims' encrypted data is
    gone for good. With them, nobody needs to pay anything.

lateral-move-event-published =
    Published: the keys are in the folder the victims' status pages
    serve. From now on, any victim who knows where to look recovers
    their files without paying — and the "goodwill press release" the
    crew kept as a carrot is worthless, because the press already has
    everything. The subscription's other end just came off.

lateral-move-event-warning =
    The staging node is taking notice: the crew's watcher logs every
    command of this session, a sweep from / is a shout, and publishing
    the keys is the loudest move of all. Finish what you came for, and
    go — an unwelcome guest does not linger on the ops box.

lateral-move-event-watched =
    The staging node dropped your session: the link was closed from the
    other side. The crew watches the account now, so the next visit
    starts already noticed — keep it short, take only what you still
    need, and leave no name.

lateral-move-event-end =
    Ghost_Net: "That is the trail closed end to end: the visits in the
    logs, the payments in the books, the storage behind them, and now
    the keys back with their owners. Copy nothing for yourself — the
    keys are where they belong. And leave the staging node exactly as
    it was, except for the folder that now serves them."

    Well done! You finished The Lateral Move.

    WHAT HAPPENED
    The consultant's own notes had synced to the backup room with his
    working folder: the staging node's address, an account, a password.
    On the crew's ops box sat the decryption key of every victim —
    Veloce-IT's own key included. Publishing the keys in the folder the
    victims' status pages serve lets every victim recover without
    paying, and takes the leverage out of the subscription.

    GOOD PRACTICE
    - Backups inherit every flaw of what they copy: a secret in a
      synced folder is a secret on every machine the backup reaches.
    - "Do not sync" is not a control. If a folder must not leave a
      machine, it must not be in the job's path at all.
    - One credential reused across trust boundaries turns a read-only
      foothold (a backup room) into a pivot (the adversary's own
      infrastructure). Separate accounts per role, per machine.
    - The decryption keys existed the whole time: a subscription's
      "unrecoverable without us" is a business claim, not a
      cryptographic one.

    THE DEFENDERS' SIDE
    - The crew's watch worked: every command was logged, the sweep was
      noticed, and the session was cut while it was still running.
      With the same logs, a defender could have ended this visit in
      one command. Log your own boxes the way the crew logs theirs.
    - The whole leverage sat in a plain folder, one cp away from being
      served to the world. Decryption keys belong offline — a key
      manager, an HSM, a safe — and "publish" should never be one
      careless command. If the crew can copy the keys that fast, so
      can anyone who lands once.
    - And the paper is the part that keeps you out of a cell: without
      the signed mandate, this visit is unauthorised access — a
      crime, even against criminals. The scope (one box), the logging
      to the case file, and the copy filed with the cybercrime unit
      are what turn a break-in into a documented incident response.

    DOCUMENTATION
    - ssh: https://man.openbsd.org/ssh
    - cp: https://man7.org/linux/man-pages/man1/cp.1.html
    - find: https://man7.org/linux/man-pages/man1/find.1.html
