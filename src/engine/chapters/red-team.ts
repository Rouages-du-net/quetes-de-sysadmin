// Red Team story: authorized penetration testing simulation
//
// This story teaches offensive security concepts in a SAFE, SIMULATED environment:
// - Reconnaissance with nmap
// - Vulnerability research with searchsploit
// - Exploitation with metasploit (simulated)
// - Post-exploitation (simulated)
//
// All CVEs are fictitious (CVE-2099-NNNN format)
// All actions are within an authorized, simulated penetration test

import { path, f, name, d, type Chapter } from '../world';
import type { Game, Shell } from '../shell';
import { PACKAGES, BASE_INSTALLED } from '../commands/apt';
import { VERSION_NMAP } from '../scan';
import { searchsploitState, type Vulnerability, type SearchsploitState } from '../searchsploit';
import { metasploitState, type Exploit, type MetasploitState, listExploits } from '../metasploit';

// The Red Team target machine
const M = '/home/penetration-tester';
const TARGET = 'redfort';
const TARGET_IP = '192.0.2.29';
const PASSWORD = 'RedTeam2024!';

// Fictitious CVE database for the story
const RED_TEAM_VULNS: Vulnerability[] = [
  {
    id: 'CVE-2099-5001',
    title: 'Apache HTTP Server Remote Code Execution',
    service: 'apache',
    version: '2.4.53',
    type: 'remote',
    description: 'A vulnerability in Apache HTTP Server allows remote attackers to execute arbitrary code via crafted HTTP requests',
    reference: 'EDB-ID:50001',
  },
  {
    id: 'CVE-2099-5002',
    title: 'OpenSSH User Enumeration',
    service: 'openssh',
    version: '8.9',
    type: 'remote',
    description: 'OpenSSH allows remote attackers to enumerate valid usernames via timing attacks',
    reference: 'EDB-ID:50002',
  },
  {
    id: 'CVE-2099-5003',
    title: 'Custom Web Application SQL Injection',
    service: 'custom-web-app',
    version: '1.0',
    type: 'web',
    description: 'The custom web application is vulnerable to SQL injection via the login parameter',
    reference: 'EDB-ID:50003',
  },
  {
    id: 'CVE-2099-5004',
    title: 'Samba Remote Code Execution',
    service: 'samba',
    version: '4.15.0',
    type: 'remote',
    description: 'A vulnerability in Samba allows remote code execution via specially crafted packets',
    reference: 'EDB-ID:50004',
  },
];

// Fictitious exploits for the story
const RED_TEAM_EXPLOITS: Exploit[] = [
  {
    id: 'exploit/unix/webapp/cve_2099_5003',
    name: 'Custom Web Application SQL Injection',
    description: 'Exploits SQL injection vulnerability in custom web application to gain remote code execution',
    cve: 'CVE-2099-5003',
    target: 'custom-web-app',
    targetVersion: '1.0',
    type: 'remote',
    platform: 'unix',
    canExploit: (game: Game) => {
      // Can exploit if we've scanned the target and found the vulnerability
      const state = searchsploitState(game);
      if (!state) return false;
      return state.searches?.some((s) => s.includes('custom-web-app') || s.includes('CVE-2099-5003')) ?? false;
    },
    onSuccess: (game: Game) => {
      // Mark that we've successfully exploited the target
      return 'Successfully exploited CVE-2099-5003! A reverse shell has been established.';
    },
  },
  {
    id: 'exploit/multi/http/apache_mod_cgi_bash_env_exec',
    name: 'Apache mod_cgi Bash Environment Variable Code Injection',
    description: 'Exploits Shellshock vulnerability in Apache mod_cgi',
    cve: 'CVE-2099-5001',
    target: 'apache',
    targetVersion: '2.4.53',
    type: 'remote',
    platform: 'unix',
    canExploit: (game: Game) => {
      const state = searchsploitState(game);
      if (!state) return false;
      return state.searches?.some((s) => s.includes('apache') || s.includes('CVE-2099-5001')) ?? false;
    },
    onSuccess: (game: Game) => {
      return 'Successfully exploited CVE-2099-5001! Command execution achieved on the target.';
    },
  },
];

// Chapter 1: Reconnaissance
// Objective: Perform reconnaissance on the target using nmap
const reconnaissanceSteps = ['welcome', 'scan', 'document', 'end'];

