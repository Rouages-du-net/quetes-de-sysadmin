### Story "The Ghost Net", chapter "Meltdown": two fronts, in the order the
### telemetry demands — the implant on your own machine first, the industrial
### loop second. The trap keeps the handler's relay; the loop comes to rest
### through its protections, not against them.
### Addresses, file names, log lines and command outputs are not translated.

chapter-meltdown = Meltdown
    .summary = The sponsor's implant woke on your own machine, and the facility's cooling loop tripped on its protections while it was probed. Two fronts, one order: contain the beacon first (see it, trap its relay, stop and disable it), then bring loop B to rest the way the interlocks demand — acknowledge, ramp in stages, close the valve slow.

## Files

meltdown-message-ghost-net =
    From: ghost_net (via the on-call relay)
    Tuesday 4 November, 07:15

    The empty rooms were noticed higher up. Something woke on your own
    machine an hour ago: a service out of place, beaconing home on a
    schedule. The crews you have followed were renters. This one has a
    landlord.

    Two fronts, and the order matters. Your machine first: see the
    process and where it calls (ps, ss, and its config under
    /var/lib/.sysupdate), point the relay's name at your local trap,
    and only then stop and disable the service — contained, not
    deleted: what it says to its relay is worth keeping. The trap will
    log the address. Keep it. It is the thread the endgame pulls.

    Then the facility. The maintenance relay you were handed opens the
    SCADA gateway, and loop B is standing on its protections: it
    tripped while the implant probed it, and the interlocks are armed.
    You do not fight them and you do not silence them — you read them,
    acknowledge them, and bring the loop down the way the operating
    note says: the pump in stages, the valve when the pump is slow.
    A cooling loop brought down abruptly can fault its own hardware,
    and the crew would love the distraction.

    On the paper: the maintenance access was handed over in chapter
    5's conversation, and the mandate's addendum covers tonight's use
    of it — and only that use. The loop tripped while the implant
    probed the facility; leaving it standing at speed with the valve
    open is the crew's mess left to fault someone's hardware. So the
    addendum authorises bringing it to rest exactly as the operating
    note demands, and nothing beyond: no improvements, no experiments,
    nothing a morning crew would call a change. You are a careful
    technician tonight, not an operator.

    The implant first. Then the loop. Then you can breathe.

    — g_n

meltdown-night-log =
    # Night log — 4 November

    - 00:23 root session from outside (auth.log)
    - .sysupdate — COPIED, checksummed
    - the room, the invoices, PHOBOS_GROUP
    - the staging node — keys PUBLISHED
    - both repositories GONE — the trace found empty rooms
    - the dispatch channel — the maintenance access HANDED OVER
    - a beacon on my own machine (?) — the relay (?)
    - the facility's loop, tripped (?) — the gateway (?)
    -

meltdown-scada-readme =
    loop B — operating note (read before touching anything)

    - The loop tripped on its protections while the network was
      probed: the interlocks are standing and armed. A setpoint is
      refused while they are. Acknowledge the trips first (a human
      saw them), then work.
    - The pump follows its inertia: ramp it down in stages, never
      more than 40 points in one move. A jump is how bearings and
      seals die.
    - The inlet valve closes only when the pump runs at 40% or less:
      closing it at full speed cavitates the pump, and the mechanical
      protection slams the valve back open.
    - At rest: interlocks acknowledged, pump at 0, inlet valve closed.

## Command messages

meltdown-reject-interlocks =
    setpoint rejected: the interlocks are armed (see /opt/scada/interlocks)
    — acknowledge the trips before touching the setpoints.

meltdown-fault-ramp =
    mechanical protection: pump speed change too abrupt — the drive
    refused it and held the previous speed. Ramp in stages.

meltdown-fault-cavitation =
    mechanical protection: cavitation risk — closing the inlet valve
    at this speed slams it back open. Slow the pump below 40% first.

meltdown-fault-lockout =
    drive lockout: the third mechanical fault trips the VFD for good —
    the pump coasts down, the inlet valve stays open, and the loop
    ignores its operator until the panel key resets it. The maintenance
    relay does not carry the key: the loop is beyond reach this run.
    Leave the chapter and come back for a fresh one.

## Events

meltdown-event-implant =
    The process out of place: systemupd, running from
    /var/lib/.sysupdate — the folder the company pretended did not
    exist, now a home for someone else's service. Its config names the
    relay it calls (cdn-updates.example:443), and ss shows the
    connection alive to 203.0.113.9. Your machine has been a
    listening post; the good news is that it phones home on a schedule,
    and a schedule is something you can trap.

