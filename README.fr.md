# Quêtes de Sysadmin

*Apprendre le métier d'administrateur·rice système en jouant, dans le
navigateur, avec de vraies commandes et de vrais comportements, sous Linux
et sous Windows.* —
[English version](README.md) (la version de référence)

On y apprend la ligne de commande Linux, puis à se connecter à des serveurs,
à les sécuriser, à servir des sites, à déployer, à sauvegarder et à réparer
quand tout casse ; et à administrer un Windows Server en PowerShell. Chaque quête est un incident ou une mission réaliste, dans
un système entièrement simulé : rien ne sort du navigateur.

> **État** : une vingtaine d'histoires jouables, reliées par `ssh` depuis son poste
> (ligne de commande, permissions et sudo, journaux et processus, comptes et
> groupes, services systemd, réseau, git, archives, clés SSH, rebonds et
> tunnels, scp, comptes et sudoers, secrets et X-Forwarded-For,
> mises à jour et tmux, VLAN et DHCP,
> durcissement SSH, pare-feu,
> fail2ban, sauvegardes avec rsync, cron et restic, nginx, TLS, DNS, Docker et
> Compose, déploiement par git, bleu/vert, canari, migrations, rançongiciel,
> rsnapshot, pg_dump, disque plein et logrotate, mémoire et OOM killer,
> inodes, heure et NTP, supervision, timers systemd, post-mortem), avec
> un manuel intégré et un éditeur `nano`. La suite est dans la
> [feuille de route](docs/ROADMAP.md).

## Jouer

- En ligne : **https://sysadmin.rouages.net** (en français sous `/fr/`, en
  anglais sous `/en/` ; la racine choisit selon la langue du navigateur).
- Sur ton téléphone ou ton ordinateur : **« Installer le jeu »** en bas de
  page du site (ou « Partager → Sur l'écran d'accueil » dans Safari sur
  iOS) ; installé, le jeu s'ouvre en plein écran et marche hors ligne, et ta
  progression reste sur l'appareil.
- Sur ton site, en deux lignes : voir [docs/INTEGRER.md](docs/INTEGRER.md).
- Un bogue, un indice pas clair, une idée ? « Signaler un problème ou une
  idée » (sous le menu, dans un chapitre, ou en pied de page du site) te
  montre le signalement exact, avec seulement le contexte que tu coches, et
  te laisse ouvrir une issue GitHub ou copier le texte toi-même : le jeu
  n'envoie jamais rien.
- Tu ne sais pas par où commencer ? « Par où commencer ? » pose quatre
  questions rapides (expérience du terminal, objectif, ce qui t'intéresse,
  temps par séance) et suggère un parcours et un premier chapitre jouable
  tout de suite.
- Ta progression reste dans ton navigateur, sans compte. Un chapitre en
  cours est sauvegardé après chaque saisie : si la page se ferme (un
  téléphone ferme souvent les onglets en arrière-plan), le jeu propose de le
  reprendre là où tu en étais (le réglage « Sauvegarde auto » le désactive).
- Bloqué·e sur un message d'erreur ? Sous une commande qui a échoué sur une
  erreur courante (« Permission denied », « aucun fichier ou dossier de ce
  nom », « Connection refused »…), « Que veut dire cette erreur ? »
  l'explique simplement et dit où regarder, sans donner la réponse (le
  réglage « Aide aux erreurs » le désactive ; jamais en mode examen).
- L'incident du jour, en astreinte : règle-le plusieurs jours d'affilée pour
  une série (un jour de repos par semaine ne la casse pas ; manquer un jour
  ne fait rien perdre, la meilleure série reste), avec des succès à 3, 7 et
  30 jours.
- Un chapitre fini ? « Rejouer ce chapitre » le recommence à neuf, et le
  bilan suivant compare les parties : commandes, commandes différentes,
  commandes en erreur, indices, temps, et tes deux listes de commandes côte
  à côte (les trois dernières parties de chaque chapitre restent dans ton
  navigateur).
