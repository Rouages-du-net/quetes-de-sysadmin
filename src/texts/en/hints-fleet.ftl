### Graded hints for "The Fleet" story: a lead, then almost the answer, for
### each step (see indices.ts).

## Chapter 1 — The Inventory

hint-inventory-key-host =
    .lead = Ansible reads its configuration from the current directory (cd ~/ansible). Then it goes through ssh without ever asking a question: each centre must already be in ~/.ssh/known_hosts.
    .solution = cd ~/ansible, then for each centre: ssh deploy@north, yes, exit (likewise for south and east); then ansible centres -m ping
hint-inventory-account =
    .lead = Ansible connects with the remote_user account from ansible.cfg. Which account has your key on the centres? (see Théo's email, and man ansible)
    .solution = In ~/ansible/ansible.cfg: remote_user = deploy
hint-inventory-missing =
    .lead = ansible-inventory --graph shows the hosts in the centres group. One is missing.
    .solution = Add east under [centres] in ~/ansible/inventory.ini, then ansible centres -m ping
hint-inventory-end =
    .lead = The last ansible centres -m ping must reach north, south and east, all three in the centres group. Each UNREACHABLE line says why (man ansible, ansible-inventory --graph).
    .solution = cd ~/ansible; ansible-inventory --graph (north, south and east under centres); for a host whose key isn't known yet: ssh deploy@east, yes, exit; then ansible centres -m ping: SUCCESS for all three.

## Chapter 2 — The Playbook

hint-playbook-failure =
    .lead = Run the playbook (ansible-playbook site.yml) and read the failing task: the command does the same thing every time.
    .solution = ansible-playbook site.yml: mkdir fails on north, the directory already exists; and echo >> adds the line once more.
hint-playbook-modules =
    .lead = Replace the shell and command tasks with modules that describe a state: ansible-doc copy (or lineinfile), ansible-doc file.
    .solution = In site.yml: copy with content (the message line) and dest: /etc/motd; file with path: /srv/shared and state: directory.
hint-playbook-second =
    .lead = An idempotent playbook is checked by running it again: the second run must change nothing.
    .solution = ansible-playbook site.yml a first time (changed), then a second time: changed=0 everywhere in the PLAY RECAP.
hint-playbook-end =
    .lead = Done when every centre has htop, the message line once in /etc/motd and the /srv/shared directory, and a complete run (no --check, no --limit) changes nothing. Read the PLAY RECAP (man ansible-playbook).
    .solution = In site.yml, copy with content rewrites the whole /etc/motd (north's duplicated line goes); then ansible-playbook site.yml twice: the second PLAY RECAP shows changed=0 failed=0 for north, south and east.

## Chapter 3 — The Rehearsal

hint-rehearsal-rehearsal =
    .lead = Before changing anything: man ansible-playbook, the options that play without changing anything and that show the differences.
    .solution = ansible-playbook ssh.yml --check --diff
hint-rehearsal-handler =
    .lead = Read the error: the notified name and the handler's name must be exactly the same.
    .solution = In ssh.yml: notify: reload ssh (the handler's name, in lowercase).
hint-rehearsal-canary =
    .lead = One centre first: the --limit option. Then check you can still connect to it.
    .solution = ansible-playbook ssh.yml --limit north, then ansible north -m ping
hint-rehearsal-end =
    .lead = The order counts: --check first, then one centre, then the others. Each centre must have reloaded sshd (sshd -T on a centre). Where the line is already there, the handler won't be notified again: reload ssh yourself. Then run the playbook again to check changed=0.
    .solution = ansible centres -b -m service -a "name=ssh state=reloaded" if needed, ansible-playbook ssh.yml, then ansible-playbook ssh.yml again (changed=0).