const reconnaissance: Chapter = {
  id: 'red-team-recon',
  number: 1,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'id', 'whoami', 'sudo', 'ss', 'nmap'],
  home: M,
  welcome: 'red-team-welcome.txt',
  names: true,
  final: 'end',
  steps: reconnaissanceSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    scan: {
      hosts: [
        {
          address: TARGET_IP,
          names: [TARGET, `${TARGET}.internal`],
          local: false,
          services: [
            { port: 22, service: 'ssh', product: 'OpenSSH 8.9' },
            { port: 80, service: 'http', product: 'Apache 2.4.53' },
            { port: 443, service: 'https', product: 'Apache 2.4.53' },
            { port: 445, service: 'microsoft-ds', product: 'Samba 4.15.0' },
          ],
          latency: 0.5,
        },
      ],
      scope: [TARGET_IP, TARGET, `${TARGET}.internal`],
    },
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    searchsploit: {
      vulnerabilities: RED_TEAM_VULNS,
      searches: [],
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'welcome.txt': f('red-team-welcome-txt', { lines: true }),
        'scope.txt': f('red-team-scope-txt', { lines: true }),
        'notes.md': f('red-team-notes-md', { lines: true, owner: 'penetration-tester' }),
      }),
    }),
};

// Chapter 2: Vulnerability Research
// Objective: Use searchsploit to find vulnerabilities for the services discovered
const vulnerabilityResearchSteps = ['welcome', 'search', 'analyze', 'document', 'end'];

const vulnerabilityResearch: Chapter = {
  id: 'red-team-vuln-research',
  number: 2,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'searchsploit'],
  home: M,
  welcome: 'red-team-vuln-welcome.txt',
  names: true,
  final: 'end',
  steps: vulnerabilityResearchSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    searchsploit: {
      vulnerabilities: RED_TEAM_VULNS,
      searches: [],
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'welcome.txt': f('red-team-vuln-welcome-txt', { lines: true }),
        'scope.txt': f('red-team-scope-txt', { lines: true }),
        'notes.md': f('red-team-notes-md', { lines: true, owner: 'penetration-tester' }),
        'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
      }),
    }),
};

// Chapter 3: Exploitation
// Objective: Use metasploit to exploit a vulnerability
const exploitationSteps = ['welcome', 'select', 'configure', 'exploit', 'verify', 'end'];

const exploitation: Chapter = {
  id: 'red-team-exploitation',
  number: 3,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano', 'msfconsole'],
  home: M,
  welcome: 'red-team-exploit-welcome.txt',
  names: true,
  final: 'end',
  steps: exploitationSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    searchsploit: {
      vulnerabilities: RED_TEAM_VULNS,
      searches: ['apache 2.4.53', 'custom-web-app'],
    },
    metasploit: {
      exploits: RED_TEAM_EXPLOITS,
      attempts: [],
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'welcome.txt': f('red-team-exploit-welcome-txt', { lines: true }),
        'scope.txt': f('red-team-scope-txt', { lines: true }),
        'notes.md': f('red-team-notes-md', { lines: true, owner: 'penetration-tester' }),
        'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
        'vulnerabilities.txt': f('red-team-vulnerabilities-txt', { lines: true }),
      }),
    }),
};

// Chapter 4: Post-Exploitation
// Objective: Document findings and clean up
const postExploitationSteps = ['welcome', 'document', 'cleanup', 'report', 'end'];

const postExploitation: Chapter = {
  id: 'red-team-post-exploit',
  number: 4,
  commands: ['ls', 'cd', 'pwd', 'cat', 'less', 'head', 'tail', 'grep', 'nano'],
  home: M,
  welcome: 'red-team-post-welcome.txt',
  names: true,
  final: 'end',
  steps: postExploitationSteps,
  password: PASSWORD,
  events: [],
  state: () => ({
    apt: {
      lists: true,
      installed: Object.fromEntries(BASE_INSTALLED.map((p) => [p, PACKAGES[p].version])),
      updates: {},
    },
    searchsploit: {
      vulnerabilities: RED_TEAM_VULNS,
      searches: ['apache 2.4.53', 'custom-web-app', 'samba 4.15.0'],
    },
    metasploit: {
      exploits: RED_TEAM_EXPLOITS,
      attempts: [
        {
          exploitId: 'exploit/unix/webapp/cve_2099_5003',
          success: true,
          timestamp: '2027-01-15T10:30:00Z',
          message: 'Successfully exploited CVE-2099-5003!',
        },
      ],
      session: {
        id: 1,
        type: 'shell',
        target: TARGET_IP,
        establishedAt: '2027-01-15T10:30:00Z',
      },
    },
  }),
  createWorld: () =>
    d({
      [M]: d({
        'welcome.txt': f('red-team-post-welcome-txt', { lines: true }),
        'scope.txt': f('red-team-scope-txt', { lines: true }),
        'notes.md': f('red-team-notes-md', { lines: true, owner: 'penetration-tester' }),
        'scan-results.txt': f('red-team-scan-results-txt', { lines: true }),
        'vulnerabilities.txt': f('red-team-vulnerabilities-txt', { lines: true }),
        'exploitation-results.txt': f('red-team-exploitation-results-txt', { lines: true }),
        'report.md': f('red-team-report-md', { lines: true, owner: 'penetration-tester' }),
      }),
    }),
};

export const redTeam = [reconnaissance, vulnerabilityResearch, exploitation, postExploitation];
