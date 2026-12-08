# searchsploit, rkhunter et msfconsole : la sortie propre des outils de
# sécurité (les trois outils simulés des récits Red Team et Blue Team).
# Chaque clé est utilisée par src/engine/{searchsploit,rkhunter,metasploit}.ts
# et leurs homologues de commands/.

# --- searchsploit (src/engine/searchsploit.ts, commands/searchsploit.ts) ---

searchsploit-none = Aucune vulnérabilité trouvée.
searchsploit-table-title = Titre de l'exploit
searchsploit-table-path = Chemin
searchsploit-field-title = Titre
searchsploit-field-cve = CVE
searchsploit-field-service = Service
searchsploit-field-version = Version
searchsploit-field-type = Type
searchsploit-field-description = Description
searchsploit-field-reference = Référence
searchsploit-field-path = Chemin
searchsploit-option-requires-arg = searchsploit : l'option requiert un argument -- « {$option} »
searchsploit-nmap-unsupported = searchsploit : l'import XML Nmap n'est pas pris en charge dans cette simulation
searchsploit-unrecognized-option = searchsploit : option non reconnue « {$option} »
  Essayez « searchsploit --help » pour plus d'informations.
searchsploit-unexpected-argument = searchsploit : argument inattendu « {$arg} »
  Essayez « searchsploit --help » pour plus d'informations.
searchsploit-no-terms = searchsploit : aucun terme de recherche donné.
  Essayez « searchsploit --help » pour plus d'informations.
searchsploit-examine-none = searchsploit : aucun exploit ne correspond à « {$id} ».

# --- rkhunter (src/engine/rkhunter.ts, commands/rkhunter.ts) ---

rkhunter-header = [ Rootkit Hunter version {$version} ]
rkhunter-checking = Analyse du système...
rkhunter-prefix-warning = [ WARNING ]
rkhunter-prefix-suspicious = [ SUSPICIOUS ]
rkhunter-prefix-ok = [ OK ]
rkhunter-detail = Détails
rkhunter-summary = Résumé de l'analyse : {$ok} OK, {$suspicious} suspects, {$warnings} avertissements
rkhunter-unrecognized-option = rkhunter : option non reconnue « {$option} »
  Essayez « rkhunter --help » pour plus d'informations.
rkhunter-unexpected-argument = rkhunter : argument inattendu « {$arg} »
  Essayez « rkhunter --help » pour plus d'informations.
rkhunter-db-updated = Base Rootkit Hunter mise à jour (simulé).
rkhunter-tests-list = Tests disponibles :
  - Vérifications de rootkits
  - Vérifications de propriétés de fichiers
  - Vérifications des commandes système
  - Vérifications réseau
  - Vérifications de la configuration système
  - Vérifications des comptes utilisateurs
rkhunter-root-required = rkhunter : doit être exécuté en tant que root

rkhunter-finding-root-login = Connexion root par SSH
rkhunter-finding-root-login-description = PermitRootLogin yes dans /etc/ssh/sshd_config
rkhunter-finding-process = Processus suspect
rkhunter-finding-process-description = Processus suspect en cours d'exécution
rkhunter-finding-process-detail = PID {$pid} : {$command}
rkhunter-finding-file = Fichier caché
rkhunter-finding-file-description = Fichier suspect trouvé
rkhunter-finding-file-detail = {$file}
rkhunter-finding-user = Compte suspect
rkhunter-finding-user-description = Compte non autorisé dans /etc/passwd
rkhunter-finding-user-detail = {$user}
rkhunter-finding-port = Port en écoute
rkhunter-finding-port-description = Port suspect ouvert en écoute
rkhunter-finding-port-detail = Port {$port} ({$service})
rkhunter-finding-binary = Binaire système modifié
rkhunter-finding-binary-description = Binaire système modifié
rkhunter-finding-binary-detail = {$binary}
rkhunter-finding-ok-ssh = Configuration SSH
rkhunter-finding-ok-ssh-description = La configuration SSH semble sûre
rkhunter-finding-ok-processes = Liste des processus
rkhunter-finding-ok-processes-description = Aucun processus suspect détecté
rkhunter-finding-ok-files = Système de fichiers
rkhunter-finding-ok-files-description = Aucun fichier suspect trouvé
rkhunter-finding-ok-users = Comptes utilisateurs
rkhunter-finding-ok-users-description = Aucun compte utilisateur suspect trouvé
rkhunter-finding-ok-network = Réseau
rkhunter-finding-ok-network-description = Aucune activité réseau suspecte détectée

# --- msfconsole (src/engine/metasploit.ts, commands/metasploit.ts) ---

msfconsole-version = Metasploit Framework {$version} (simulé)
msfconsole-banner = Metasploit Framework {$version} (simulé)
  Tapez « help » pour la liste des commandes.
  Tapez « exit » pour quitter.
