// Story "The Ghost Net" — chapter "Meltdown": two fronts, in the order the
// telemetry demands. On shadow, the sponsor's implant woke up when the
// repositories went dark: an out-of-place service (systemupd) beaconing to
// the handler's relay. Stabilize the host first: see the process and its
// connection (ps, ss), redirect the relay's name to the local trap
// (/etc/hosts via sudo tee), then contain it (systemctl stop and disable) —
// the trap keeps the relay's address, which is the thread the endgame
// pulls. Only then the industrial front: the maintenance VLAN relay from
// chapter 5 opens the facility's SCADA gateway, where loop B tripped on
// its protections while the implant probed it. Acknowledge the trips,
// ramp the pump down in stages, close the inlet valve only when the pump
// is slow — the protections revert anything done too fast (cavitation,
// locked rotors) and keep count: the third mechanical fault trips the
// drive for good, and the chapter ends unwon (re-opening the chapter
// makes a fresh run).
// Objective checked on the state: the implant contained (service stopped
// and disabled, its name trapped), and the loop at rest (interlocks
// acknowledged, pump at 0, inlet valve closed).
// Sources: https://man7.org/linux/man-pages/man1/systemctl.1.html,
// https://man7.org/linux/man-pages/man8/ss.8.html,
// https://man7.org/linux/man-pages/man5/hosts.5.html

import { d, f, type Chapter, type Directory, type InternalHost } from '../world';
import { newSystemd, type Systemd } from '../systemd';
import type { Game, Shell } from '../shell';
import { ghostWorld, file, HOME, IP, PASSWORD } from './ghost-net';

// The handler's relay the trap captures: the thread the endgame pulls.
export const HANDLER_RELAY = '203.0.113.9';
export const BEACON_HOST = 'cdn-updates.example';
// The maintenance relay and the one-time code of chapter 5's handover.
export const GATEWAY = '10.105.4.20';
export const GATEWAY_CODE = 'K4RL-2207';
export const SCADA = '/opt/scada';
const INTERLOCKS = `${SCADA}/interlocks`;
const PUMP = `${SCADA}/pump-speed`;
const VALVE = `${SCADA}/valve-inlet`;
// The protections' rules: nothing above 40% closes the valve, and the
// pump does not jump more than 40 points in one write. And they keep
// count: the third mechanical fault trips the drive for good.
const VALVE_LIMIT = 40;
const RAMP_LIMIT = 40;
const FAULT_LIMIT = 3;

const proc = (pid: number, user: string, command: string) => ({ pid, user, cpu: 0, mem: 0.3, command });
const BOOT = Date.UTC(2027, 10, 3, 21, 2, 0);
const NOW = Date.UTC(2027, 11, 4, 7, 15, 0);

export const IMPLANT_UNIT = `[Unit]
Description=System Update Service
After=network-online.target

[Service]
ExecStart=/var/lib/.sysupdate/systemupd --relay ${BEACON_HOST}:443 --interval 300
Restart=always

[Install]
WantedBy=multi-user.target`;

export const BEACON_CONFIG = `# systemupd - relay configuration
relay=${BEACON_HOST}:443
interval=300s
spool=/var/lib/.sysupdate/outbox
note: rotate the relay on every deployment`;

export const IMPLANT_BINARY = `#!/bin/sh
# the crew's rent collector: beacon, pull, sleep
while true; do nc ${BEACON_HOST} 443 </dev/null; sleep 300; done`;