meltdown-event-contained =
    Contained, and the trap talked: the beacon that called
    cdn-updates.example after the name was redirected landed on your
    own machine, and the capture log holds the handler's relay —
    203.0.113.9. The service is stopped and disabled: it will not come
    back with the next boot. Deleted it would have been quieter — and
    a deleted implant tells no one where it was calling.

meltdown-event-fault =
    The mechanical protection tripped and reverted what you did: the
    loop protects its hardware against its own operator. Nothing is
    broken — this time. The protections keep count, and at the third
    mechanical fault the drive locks out for good. The operating note's
    order is not decoration: acknowledge, ramp in stages, close the
    valve slow.

meltdown-event-tripped =
    The third mechanical fault trips the drive for good: the pump
    coasts down, the inlet valve stays open, and the lockout ignores
    everything the relay sends. The loop cannot reach its rest state in
    this run — leave the chapter and come back for a fresh one.

meltdown-event-gateway =
    The maintenance VLAN, through the door chapter 5 opened: the SCADA
    gateway, and under /opt/scada the loop B console as files — the
    interlocks and their trips, the pump speed, the inlet valve, the
    telemetry. The loop tripped while the implant probed the facility:
    protections standing, pump still at speed, valve open. This is
    where impatience breaks pumps.

meltdown-event-interlocks =
    Acknowledged: the trips are marked as seen, and the gateway accepts
    setpoints again. Acknowledging is not silencing — the protections
    stay armed behind the acknowledgement, and they will still revert
    anything done too fast. They are the loop's memory of what
    yesterday's probing nearly cost.

meltdown-event-ramp =
    The pump is below 40% and following its inertia down. This is the
    window the operating note reserved for the valve: at this speed,
    closing the inlet valve is a controlled move, not a cavitation.
    The last stages of the ramp take the pump to 0.

meltdown-event-shutdown =
    Loop B at rest: interlocks acknowledged, pump at 0, inlet valve
    closed — no cavitation, no locked rotor, no fault on the
    maintenance log. The gateway now looks exactly like what the
    morning crew expects: a loop that a careful technician stopped.
    Nothing here says intruder, and nothing here says accident.

meltdown-event-end =
    Ghost_Net: "Contained, not deleted — the trap kept the relay, and
    the relay is a name with a landlord. The loop is at rest, and the
    morning crew will find it boring, which is the highest compliment
    an intervention can earn. Now sit down: the relay's address is the
    first thread of the endgame, and pulling it will be loud."

    Well done! You finished Meltdown.

    WHAT HAPPENED
    The sponsor's implant woke on your own machine: a fake system
    update service beaconing to the handler's relay on a schedule.
    You stabilized the host first — saw the process and its live
    connection, pointed the relay's name at your local trap, then
    stopped and disabled the service, keeping the captured relay
    address for the endgame. Only then the industrial front: through
    the maintenance access, you acknowledged loop B's tripped
    interlocks, ramped the pump down in stages, and closed the inlet
    valve at low speed — the protections reverting the moves that
    would have faulted the hardware.

    GOOD PRACTICE
    - A schedule is a handle: a beacon that calls home every five
      minutes can be trapped, counted, and identified without waking
      it. Contain before you delete — a live relay address is
      evidence.
    - Stop and disable, not just kill: a service with Restart=always
      comes back, and one that is enabled comes back with the boot.
    - On industrial controls, the interlocks are the machine's
      experience made executable: acknowledge a trip, never silence
      it, and let the ramp rates — not your deadline — set the pace.
    - Change one setpoint at a time and read the telemetry between
      moves: a loop tells you what it thinks of your last change
      before you make the next one.

    THE DEFENDERS' SIDE
    - The loop was brought to rest the way the operating note demands,
      and that is the whole of what a visitor should ever do: the
      real fix for an intruder on the maintenance VLAN is not
      touching a live plant at all. Acknowledge, ramp, close —
      nothing more. A setpoint you "improve" is a change the plant's
      owner never agreed to.
    - The ethical outcome of finding a route into a SCADA gateway is
      reporting it: to the plant's operators, the maintenance relay's
      owner, the cybercrime unit's file. An unreported door stays
      open; a reported one gets closed for everyone.
    - The interlocks and the mechanical protections did their job
      against the probing, and again against the visitor: they are
      the machine's own defenders. Fund them, test them, never wire
      around them — the day they save the plant, they will look like
      paperwork that slowed somebody down.

    DOCUMENTATION
    - systemctl: https://man7.org/linux/man-pages/man1/systemctl.1.html
    - ss: https://man7.org/linux/man-pages/man8/ss.8.html
    - hosts: https://man7.org/linux/man-pages/man5/hosts.5.html