msfconsole-quick-usage = Utilisez -x « commande » pour lancer des commandes en mode rapide.
msfconsole-quick-no-command = Aucune commande fournie pour l'option -x.
msfconsole-help = Commandes de Metasploit :
  use <exploit>     - Choisir un module d'exploit
  search <terme>    - Chercher des modules d'exploit
  info              - Afficher les infos de l'exploit courant
  set <option> <valeur> - Donner une valeur à une option
  show options      - Afficher les options courantes
  exploit           - Lancer l'exploit courant
  run               - Alias de exploit
  sessions          - Lister les sessions actives
  sessions -i <id>  - Intervenir dans une session
  sessions -K       - Fermer toutes les sessions
  payloads          - Lister les payloads disponibles
  exit              - Quitter msfconsole
  quit              - Alias de exit
  help              - Afficher cette aide
msfconsole-usage-use = Usage : use <exploit>
  Exemple : use exploit/unix/webapp/cve_2099_1234
msfconsole-use-not-found = Exploit « {$exploit} » introuvable. Utilisez « search » pour lister les exploits disponibles.
msfconsole-use-multiple = Plusieurs exploits correspondent à « {$exploit} » :
msfconsole-exploit-set = Exploit choisi : {$id} ({$name})
msfconsole-search-no-match = Aucun exploit ne correspond à « {$term} »
msfconsole-search-matches = Exploits correspondants ({$count}) :
msfconsole-no-exploit-selected = Aucun exploit choisi. Utilisez d'abord « use <exploit> ».
msfconsole-info-not-found = Exploit « {$exploit} » introuvable.
msfconsole-usage-set = Usage : set <option> <valeur>
  Exemple : set RHOSTS 192.0.2.29
msfconsole-invalid-port = Numéro de port invalide : {$value}
msfconsole-unknown-payload = Payload inconnu : {$payload}
  Payloads disponibles : {$list}
msfconsole-usage-show = Usage : show options
msfconsole-show-title = Options de l'exploit {$exploit} :
msfconsole-show-columns =   Nom   Valeur courante  Requis  Description
msfconsole-show-rhosts =   RHOSTS  {$value}         oui      La machine cible
msfconsole-show-rport =   RPORT   {$value}      non       Le port cible
msfconsole-show-lhost =   LHOST   {$value}         non       La machine locale
msfconsole-show-lport =   LPORT   {$value}        non       Le port local
msfconsole-show-payload =   PAYLOAD {$value} non       Le payload
msfconsole-exploit-success = [+] Exploit réussi : {$message}
msfconsole-session-opened = [+] Session {$id} ouverte ({$type}) avec {$target}
msfconsole-interact = [*] Utilisez « sessions -i {$id} » pour intervenir
msfconsole-exploit-failed = [-] Échec de l'exploit : {$message}
msfconsole-no-sessions = Aucune session active.
msfconsole-sessions-header = Sessions actives :

  Id  Type      Cible
  --  ----      -----
msfconsole-usage-sessions = Usage : sessions -i <id_de_session>
msfconsole-session-not-found = Session {$id} introuvable.
msfconsole-session-interact = Interaction avec la session {$id} ({$type}) sur {$target}
msfconsole-session-return = Tapez « exit » pour revenir à msfconsole.
msfconsole-unknown-sessions = Commande de sessions inconnue.
msfconsole-payloads-list = Payloads disponibles :
msfconsole-exiting = Fermeture de msfconsole...
msfconsole-unknown-command = Commande inconnue : « {$command} ». Tapez « help » pour la liste des commandes.

# Les messages du moteur (src/engine/metasploit.ts)
msfconsole-exploit-not-found = Exploit « {$exploit} » introuvable. Utilisez « search » pour lister les exploits disponibles.
msfconsole-exploit-cannot = L'exploit « {$exploit} » ne peut pas être exécuté contre l'état actuel de la cible.
msfconsole-rhosts-required = Option requise RHOSTS non renseignée.
msfconsole-rhosts-unseen = Aucun hôte correspondant à {$rhosts} dans les résultats du scan. Visez ce que le scan a réellement vu : un exploit tiré à l'aveugle ne fait que du bruit sur le fil.
msfconsole-rhosts-mismatch = Rien ne s'est ouvert vers {$rhosts} : {$exploit} est prévu pour l'unique cible autorisée, et le viser ailleurs sort du cadre autorisé. La tentative échouée est enregistrée.
msfconsole-no-exploits = Aucun exploit disponible.
msfconsole-exploits-list = Exploits disponibles :
msfconsole-field-exploit = Exploit
msfconsole-field-name = Nom
msfconsole-field-cve = CVE
msfconsole-field-target = Cible
msfconsole-field-type = Type
msfconsole-field-platform = Plateforme
msfconsole-field-description = Description
msfconsole-options = Options
msfconsole-required = requis
msfconsole-option-rhosts = La machine cible
msfconsole-option-rport = Le port cible (défaut : dépend de l'exploit)
msfconsole-option-lhost = La machine locale pour le shell inverse
msfconsole-option-lport = Le port local pour le shell inverse
msfconsole-no-session = Aucune session active.
msfconsole-session-closed = Session {$id} ({$type}) avec {$target} fermée.