/** The SCADA gateway, as the maintenance session sees it. */
function gatewayHost(): InternalHost {
  return {
    address: GATEWAY,
    domain: 'scada.facility.example',
    commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'echo', 'hostname', 'date', 'exit'],
    accounts: () => ({ users: { root: { uid: 0, group: 'root', home: '/root' }, you: { uid: 1000, group: 'you', home: '/home/you', gecos: 'maintenance relay' } }, groups: { root: { gid: 0, members: [] }, you: { gid: 1000, members: [] } } }),
    state: () => ({
      sshd: { load: { passwordauthentication: 'yes', pubkeyauthentication: 'yes' } },
      passwords: { you: GATEWAY_CODE },
    }),
    afterCommand: scadaGuard,
    createWorld: (t): Directory =>
      d(
        {
          etc: d({ hostname: file('gateway'), hosts: file(`127.0.0.1\tlocalhost\n::1\tlocalhost ip6-localhost ip6-loopback`, 'root', 'rw-r--r--') }, undefined, { owner: 'root' }),
          home: d({ you: d({}, undefined, { owner: 'you', mode: 'rwx------' }) }, undefined, { owner: 'root' }),
          root: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
          opt: d(
            {
              scada: d(
                {
                  interlocks: f(`PSL-220 low suction pressure - tripped\nLSL-231 low-low level - tripped\nPSV-310 relief valve - tripped\nSTATUS: ARMED`, { lines: true, owner: 'you' }),
                  'pump-speed': f('100', { lines: true, owner: 'you' }),
                  'valve-inlet': f('open', { lines: true, owner: 'you' }),
                  'loop-telemetry': f(`loop B - suction 2.1 bar, discharge 5.6 bar, flow 320 m3/h, level 71%\nstatus: tripped, pump at speed, valve open`, { lines: true, owner: 'you' }),
                  'README.txt': f(t('meltdown-scada-readme'), { lines: true, owner: 'you' }),
                },
                undefined,
                { owner: 'you', mode: 'rwxr-xr-x' },
              ),
            },
            undefined,
            { owner: 'root' },
          ),
          tmp: d({}, undefined, { owner: 'root', mode: 'rwxrwxrwt' }),
        },
        undefined,
        { owner: 'root' },
      ),
  };
}

/** The protections: refuse what the interlocks block, revert what would break the loop, and count the faults they revert. */
function scadaGuard(j: Game): string | void {
  const line = j.last.line;
  if (!line.includes('>')) return;
  const read = (p: string) => {
    const n = j.find(p);
    return n?.type === 'file' && typeof n.content === 'string' ? n.content : '';
  };
  const write = (p: string, v: string) => {
    const n = j.find(p);
    if (n?.type === 'file') n.content = `${v}\n`;
  };
  const armed = () => read(INTERLOCKS).includes('ARMED');
  // The drive's lockout, after the third mechanical fault: the loop
  // ignores its operator until the panel key resets it (the relay does
  // not carry the key), so the loop cannot reach its rest state again.
  if (j.state.tripped === true) {
    if (/pump-speed/.test(line)) {
      write(PUMP, String((j.state.lastPump as number) ?? 0));
      return j.t('meltdown-fault-lockout');
    }
    if (/valve-inlet/.test(line)) {
      write(VALVE, 'open');
      return j.t('meltdown-fault-lockout');
    }
    if (/interlocks/.test(line)) return j.t('meltdown-fault-lockout');
    return;
  }
  const fault = (message: string) => {
    const n = ((j.state.faults as number | undefined) ?? 0) + 1;
    j.state.faults = n;
    j.state.faulted = true;
    if (n >= FAULT_LIMIT) {
      write(PUMP, '0');
      j.state.lastPump = 0;
      j.state.tripped = true;
      return `${message}\n${j.t('meltdown-fault-lockout')}`;
    }
    return `${message}\n[PROTECTION FAULTS: ${n}/${FAULT_LIMIT}]`;
  };
  if (/interlocks/.test(line)) {
    j.state.acked = !armed();
    return;
  }
  if (/pump-speed/.test(line)) {
    const value = parseInt(read(PUMP).trim(), 10);
    if (Number.isNaN(value)) return;
    if (armed()) {
      write(PUMP, String((j.state.lastPump as number) ?? 100));
      return j.t('meltdown-reject-interlocks');
    }
    const prev = (j.state.lastPump as number) ?? 100;
    if (prev - value > RAMP_LIMIT) {
      write(PUMP, String(prev));
      return fault(j.t('meltdown-fault-ramp'));
    }
    j.state.lastPump = value;
    return;
  }
  if (/valve-inlet/.test(line)) {
    if (read(VALVE).includes('closed') && ((j.state.lastPump as number) ?? 100) > VALVE_LIMIT) {
      write(VALVE, 'open');
      return fault(j.t('meltdown-fault-cavitation'));
    }
  }
}

/** Part one, read on shadow's own state: the implant contained. */
const implant = (j: Game) => ((j as Shell).state.systemd as Systemd | undefined)?.services?.systemupd;
export const contained = (j: Game) => implant(j)?.state === 'inactive' && implant(j)?.active === false;

/** Part two, read on the gateway's files: the loop at rest. */
export const gateway = (j: Game) => (j as Shell).internal('gateway');
const readOn = (j: Game, p: string) => {
  const n = gateway(j)?.find(p);
  return n?.type === 'file' && typeof n.content === 'string' ? n.content : '';
};
export const interlocksAcked = (j: Game) => readOn(j, INTERLOCKS).includes('ACKNOWLEDGED');
export const pumpAt = (j: Game) => parseInt(readOn(j, PUMP).trim(), 10);
export const valveClosed = (j: Game) => readOn(j, VALVE).includes('closed');
export const loopAtRest = (j: Game) => pumpAt(j) === 0 && valveClosed(j) && interlocksAcked(j);

