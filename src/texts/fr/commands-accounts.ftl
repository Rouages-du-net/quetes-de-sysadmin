### Comptes et groupes : id, groups, chgrp, chown (coreutils en français) et
### usermod (shadow-utils en français). { $user } et { $group } sont
### des identifiants techniques, à ne pas traduire.

# Sortie de id : { $uid }, { $gid } et { $groups } ont la forme « 1000(vous) »
id-line = uid={ $uid } gid={ $gid } groupes={ $groups }
id-missing = id: « { $user } » : utilisateur inexistant
groups-missing = groups: « { $user } » : utilisateur inexistant

# Communs à chgrp et chown ; { $command } : chgrp ou chown
error-access-missing = { $command }: impossible d'accéder à '{ $target }': Aucun fichier ou dossier de ce nom
error-access-permission = { $command }: impossible d'accéder à '{ $target }': Permission non accordée

chgrp-usage = Usage : chgrp [-R] groupe fichier... (voir man chgrp)
chgrp-group-incorrect = chgrp: groupe incorrect: « { $group } »
chgrp-not-allowed = chgrp: modification du groupe de '{ $target }': Opération non permise

chown-usage = Usage : chown [-R] propriétaire[:groupe] fichier... (voir man chown)
# { $owner } : ce qui a été tapé, ex. « malo:equipe »
chown-user-incorrect = chown: utilisateur incorrect: « { $owner } »
chown-group-incorrect = chown: groupe incorrect: « { $owner } »
chown-not-allowed = chown: modification du propriétaire de '{ $target }': Opération non permise

usermod-usage =
    Usage : usermod [options] IDENTIFIANT
    (ex. : usermod -aG groupe utilisateur ; voir man usermod)
usermod-a-without-G = usermod : l'option -a n'est autorisée qu'avec l'option -G
usermod-permission =
    usermod : Permission refusée.
    usermod : impossible de vérouiller /etc/passwd ; réessayer plus tard.
usermod-user-missing = usermod : l'utilisateur « { $user } » n'existe pas
usermod-group-missing = usermod : le groupe « { $group } » n'existe pas
# { $date } : la date donnée à usermod -e
usermod-date-invalid = usermod : date « { $date } » non valable
usermod-uid-invalid = usermod : identifiant d'utilisateur « { $uid } » non valable
usermod-uid-exists = usermod : l'UID « { $uid } » existe déjà
usermod-used = usermod : l'utilisateur { $user } est actuellement utilisé par le processus { $pid }
# { $range }: what was given to -v/-w (FIRST-LAST)
usermod-subuid-invalid = usermod : plage d'UID subordonnés « { $range } » non valable
usermod-subgid-invalid = usermod : plage de GID subordonnés « { $range } » non valable

## userdel, gpasswd, chage (shadow-utils en français)

userdel-usage =
    Usage : userdel [options] IDENTIFIANT
    (ex. : userdel -r utilisateur ; voir man userdel)
userdel-permission =
    userdel : Permission refusée.
    userdel : impossible de vérouiller /etc/passwd ; réessayer plus tard.
userdel-missing = userdel : l'utilisateur « { $user } » n'existe pas
# { $pid } : le numéro du processus
userdel-used = userdel : l'utilisateur { $user } est actuellement utilisé par le processus { $pid }
userdel-without-mail = userdel : boîte aux lettres de { $user } (/var/mail/{ $user }) non trouvée
gpasswd-usage =
    Usage : gpasswd [option] GROUPE
    (ex. : gpasswd -d utilisateur groupe ; voir man gpasswd)
gpasswd-permission = gpasswd : Permission refusée.
gpasswd-group-missing = gpasswd : le groupe « { $group } » n'existe pas
gpasswd-user-missing = gpasswd : l'utilisateur « { $user } » n'existe pas
gpasswd-addition = Ajout de l'utilisateur { $user } au groupe { $group }
gpasswd-indent = Retrait de l'utilisateur { $user } du groupe { $group }
gpasswd-not-member = gpasswd : l'utilisateur « { $user } » n'est pas membre de « { $group } »
chage-usage =
    Usage : chage [options] IDENTIFIANT
    (ex. : chage -l utilisateur ; chage -E 0 utilisateur ; voir man chage)
chage-missing = chage : l'utilisateur « { $user } » n'existe pas
chage-permission = chage : Permission refusée.
chage-date-invalid = chage : date « { $date } » non valable
# { $expire } : la fin de validité du compte (AAAA-MM-JJ), ou never
chage-list =
    Dernier changement de mot de passe					: 2027-03-14
    Fin de validité du mot de passe					: jamais
    Mot de passe désactivé						: jamais
    Fin de validité du compte					: { $expire ->
        [never] jamais
       *[other] { $expire }
    }
    Nombre minimum de jours entre les changements de mot de passe		: 0
    Nombre maximum de jours entre les changements de mot de passe		: 99999
    Nombre de jours d'avertissement avant la fin de validité du mot de passe	: 7

