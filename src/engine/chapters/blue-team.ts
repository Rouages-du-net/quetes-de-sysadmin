// Blue Team story: incident response and detection
//
// This story teaches defensive security concepts:
// - Detecting attacks using logs and monitoring
// - Investigating incidents with rkhunter
// - Responding to and containing threats
// - Hardening systems
//
// All scenarios are simulated and educational

import { path, f, name, d, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { rkhunterState, type RkhunterState, runScan, formatResults } from '../rkhunter';

// The Blue Team server
const M = '/home/security-analyst';
const TARGET = 'blueshield';
const TARGET_IP = '192.0.2.32';
const PASSWORD = 'BlueTeam2024!';

// Chapter 1: Detection
// Objective: Detect suspicious activity using system logs
const detectionSteps = ['welcome', 'check-logs', 'identify-threats', 'document', 'end'];

const detection: Chapter = {
  id: 'blue-team-detection',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'journalctl'],
  home: M,
  welcome: 'blue-team-detection-welcome.txt',
  names: true,
  final: 'end',
  steps: detectionSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    listening: {
      '22': 'sshd',
      '80': 'nginx',
      '443': 'nginx',
    },
    logs: {
      // Simulated suspicious log entries
      '/var/log/auth.log': [
        'Jan 15 10:00:00 blueshield sshd[1234]: Failed password for root from 198.51.100.5 port 12345 ssh2',
        'Jan 15 10:01:00 blueshield sshd[1234]: Failed password for admin from 198.51.100.5 port 12346 ssh2',
        'Jan 15 10:02:00 blueshield sshd[1234]: Failed password for user from 198.51.100.5 port 12347 ssh2',
        'Jan 15 10:05:00 blueshield sshd[1235]: Accepted password for hacker from 198.51.100.5 port 12348 ssh2',
        'Jan 15 10:05:01 blueshield su[1236]: Session opened for user hacker by (uid=0)',
      ],
      '/var/log/syslog': [
        'Jan 15 10:06:00 blueshield systemd[1]: Started suspicious service',
        'Jan 15 10:06:01 blueshield cron[1237]: (hacker) CMD (/tmp/.malicious_script.sh)',
      ],
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'blue-team-detection-welcome.txt': f('blue-team-detection-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: 'security-analyst' }),
      }),
      '/var/log': d({
        'auth.log': f('blue-team-auth-log', { lines: true, owner: 'root' }),
        'syslog': f('blue-team-syslog', { lines: true, owner: 'root' }),
      }),
    }),
};

// Chapter 2: Investigation
// Objective: Use rkhunter to investigate the system for rootkits and malware
const investigationSteps = ['welcome', 'run-scan', 'analyze-results', 'document', 'end'];

const investigation: Chapter = {
  id: 'blue-team-investigation',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'rkhunter'],
  home: M,
  welcome: 'blue-team-investigation-welcome.txt',
  names: true,
  final: 'end',
  steps: investigationSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    // Simulate a compromised system with suspicious findings
    rkhunter: {
      findings: [
        {
          id: 'SSH-ROOT-LOGIN',
          type: 'warning',
          test: 'Root login allowed',
          description: 'SSH is configured to allow root login',
          detail: 'Root login should be disabled for security',
        },
        {
          id: 'PROC-MALICIOUS',
          type: 'warning',
          test: 'Suspicious process',
          description: 'Suspicious process found: /tmp/.malicious_script.sh',
          detail: 'PID: 12345, Command: /bin/bash /tmp/.malicious_script.sh',
        },
        {
          id: 'FILE-HIDDEN',
          type: 'warning',
          test: 'Suspicious file',
          description: 'Suspicious file found: /tmp/.hacker',
          detail: 'File exists and may be malicious',
        },
        {
          id: 'USER-HACKER',
          type: 'warning',
          test: 'Suspicious user account',
          description: 'Suspicious user account found: hacker',
          detail: 'This account may have been created by an attacker',
        },
        {
          id: 'PORT-BACKDOOR',
          type: 'warning',
          test: 'Suspicious listening port',
          description: 'Suspicious port open: 31337',
          detail: 'Service: backdoor',
        },
      ],
      scanned: false,
      summary: {
        warnings: 5,
        suspicious: 0,
        ok: 0,
      },
    },
    listening: {
      '22': 'sshd',
      '80': 'nginx',
      '443': 'nginx',
      '31337': 'backdoor',
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'blue-team-investigation-welcome.txt': f('blue-team-investigation-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: 'security-analyst' }),
        'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: 'security-analyst' }),
      }),
      '/tmp': d({
        '.hacker': f('blue-team-hacker-file', { lines: true, owner: 'hacker' }),
        '.malicious_script.sh': f('blue-team-malicious-script', { lines: true, owner: 'hacker' }),
      }),
    }),
};

// Chapter 3: Containment
// Objective: Contain the threat by isolating the compromised system
const containmentSteps = ['welcome', 'isolate', 'remove-threats', 'verify', 'document', 'end'];

const containment: Chapter = {
  id: 'blue-team-containment',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ufw', 'fail2ban'],
  home: M,
  welcome: 'blue-team-containment-welcome.txt',
  names: true,
  final: 'end',
  steps: containmentSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    rkhunter: {
      findings: [
        {
          id: 'SSH-ROOT-LOGIN',
          type: 'warning',
          test: 'Root login allowed',
          description: 'SSH is configured to allow root login',
          detail: 'Root login should be disabled for security',
        },
      ],
      scanned: true,
      summary: {
        warnings: 1,
        suspicious: 0,
        ok: 4,
      },
    },
    ufw: {
      rules: [],
      enabled: false,
    },
    fail2ban: {
      jails: [],
      enabled: false,
    },
    listening: {
      '22': 'sshd',
      '80': 'nginx',
      '443': 'nginx',
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'blue-team-containment-welcome.txt': f('blue-team-containment-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: 'security-analyst' }),
        'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: 'security-analyst' }),
        'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: 'security-analyst' }),
      }),
    }),
};

// Chapter 4: Hardening
// Objective: Harden the system against future attacks
const hardeningSteps = ['welcome', 'update', 'configure', 'verify', 'document', 'end'];

const hardening: Chapter = {
  id: 'blue-team-hardening',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ufw', 'fail2ban', 'apt'],
  home: M,
  welcome: 'blue-team-hardening-welcome.txt',
  names: true,
  final: 'end',
  steps: hardeningSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {
        'nginx': '1.18.0-6',
        'openssh-server': '8.9p1-3',
      },
    },
    rkhunter: {
      findings: [],
      scanned: true,
      summary: {
        warnings: 0,
        suspicious: 0,
        ok: 5,
      },
    },
    ufw: {
      rules: [
        { direction: 'incoming', action: 'deny', port: 22, proto: 'tcp' },
      ],
      enabled: true,
    },
    fail2ban: {
      jails: ['sshd'],
      enabled: true,
    },
    listening: {
      '22': 'sshd',
      '80': 'nginx',
      '443': 'nginx',
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'blue-team-hardening-welcome.txt': f('blue-team-hardening-welcome-txt', { lines: true }),
        'incident-log.md': f('blue-team-incident-log-md', { lines: true, owner: 'security-analyst' }),
        'scan-results.md': f('blue-team-scan-results-md', { lines: true, owner: 'security-analyst' }),
        'containment-steps.md': f('blue-team-containment-steps-md', { lines: true, owner: 'security-analyst' }),
        'hardening-report.md': f('blue-team-hardening-report-md', { lines: true, owner: 'security-analyst' }),
      }),
    }),
};

export const blueTeam = [detection, investigation, containment, hardening];
