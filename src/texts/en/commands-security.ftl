# searchsploit, rkhunter and msfconsole: the security tools' own output
# (the three simulated tools of the Red Team and Blue Team stories).
# Every key is used by src/engine/{searchsploit,rkhunter,metasploit}.ts
# and their commands/ counterparts.

# --- searchsploit (src/engine/searchsploit.ts, commands/searchsploit.ts) ---

searchsploit-none = No vulnerabilities found.
searchsploit-table-title = Exploit Title
searchsploit-table-path = Path
searchsploit-field-title = Title
searchsploit-field-cve = CVE
searchsploit-field-service = Service
searchsploit-field-version = Version
searchsploit-field-type = Type
searchsploit-field-description = Description
searchsploit-field-reference = Reference
searchsploit-field-path = Path
searchsploit-option-requires-arg = searchsploit: option requires an argument -- '{$option}'
searchsploit-nmap-unsupported = searchsploit: Nmap XML import not supported in this simulation
searchsploit-unrecognized-option = searchsploit: unrecognized option '{$option}'
  Try 'searchsploit --help' for more information.
searchsploit-unexpected-argument = searchsploit: unexpected argument '{$arg}'
  Try 'searchsploit --help' for more information.
searchsploit-no-terms = searchsploit: no search terms given.
  Try 'searchsploit --help' for more information.
searchsploit-examine-none = searchsploit: no exploit matches '{$id}'.

# --- rkhunter (src/engine/rkhunter.ts, commands/rkhunter.ts) ---

rkhunter-header = [ Rootkit Hunter version {$version} ]
rkhunter-checking = Checking system...
rkhunter-prefix-warning = [ WARNING ]
rkhunter-prefix-suspicious = [ SUSPICIOUS ]
rkhunter-prefix-ok = [ OK ]
rkhunter-detail = Details
rkhunter-summary = Scan summary: {$ok} OK, {$suspicious} suspicious, {$warnings} warnings
rkhunter-unrecognized-option = rkhunter: unrecognized option '{$option}'
  Try 'rkhunter --help' for more information.
rkhunter-unexpected-argument = rkhunter: unexpected argument '{$arg}'
  Try 'rkhunter --help' for more information.
rkhunter-db-updated = Rootkit Hunter database updated (simulated).
rkhunter-tests-list = Available tests:
  - Rootkit checks
  - File properties checks
  - System commands checks
  - Network checks
  - System configuration checks
  - User account checks
rkhunter-root-required = rkhunter: must be run as root

rkhunter-finding-root-login = SSH root login
rkhunter-finding-root-login-description = PermitRootLogin yes in /etc/ssh/sshd_config
rkhunter-finding-process = Suspicious process
rkhunter-finding-process-description = Suspicious process running
rkhunter-finding-process-detail = PID {$pid}: {$command}
rkhunter-finding-file = Hidden file
rkhunter-finding-file-description = Suspicious file found
rkhunter-finding-file-detail = {$file}
rkhunter-finding-user = Suspicious account
rkhunter-finding-user-description = Unauthorised account in /etc/passwd
rkhunter-finding-user-detail = {$user}
rkhunter-finding-port = Listening port
rkhunter-finding-port-description = Suspicious listening port open
rkhunter-finding-port-detail = Port {$port} ({$service})
rkhunter-finding-binary = Modified system binary
rkhunter-finding-binary-description = System binary modified
rkhunter-finding-binary-detail = {$binary}
rkhunter-finding-ok-ssh = SSH configuration
rkhunter-finding-ok-ssh-description = SSH configuration appears secure
rkhunter-finding-ok-processes = Process list
rkhunter-finding-ok-processes-description = No suspicious processes detected
rkhunter-finding-ok-files = File system
rkhunter-finding-ok-files-description = No suspicious files found
rkhunter-finding-ok-users = User accounts
rkhunter-finding-ok-users-description = No suspicious user accounts found
rkhunter-finding-ok-network = Network
rkhunter-finding-ok-network-description = No suspicious network activity detected

# --- msfconsole (src/engine/metasploit.ts, commands/metasploit.ts) ---

msfconsole-version = Metasploit Framework {$version} (simulated)
msfconsole-banner = Metasploit Framework {$version} (simulated)
  Type "help" for a list of commands.
  Type "exit" to quit.
