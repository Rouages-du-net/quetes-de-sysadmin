### Les indices gradués de l'histoire « La Flotte » : une piste, puis
### presque la réponse, pour chaque étape (voir indices.ts).

## Chapitre 1 — L'inventaire

hint-inventory-key-host =
    .lead = Ansible lit sa configuration dans le dossier courant (cd ~/ansible). Puis il passe par ssh sans jamais poser de question : chaque centre doit déjà être dans ~/.ssh/known_hosts.
    .solution = cd ~/ansible, puis pour chaque centre : ssh deploy@north, yes, exit (de même pour south et east) ; puis ansible centres -m ping
hint-inventory-account =
    .lead = Ansible se connecte avec le compte remote_user de ansible.cfg. Quel compte a ta clé sur les centres ? (voir le courriel de Théo, et man ansible)
    .solution = Dans ~/ansible/ansible.cfg : remote_user = deploy
hint-inventory-missing =
    .lead = ansible-inventory --graph montre les hôtes du groupe centres. Il en manque un.
    .solution = Ajouter east sous [centres] dans ~/ansible/inventory.ini, puis ansible centres -m ping
hint-inventory-end =
    .lead = Le dernier ansible centres -m ping doit joindre north, south et east, tous trois dans le groupe centres. Chaque ligne UNREACHABLE dit pourquoi (man ansible, ansible-inventory --graph).
    .solution = cd ~/ansible ; ansible-inventory --graph (north, south et east sous centres) ; pour un hôte dont la clé n'est pas encore connue : ssh deploy@east, yes, exit ; puis ansible centres -m ping : SUCCESS pour les trois.

## Chapitre 2 — Le playbook

hint-playbook-failure =
    .lead = Lance le playbook (ansible-playbook site.yml) et lis la tâche qui échoue : la commande refait la même chose à chaque fois.
    .solution = ansible-playbook site.yml : mkdir échoue sur north, le dossier existe déjà ; et echo >> ajoute la ligne une fois de plus.
hint-playbook-modules =
    .lead = Remplace les tâches shell et command par des modules qui décrivent un état : ansible-doc copy (ou lineinfile), ansible-doc file.
    .solution = Dans site.yml : copy avec content (la ligne du message) et dest: /etc/motd ; file avec path: /srv/shared et state: directory.
hint-playbook-second =
    .lead = Un playbook idempotent se vérifie en le relançant : la deuxième exécution ne doit rien changer.
    .solution = ansible-playbook site.yml une première fois (changed), puis une deuxième : changed=0 partout dans le PLAY RECAP.
hint-playbook-end =
    .lead = C'est fini quand chaque centre a htop, la ligne du message une seule fois dans /etc/motd et le dossier /srv/shared, et qu'une exécution complète (sans --check ni --limit) ne change rien. Lis le PLAY RECAP (man ansible-playbook).
    .solution = Dans site.yml, copy avec content réécrit tout /etc/motd (la ligne en double de north disparaît) ; puis ansible-playbook site.yml deux fois : le deuxième PLAY RECAP montre changed=0 failed=0 pour north, south et east.

## Chapitre 3 — La répétition

hint-rehearsal-rehearsal =
    .lead = Avant de changer quoi que ce soit : man ansible-playbook, les options qui jouent sans rien changer et qui montrent les différences.
    .solution = ansible-playbook ssh.yml --check --diff
hint-rehearsal-handler =
    .lead = Lis l'erreur : le nom notifié et le nom du handler doivent être exactement les mêmes.
    .solution = Dans ssh.yml : notify: recharger ssh (le nom du handler, en minuscules).
hint-rehearsal-canary =
    .lead = Un seul centre d'abord : l'option --limit. Puis vérifie que tu t'y connectes encore.
    .solution = ansible-playbook ssh.yml --limit north, puis ansible north -m ping
hint-rehearsal-end =
    .lead = L'ordre compte : --check d'abord, puis un centre, puis les autres. Chaque centre doit avoir rechargé sshd (sshd -T sur un centre). Là où la ligne est déjà là, le handler ne sera plus notifié : recharge ssh toi-même. Puis relance le playbook pour vérifier changed=0.
    .solution = ansible centres -b -m service -a "name=ssh state=reloaded" si besoin, ansible-playbook ssh.yml, puis encore ansible-playbook ssh.yml (changed=0).