## useradd, passwd (shadow-utils et PAM en français), adduser (Debian)

useradd-usage =
    Usage : useradd [options] IDENTIFIANT
    (ex. : useradd -m -s /bin/bash -G groupe compte ; voir man useradd)
useradd-permission =
    useradd : Permission refusée.
    useradd : impossible de vérouiller /etc/passwd ; réessayer plus tard.
useradd-exists = useradd : l'utilisateur « { $user } » existe déjà
useradd-group-missing = useradd : le groupe « { $group } » n'existe pas
useradd-group-exists = useradd : le groupe { $group } existe. Si vous voulez ajouter cet utilisateur à ce groupe, utilisez -g.
useradd-bad-name = useradd : nom d'utilisateur « { $user } » non valable : utilisez --badname pour l'ignorer
useradd-uid-invalid = useradd : identifiant d'utilisateur « { $uid } » non valable
useradd-uid-exists = useradd : l'UID { $uid } n'est pas unique
useradd-home-exists =
    useradd : attention : le répertoire personnel { $home } existe déjà.
    useradd : aucun fichier du répertoire skel n'y sera copié.
passwd-usage =
    Usage : passwd [options] [IDENTIFIANT]
    (ex. : passwd ; sudo passwd compte ; passwd -S ; sudo passwd -l compte ; voir man passwd)
passwd-changing = Changement du mot de passe pour { $user }.
passwd-current = Mot de passe actuel :{" "}
passwd-new = Nouveau mot de passe :{" "}
passwd-retype = Retapez le nouveau mot de passe :{" "}
passwd-updated = passwd : le mot de passe a été mis à jour avec succès
passwd-mismatch = Les mots de passe ne correspondent pas.
passwd-none-supplied = Aucun mot de passe n'a été fourni.
passwd-unchanged-same = Mot de passe inchangé
passwd-too-short = Vous devez choisir un mot de passe plus long.
passwd-token-error =
    passwd : Erreur de manipulation du jeton d'authentification
    passwd : mot de passe inchangé
passwd-not-allowed = passwd : vous ne pouvez pas voir ni modifier les informations de mot de passe de { $user }.
passwd-permission = passwd : Permission refusée.
passwd-unknown-user = passwd : l'utilisateur « { $user } » n'existe pas
passwd-changed = passwd : mot de passe modifié.
passwd-expiry-changed = passwd : informations d'expiration du mot de passe modifiées.
passwd-unlock-empty =
    passwd : déverrouiller le mot de passe aboutirait à un compte sans mot de passe.
    Vous devriez définir un mot de passe avec usermod -p pour déverrouiller le mot de passe de cet utilisateur.
adduser-usage =
    adduser [--uid id] [--ingroup group] [--shell shell] [--disabled-password] [--comment comment] [--home dir] user
    adduser user group
    (voir man adduser)
# Les lignes et les questions d'adduser : l'adduser de Debian 13 n'a pas de
# catalogue de messages, elles restent en anglais dans toutes les langues.
adduser-only-root = fatal: Only root may add a user or group to the system.
adduser-exists = fatal: The user `{ $user }' already exists.
adduser-user-missing = fatal: The user `{ $user }' does not exist.
adduser-group-missing = fatal: The group `{ $group }' does not exist.
adduser-bad-name =
    fatal: Please enter a username matching the regular expression
    configured via the NAME_REGEX configuration variable.  Use the `--allow-bad-names' option to relax this check or reconfigure NAME_REGEX
    in configuration.
adduser-adding-user = info: Adding user `{ $user }' ...
adduser-selecting = info: Selecting UID/GID from range { $from } to { $to } ...
adduser-adding-group = info: Adding new group `{ $group }' ({ $gid }) ...
adduser-adding-new-user = info: Adding new user `{ $user }' ({ $uid }) with group `{ $group } ({ $gid })' ...
adduser-creating-home = info: Creating home directory `{ $home }' ...
adduser-copying = info: Copying files from `/etc/skel' ...
# Les questions de chfn (shadow), qu'adduser lance : traduites par le catalogue de shadow.
adduser-changing-info = Modifier les informations associées à un utilisateur pour { $user }
adduser-enter-value = Entrer la nouvelle valeur, ou appuyer sur ENTER pour la valeur par défaut
adduser-full-name = NOM
adduser-room = Numéro de chambre
adduser-work-phone = Téléphone professionnel
adduser-home-phone = Téléphone personnel
adduser-other = Autre
# De nouveau les questions d'adduser (en anglais dans toutes les langues).
adduser-correct = Is the information correct? [Y/n]{" "}
adduser-try-again = Try again? [y/N]{" "}
adduser-extra-groups = info: Adding new user `{ $user }' to supplemental / extra groups `users' ...
adduser-adding-to-group = info: Adding user `{ $user }' to group `{ $group }' ...
adduser-already-member = info: The user `{ $user }' is already a member of `{ $group }'.