- Un rappel quotidien, dans ton propre agenda : « 📅 Rappel quotidien »
  prépare un fichier d'agenda (.ics) à l'heure que tu choisis, à ouvrir
  avec ton application d'agenda ; rien n'est envoyé nulle part.
- Les nouvelles histoires : suis-les avec le flux Atom (`/fr/feed.xml`, en
  lien en pied de page du site, pour n'importe quel lecteur de flux) ; dans
  le jeu, les histoires sorties depuis ta dernière visite disent
  « Nouveau », et le jeu installé en affiche le nombre (et l'incident du
  jour pas encore réglé) sur son icône.

Pour écrire une quête, corriger un bogue ou traduire le jeu :
[CONTRIBUTING.fr.md](CONTRIBUTING.fr.md).

## Enseigner

- **Pour les enseignant·es** (`/fr/enseignants/`, `/en/teachers/`) : une
  fiche par chapitre (objectif, prérequis, commandes découvertes,
  difficulté, durée indicative), et pour chaque histoire une **fiche à
  imprimer** : les objectifs des chapitres sans les solutions, les pages du
  manuel à lire, la documentation officielle, des questions pour vérifier
  ce qu'on a appris et, repliée, une version enseignant·e avec le chemin de
  solution (elle ne s'imprime que si tu l'ouvres). A4 ou Letter, noir et
  blanc, liens écrits en entier.
- **Le tableau de classe** (`/fr/enseignants/classe/`) : glisse les
  fichiers de sauvegarde de tes élèves ou colle leurs codes ; télécharge le
  tableau en CSV (une colonne par chapitre, la dernière sauvegarde, la
  série d'astreinte ; séparé par des points-virgules en français, par des
  virgules en anglais, comme l'attendent les tableurs, et modifiable) ou
  imprime-le. Tout se passe dans ton navigateur : rien n'est envoyé.

## Développer

```bash
npm install
npm run dev                # http://localhost:4321
npm test                   # rejoue toutes les quêtes (Vitest)
npm run build              # dist/ : le site, et dist/integration/ : le fichier à intégrer
npm run preview &          # http://localhost:4340
npm run test:browser    # vérifie le jeu dans Chromium (1000 et 375 px, CSP, intégration)
npm run links              # ouvre chaque lien externe que montrent le jeu et le site
```

| Dossier | Contenu |
|---|---|
| `src/pages/`, `src/layouts/` | les pages du site (Astro) |
| `public/.htaccess` | configuration Apache : HTTPS, cache, sécurité, CORS |
| `src/engine/` | le shell simulé, les commandes, le manuel, les histoires et leurs chapitres |
| `src/interface/` | l'interface du jeu (terminal, choix des histoires, progression) et ses styles |
| `src/element.ts` | l'élément `<quetes-de-sysadmin>` à intégrer |
| `src/texts/` | tous les textes du jeu, par langue, au format Fluent ([traduire](docs/TRANSLATING.md)) |
| `tests/` | parties rejouées (`quests.test.ts`) et vérifications dans le navigateur |
| `docs/` (en anglais, sauf l'intégration) | [scénarios](docs/SCENARIOS.md), [intégration](docs/INTEGRER.md), [déploiement](docs/DEPLOYMENT.md), [feuille de route](docs/ROADMAP.md), [contribuer](CONTRIBUTING.fr.md), [une histoire offensive](docs/OFFENSIVE-STORY.md) |

## D'où vient ce jeu

Quêtes de Sysadmin est **inspiré de
[Terminus](https://web.mit.edu/mprat/Public/web/Terminus/Web/main.html),
créé au MIT par Shawn Conrad et Michele Pratusevich** : l'idée d'un monde où
chaque lieu est un dossier et chaque objet un fichier vient de là. Les lieux,
les histoires, les énigmes et le code sont les nôtres. Le jeu est né sous le
nom « Terminus en français » sur [Les rouages du net](https://rouages.net), un
site de vulgarisation sur internet, l'informatique et l'IA, avant de devenir
ce projet indépendant.

## Principes

- **Statique** : un site sans serveur ni base de données, publié sur
  [sysadmin.rouages.net](https://sysadmin.rouages.net) ; tout se passe dans le navigateur, la
  progression est gardée localement, sans compte.
- **Apprendre à se dépanner** : `man`, `--help` et `man -k` marchent partout
  dès la première quête, et certaines énigmes ne se résolvent qu'en lisant le
  manuel.
- **Vraies commandes** : mêmes noms, mêmes options courantes, mêmes sorties ;
  chaque écart volontaire avec un vrai Linux est documenté.
- **Sans danger** : adresses et noms de domaine réservés aux exemples, aucune
  vraie cible ; les quêtes de sécurité restent défensives.
- **Accessible** (WCAG 2.2 AA, vérifié par axe-core et à la main sur chaque
  page et chaque fenêtre) : clavier (Tab complète, Maj+Tab ou Échap puis Tab
  quitte la ligne de commande), lecteurs d'écran (chaque sortie lue une
  fois, Alt+R relit la dernière, les questions annoncées, les traits de
  tableau tus ; ce qu'ils reçoivent est enregistré et vérifié, mais pas
  encore essayé avec un vrai NVDA, VoiceOver ou TalkBack : vos retours sont
  les bienvenus), contraste, mouvements réduits, couleurs
  forcées, mobile ; détails en anglais dans
  [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).
- **Sans publicité, sans cookie, sans ressource tierce** ; des statistiques
  de visite anonymes sur le propre serveur du projet (Umami), conservées
  25 mois au plus, coupées avec
  Do Not Track, Global Privacy Control et en mode examen : ce qui est compté
  est listé dans [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#statistics).
- **En anglais d'abord**, et en français (page `/fr/`, attribut
  `lang="fr"`) ; l'espagnol (`/es/`) et l'allemand (`/de/`) sont des
  traductions en cours, et d'autres langues viendront (mandarin, coréen…) :
  les textes sont séparés du code (voir
  [docs/TRANSLATING.md](docs/TRANSLATING.md)). Le projet est né en
  français : le code est maintenant en anglais, sauf des identifiants de
  données (histoires, chapitres, lieux) et des commentaires qui suivent.

## Licences

- **Code** : [GNU GPL version 3](LICENSE) (ou toute version ultérieure).
  Tu peux utiliser, étudier, modifier et redistribuer le jeu ; les versions
  modifiées que tu distribues restent sous GPL.
- **Textes** (histoires, dialogues, débriefs, documentation) :
  [Creative Commons Attribution - Partage dans les mêmes conditions 4.0
  International (CC BY-SA 4.0)](LICENSE-CONTENUS.txt), comme
  [Les rouages du net](https://rouages.net).

Terminus, le jeu du MIT qui a inspiré celui-ci, n'est pas repris : ni son
code, ni ses textes. Les composants tiers et leurs licences :
[THIRD-PARTY.md](THIRD-PARTY.md).

## Qui l'utilise

Tu utilises le jeu en classe, dans un club ou sur ton site ? Tu peux nous le
dire, pour que nous sachions où il sert : ouvre une issue avec le formulaire
[« Vous l'utilisez ? »](https://github.com/Rouages-du-net/quetes-de-sysadmin/issues/new?template=using-it.md),
ou propose une pull request qui ajoute une ligne à la liste ci-dessous. C'est
volontaire et rien n'est suivi pour la constituer (les conditions d'usage
sont dans [docs/INTEGRER.md](docs/INTEGRER.md#conditions)).

<!-- une ligne par site : [Nom](https://example.org) — usage -->
_Personne ne s'est encore inscrit·e._