msfconsole-quick-usage = Use -x "command" to run commands in quick mode.
msfconsole-quick-no-command = No command provided for -x option.
msfconsole-help = Metasploit Commands:
  use <exploit>     - Select an exploit module
  search <term>     - Search for exploit modules
  info              - Show info about current exploit
  set <option> <value> - Set an option value
  show options      - Show current options
  exploit           - Run the current exploit
  run               - Alias for exploit
  sessions          - List active sessions
  sessions -i <id>  - Interact with a session
  sessions -K       - Kill all sessions
  payloads          - List available payloads
  exit              - Exit msfconsole
  quit              - Alias for exit
  help              - Show this help message
msfconsole-usage-use = Usage: use <exploit>
  Example: use exploit/unix/webapp/cve_2099_1234
msfconsole-use-not-found = Exploit '{$exploit}' not found. Use 'search' to find available exploits.
msfconsole-use-multiple = Multiple exploits match '{$exploit}':
msfconsole-exploit-set = Exploit set: {$id} ({$name})
msfconsole-search-no-match = No exploits found matching '{$term}'
msfconsole-search-matches = Matching exploits ({$count}):
msfconsole-no-exploit-selected = No exploit selected. Use "use <exploit>" first.
msfconsole-info-not-found = Exploit '{$exploit}' not found.
msfconsole-usage-set = Usage: set <option> <value>
  Example: set RHOSTS 192.0.2.29
msfconsole-invalid-port = Invalid port number: {$value}
msfconsole-unknown-payload = Unknown payload: {$payload}
  Available payloads: {$list}
msfconsole-usage-show = Usage: show options
msfconsole-show-title = Options for exploit {$exploit}:
msfconsole-show-columns =   Name   Current Setting  Required  Description
msfconsole-show-rhosts =   RHOSTS  {$value}         yes       The target host
msfconsole-show-rport =   RPORT   {$value}      no        The target port
msfconsole-show-lhost =   LHOST   {$value}         no        The local host
msfconsole-show-lport =   LPORT   {$value}        no        The local port
msfconsole-show-payload =   PAYLOAD {$value} no        The payload
msfconsole-exploit-success = [+] Exploit succeeded: {$message}
msfconsole-session-opened = [+] Session {$id} opened ({$type}) with {$target}
msfconsole-interact = [*] Use "sessions -i {$id}" to interact
msfconsole-exploit-failed = [-] Exploit failed: {$message}
msfconsole-no-sessions = No active sessions.
msfconsole-sessions-header = Active sessions:

  Id  Type      Target
  --  ----      ------
msfconsole-usage-sessions = Usage: sessions -i <session_id>
msfconsole-session-not-found = Session {$id} not found.
msfconsole-session-interact = Interacting with session {$id} ({$type}) on {$target}
msfconsole-session-return = Type "exit" to return to msfconsole.
msfconsole-unknown-sessions = Unknown sessions command.
msfconsole-payloads-list = Available payloads:
msfconsole-exiting = Exiting msfconsole...
msfconsole-unknown-command = Unknown command: '{$command}'. Type 'help' for a list of commands.

# The engine's own messages (src/engine/metasploit.ts)
msfconsole-exploit-not-found = Exploit '{$exploit}' not found. Use 'search' to list available exploits.
msfconsole-exploit-cannot = Exploit '{$exploit}' cannot be executed against the current target state.
msfconsole-rhosts-required = Required option RHOSTS not specified.
msfconsole-rhosts-unseen = No host matching {$rhosts} in the scan results. Point the exploit at what the scan actually saw: an exploit aimed blind only makes noise on the wire.
msfconsole-rhosts-mismatch = Nothing opened against {$rhosts}: {$exploit} is built for the one authorized target, and pointing it anywhere else is outside the scope. The failed attempt is recorded.
msfconsole-no-exploits = No exploits available.
msfconsole-exploits-list = Available exploits:
msfconsole-field-exploit = Exploit
msfconsole-field-name = Name
msfconsole-field-cve = CVE
msfconsole-field-target = Target
msfconsole-field-type = Type
msfconsole-field-platform = Platform
msfconsole-field-description = Description
msfconsole-options = Options
msfconsole-required = required
msfconsole-option-rhosts = The target host
msfconsole-option-rport = The target port (default: varies by exploit)
msfconsole-option-lhost = The local host for reverse shell
msfconsole-option-lport = The local port for reverse shell
msfconsole-no-session = No active session.
msfconsole-session-closed = Session {$id} ({$type}) with {$target} closed.
