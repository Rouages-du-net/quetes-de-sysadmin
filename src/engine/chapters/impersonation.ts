// Story "The Ghost Net" — chapter "The Voice on the Channel": no exploit,
// a conversation. Ghost_Net opens the facility's on-call dispatch channel
// as a local relay (a transcript log under ~/comms): the duty coordinator
// answers what the player appends to it. The dossier next to it holds the
// OSINT anchors gathered on the way (the contractor, the ticket in the
// shift log, the window, the scope): an answer anchored on them lowers
// the suspicion index, a generic one raises it — at 100% the coordinator
// locks the channel (the scaffold lets the player redial; the deepening
// will not). Two anchored answers and the coordinator hands the
// maintenance access over: the gateway relay that chapter 6 needs.
// Objective checked on the state: the coordinator's handover received
// (the relay, the account, the one-time code).
// Sources: https://man7.org/linux/man-pages/man1/echo.1.html,
// https://www.gnu.org/software/coreutils/manual/coreutils.html

import { d, f, type Chapter } from '../world';
import type { Game } from '../shell';
import { ghostWorld, file, said, HOME, PASSWORD } from './ghost-net';

export const CHANNEL = `${HOME}/comms/channel-04.log`;
// The suspicion index of the design brief, scaffold edition: it moves on
// every answer, and its display rides in the transcript itself.
export const SUSPICION_START = 25;
export const SUSPICION_GOOD = -15;
export const SUSPICION_BAD = 25;
export const SUSPICION_LOCK = 100;

/** The OSINT anchors: what an answer must stand on. */
export const OSINT_DOSSIER = `# OSINT dossier - the facility
- The cooling loop is serviced by Meridian Mechanical; their crews give
  no names, only ticket references.
- The duty board shows ticket ML-0417: "loop B pump sensor swap",
  window 02:00-04:00, second Tuesday of the month.
- Dispatch channel #04 takes maintenance calls during the window only;
  the duty coordinator answers. Anchored answers lower the suspicion
  index; generic ones raise it, and at 100% the channel locks.
- Meridian's scope this quarter: loop B sensors, nothing else.`;

/** The transcript as the relay seeds it, and what the coordinator says. */
export const OPENING = `[COMMS LINK: ON-CALL DISPATCH CHANNEL #04]
[DISPATCH_OPS] Maintenance window isn't on the board. Who is calling and why?
[SUSPICION INDEX: ${SUSPICION_START}%]`;
const TICKET_OK = `[DISPATCH_OPS] Hmm, your ticket reference matches the shift log. Keep it brief—we're running hot.`;
const HANDOVER = `[DISPATCH_OPS] Checked. ML-0417, loop B, the Meridian crew. The gate cleared you for the maintenance VLAN.
[DISPATCH_OPS] Relay 10.105.4.20, account svc-maint, one-time code K4RL-2207—valid until the window closes at 04:00. Keep it boring, keep it short.
[SESSION TEARDOWN]`;
const PUSHBACK = [
  `[DISPATCH_OPS] That's not an answer. Who is calling, and on what reference? Try again—with the details.`,
  `[DISPATCH_OPS] Running hot here. The window and the scope, or I close the channel.`,
];

const round1 = (reply: string) => /Meridian/i.test(reply) && /ML-0417/.test(reply);
const round2 = (reply: string) => /02:00/.test(reply) && /loop B|sensor/i.test(reply);

/** The suspicion index, moving on every answer; the handover is the chapter's end. */
export const suspicion = (j: Game) => j.state.suspicion as number;
export const handedOver = (j: Game) => j.state.handover === true;

function converse(j: Game): string | void {
  const log = j.find(CHANNEL);
  if (!log || log.type !== 'file' || typeof log.content !== 'string') return;
  const line = j.last.line;
  if (!/channel-04\.log/.test(line) || !line.includes('>>')) return;
  const say = (text: string) => {
    log.content += `\n${text}`;
    return text;
  };
  if (j.state.locked) {
    if (/REDIAL/i.test(line)) {
      j.state.locked = false;
      j.state.round = 1;
      j.state.suspicion = SUSPICION_START;
      log.content = OPENING;
      return '[RELAY] Channel #04 reopened. The coordinator is listening again.';
    }
    return;
  }
  if (/REDIAL/i.test(line)) return;
  const reply = line;
  const good = j.state.round === 1 ? round1(reply) : round2(reply);
  if (good) {
    j.state.suspicion = Math.max(0, suspicion(j) + SUSPICION_GOOD);
    if (j.state.round === 1) {
      j.state.round = 2;
      return say(`${TICKET_OK}\n[SUSPICION INDEX: ${suspicion(j)}%]`);
    }
    j.state.handover = true;
    return say(`${HANDOVER}\n[SUSPICION INDEX: ${suspicion(j)}%]`);
  }
  j.state.suspicion = suspicion(j) + SUSPICION_BAD;
  if (suspicion(j) >= SUSPICION_LOCK) {
    j.state.locked = true;
    return say(`${PUSHBACK[j.state.round as number - 1]}\n[DISPATCH_OPS] Channel closed. Maintenance calls go through the vendor's office in business hours.\n[SUSPICION INDEX: ${suspicion(j)}%]\n[CHANNEL LOCKED]`);
  }
  return say(`${PUSHBACK[j.state.round as number - 1]}\n[SUSPICION INDEX: ${suspicion(j)}%]`);
}

export const impersonation: Chapter = {
  id: 'impersonation',
  number: 5,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'crontab', 'ssh', 'cp', 'mkdir', 'mv', 'rm', 'du', 'df', 'echo', 'hostname', 'date', 'exit'],
  home: HOME,
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['osint', 'identity', 'handover', 'end'],
  password: PASSWORD,
  state: () => ({ round: 1, suspicion: SUSPICION_START }),
  afterCommand: converse,
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('impersonation-message-ghost-net')),
        'night_log.md': f(t('impersonation-night-log'), { lines: true }),
        'osint.md': f(OSINT_DOSSIER, { lines: true }),
        comms: d(
          { 'channel-04.log': f(OPENING, { lines: true }), README: f(t('impersonation-comms-readme'), { lines: true }) },
          undefined,
          { owner: 'you', mode: 'rwx------' },
        ),
      },
      etc: { 'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
    }),
  events: [
    { id: 'osint', condition: (j) => said(j, 'ML-0417'), message: (j) => j.t('impersonation-event-osint') },
    { id: 'identity', condition: (j) => j.state.round === 2, message: (j) => j.t('impersonation-event-identity') },
    { id: 'warning', condition: (j) => suspicion(j) >= 80 && j.state.locked !== true, message: (j) => j.t('impersonation-event-warning') },
    { id: 'locked', condition: (j) => j.state.locked === true, message: (j) => j.t('impersonation-event-locked') },
    { id: 'handover', condition: handedOver, message: (j) => j.t('impersonation-event-handover') },
    { id: 'end', condition: handedOver, message: (j) => j.t('impersonation-event-end') },
  ],
};
