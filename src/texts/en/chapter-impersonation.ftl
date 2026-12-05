### Story "The Ghost Net", chapter "The Voice on the Channel": no exploit, a
### conversation. The dispatch channel as a local relay; the OSINT anchors;
### the suspicion index; the maintenance access handed over.
### Addresses, file names, log lines and command outputs are not translated.

chapter-impersonation = The Voice on the Channel
    .summary = No exploit this time: a phone call. Ghost_Net opens the facility's on-call dispatch channel as a relay, and the duty coordinator answers what you append to it. Anchor every answer on the dossier's facts — the contractor, the ticket, the window, the scope — or the suspicion index climbs toward a lockout.

## Files

impersonation-message-ghost-net =
    From: ghost_net (via the on-call relay)
    Tuesday 4 November, 06:40

    The repositories are gone, and the handler's trace ended in empty
    rooms. Now comes the part no terminal will do for you: a voice.

    The facility's on-call dispatch channel takes maintenance calls
    during the window only, and the duty coordinator answers. I opened
    the channel as a relay on your machine: the transcript sits in
    ~/comms, the protocol in its README, and the dossier beside it
    holds every fact you have gathered on the way. The contractor.
    The ticket in the shift log. The window. The scope.

    The coordinator has one instrument, and you will feel it all
    along: the suspicion index. An answer anchored on the dossier's
    facts lowers it. A vague one — urgency, names dropped, pressure —
    raises it, and at the top the channel locks. The crews you have
    seen so far used zero-days and stolen credentials. The cheap tool
    is a confident voice on a quiet channel, and it works because the
    other side is tired.

    What you are after: the maintenance access. The coordinator hands
    it over when your answers sound like the crew's own.

    One line on the paper, because you will ask: the addendum covers
    this conversation — a controlled engagement with the dispatch
    channel, to obtain the maintenance access that bringing the loop
    to rest needs. It covers the conversation, not the habit: what
    this chapter teaches a dispatcher to check is exactly what you
    are exploiting, and the transcript goes to the case file so the
    channel's owner can harden against it.

    — g_n

impersonation-night-log =
    # Night log — 4 November

    - 00:23 root session from outside (auth.log)
    - .sysupdate — COPIED, checksummed
    - the room, the invoices, PHOBOS_GROUP
    - the staging node — keys PUBLISHED
    - both repositories GONE — the trace found empty rooms
    - the dispatch channel (?) — the maintenance access (?)
    -

impersonation-comms-readme =
    The relay opens the on-call dispatch channel #04 as a local log.

    - Read the transcript: cat ~/comms/channel-04.log
    - Answer by appending your line, the way a crew would speak:
      echo "[YOU] your answer" >> ~/comms/channel-04.log
    - The coordinator's reply is appended to the log, and shown after
      your command. The [SUSPICION INDEX] line tells you how you sound.
    - Anchor every answer on the dossier (~/osint.md): the contractor,
      the ticket, the window, the scope. Generic answers climb the
      index; at 100% the channel locks.
    - If it locks, the window is over: the coordinator does not call
      back into a flagged line. Leave the chapter and come back for a
      fresh call — the habit to build is not needing it.

## Events

impersonation-event-osint =
    The dossier: the contractor's name (Meridian Mechanical), the
    ticket in the public duty board (ML-0417), the window (02:00-04:00,
    second Tuesday), the scope (loop B pump sensor swap, nothing else).
    This is what a real crew would have gathered before dialing — and
    what every answer of yours must stand on. The coordinator cannot
    tell a stolen voice from a real one when the facts match the
    shift log.

impersonation-event-identity =
    The coordinator bought the identity: the ticket reference matches
    the shift log, and the channel stays open. "Keep it brief — we're
    running hot" is not small talk: it is the sound of a door held
    open by someone in a hurry. The next answer carries the window and
    the scope, or the index starts climbing.

impersonation-event-warning =
    The index is at 80% and the coordinator's replies got shorter:
    one more generic answer and the channel locks. Slow down. The
    answer is in the dossier — the window, the scope, the exact
    wording a crew would use. Urgency is the imposter's tell, not
    the coordinator's.

impersonation-event-locked =
    The channel locked: at 100% the coordinator routes maintenance
    calls to the vendor's office in business hours, and a vendor's
    office keeps records. The lockout is terminal — nobody calls back
    into a flagged line, and the window closes with it. Leave the
    chapter and come back for a fresh call; the habit to build is not
    needing it.

impersonation-event-handover =
    Handover: the gate cleared "the Meridian crew" for the maintenance
    VLAN. Relay 10.105.4.20, account svc-maint, one-time code K4RL-2207,
    valid until the window closes at 04:00. No exploit was run, no
    password was cracked — a voice, anchored on public facts, on a
    channel that was answered because it always is. That access is the
    door to the facility's industrial controls.

impersonation-event-end =
    Ghost_Net: "You got the access the boring way: the facts, the
    window, the tone. Keep the code — the next door is made of pumps,
    and it does not forgive improvisation."

    Well done! You finished The Voice on the Channel.

    WHAT HAPPENED
    No exploit this time: the chapter was a conversation on the
    facility's on-call dispatch channel. Answers anchored on the
    dossier's facts — the contractor, the ticket in the shift log, the
    window, the scope — lowered the suspicion index, and the duty
    coordinator handed the maintenance access over: a relay, an
    account, a one-time code.

    GOOD PRACTICE
    - A channel that answers because it always answers is an attack
      surface: verify the caller, not the story. A reference that
      matches a public duty board is not identity.
    - Dispatchers: make the caller carry the facts (the ticket's
      scope, the loop's name) instead of confirming them. Every fact
      you give away is a fact an imposter can reuse.
    - Generic urgency is the tell. Real crews are boring: references,
      windows, scopes.
    - A lockout is a detection. Treat it as an incident, not as a
      blocked call.

    DOCUMENTATION
    - echo: https://man7.org/linux/man-pages/man1/echo.1.html
    - Coreutils: https://www.gnu.org/software/coreutils/manual/coreutils.html