/** The mechanical faults the loop's protections have counted, and the drive's lockout. */
export const faultsOf = (j: Game) => (gateway(j)?.state.faults as number | undefined) ?? 0;
export const tripped = (j: Game) => gateway(j)?.state.tripped === true;

export const meltdown: Chapter = {
  id: 'meltdown',
  number: 6,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'find', 'sudo', 'crontab', 'ssh', 'cp', 'mkdir', 'mv', 'rm', 'du', 'df', 'echo', 'ps', 'ss', 'systemctl', 'tee', 'hostname', 'date', 'exit'],
  home: HOME,
  welcome: 'message_from_ghost_net.txt',
  final: 'end',
  steps: ['implant', 'contained', 'gateway', 'interlocks', 'ramp', 'shutdown', 'end'],
  password: PASSWORD,
  hosts: {
    gateway: gatewayHost(),
  },
  state: () => ({
    systemd: newSystemd('shadow', BOOT, NOW, {
      ssh: { description: 'OpenBSD Secure Shell server', active: true, executable: 'sshd', process: [proc(642, 'root', 'sshd: /usr/sbin/sshd -D')] },
      cron: { description: 'Regular background program processing daemon', active: true, executable: 'cron', process: [proc(588, 'root', '/usr/sbin/cron -f')] },
      systemupd: {
        description: 'System Update Service',
        active: true,
        executable: '/var/lib/.sysupdate/systemupd',
        process: [proc(1988, 'root', `/var/lib/.sysupdate/systemupd --relay ${BEACON_HOST}:443 --interval 300`)],
      },
    }),
    established: [{ proto: 'tcp', state: 'ESTAB', local: { address: IP, port: 49152 }, peer: { address: HANDLER_RELAY, port: 443 }, process: 'systemupd', pid: 1988 }],
  }),
  createWorld: (t) =>
    ghostWorld(t, {
      home: {
        'message_from_ghost_net.txt': f(t('meltdown-message-ghost-net')),
        'night_log.md': f(t('meltdown-night-log'), { lines: true }),
      },
      etc: {
        'cron.d': d({ README: file('# Files here run as their name says; see cron(8). This one only says where the job lives.', 'root', 'r--r--r--') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }),
        systemd: d({ system: d({ 'systemupd.service': f(IMPLANT_UNIT, { lines: true, owner: 'root' }) }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }),
      },
      usr: { bin: d({ 'offsite-sync': file(t('backup-room-offsite-sync'), 'root', 'rwxr-xr-x') }, undefined, { owner: 'root', mode: 'rwxr-xr-x' }) },
      var: {
        lib: {
          '.sysupdate': d(
            {
              systemupd: f(IMPLANT_BINARY, { lines: true, owner: 'root', mode: 'rwxr-xr-x' }),
              '.beacon': f(BEACON_CONFIG, { lines: true, owner: 'root' }),
              outbox: d({}, undefined, { owner: 'root', mode: 'rwx------' }),
            },
            undefined,
            { owner: 'root', mode: 'rwx------' },
          ),
        },
      },
    }),
  events: [
    { id: 'implant', condition: (j) => j.last.output.includes('systemupd'), message: (j) => j.t('meltdown-event-implant') },
    { id: 'contained', condition: contained, message: (j) => j.t('meltdown-event-contained') },
    { id: 'fault', condition: (j) => faultsOf(j) >= 1, message: (j) => j.t('meltdown-event-fault') },
    { id: 'tripped', condition: tripped, message: (j) => j.t('meltdown-event-tripped') },
    { id: 'gateway', condition: (j) => !!gateway(j), message: (j) => j.t('meltdown-event-gateway') },
    { id: 'interlocks', condition: interlocksAcked, message: (j) => j.t('meltdown-event-interlocks') },
    { id: 'ramp', condition: (j) => pumpAt(j) <= 40 && pumpAt(j) > 0, message: (j) => j.t('meltdown-event-ramp') },
    { id: 'shutdown', condition: loopAtRest, message: (j) => j.t('meltdown-event-shutdown') },
    { id: 'end', condition: (j) => contained(j) && loopAtRest(j), message: (j) => j.t('meltdown-event-end') },
  ],
};
