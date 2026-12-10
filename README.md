# Sysadmin Quests

*Learn the job of a system administrator by playing, in your browser,
with real commands and real behaviours, on Linux and on Windows.* — [Version française](README.fr.md)

You learn the Linux command line, then how to connect to servers, secure
them, serve websites, deploy, back up, and repair things when everything
breaks; and to administer a Windows Server in PowerShell. Each quest is a realistic incident or mission, in a fully simulated
system: nothing leaves the browser.

> **Status**: about twenty playable stories and over a hundred chapters,
> reached over `ssh` from your own workstation: the command line,
> permissions and sudo, logs and processes, accounts and groups, systemd
> services, networking, git, archives, SSH keys, jump hosts and tunnels,
> firewalls, fail2ban, backups (rsync, cron, restic, rsnapshot, pg_dump),
> nginx, Apache, Caddy, TLS, DNS, mail (SPF, DKIM, DMARC), Docker and
> Compose, deployments, VLANs, DHCP, nftables, WireGuard, LDAP, RAID and
> LVM, Ansible, security audits, and more — with a built-in manual and a
> `nano` editor. What comes next is in the [roadmap](docs/ROADMAP.md).

## Play

- Online: **https://sysadmin.rouages.net** (in English at `/en/`, in French
  at `/fr/`; the root picks one from your browser's language).
- On your phone or computer: **"Install the game"** in the site's footer
  (or "Share → Add to Home Screen" in Safari on iOS); installed, the game
  opens full screen and plays offline, and your progress stays on the device.
- On your own site, in two lines: see [docs/EMBEDDING.md](docs/EMBEDDING.md).
- Found a bug, an unclear hint, or have an idea? "Report a problem or an
  idea" (under the menu, in a chapter, or in the site's footer) shows you
  the exact report, with only the context you tick, and lets you open a
  GitHub issue or copy the text yourself: the game never sends anything.
- Not sure where to begin? "Where do I start?" asks four quick questions
  (terminal experience, goal, what interests you, time per session) and
  suggests a learning path and a first chapter you can play now.
- Your progress stays in your browser, with no account. A chapter in
  progress is saved after every input: if the page closes (a phone often
  kills background tabs), the game offers to resume it where you left off
  (the "Autosave" setting turns this off).
- Stuck on an error message? Under a command that failed with a common
  error ("Permission denied", "No such file or directory", "Connection
  refused"…), "What does this error mean?" explains it in plain words and
  says where to look, without giving the answer (the "Error help" setting
  turns this off; never in exam mode).
- The incident of the day, on call: solve it on consecutive days for a
  streak (one rest day a week doesn't break it; nothing is lost by missing
  one, the best streak stays), with achievements at 3, 7 and 30 days.
- Finished a chapter? "Replay this chapter" starts it afresh, and the next
  summary compares the runs: commands, distinct commands, failed commands,
  hints, time, and your two lists of commands side by side (the last three
  runs of each chapter stay in your browser).
- A daily reminder, in your own calendar: "📅 Daily reminder" makes a
  calendar file (.ics) at the time you choose, to open with your calendar
  app; nothing is sent anywhere.
- New stories: follow them with the Atom feed (`/en/feed.xml`, linked in the
  site's footer, for any feed reader); in the game, the stories released
  since your last visit say "New", and the installed game shows their
  number (and today's incident, not solved yet) on its icon.

## Teach

- **For teachers** (`/en/teachers/`, `/fr/enseignants/`): a sheet per
  chapter (goal, prerequisites, new commands, difficulty, approximate
  time), and for each story a **printable handout**: the chapters' goals
  without the solutions, the manual pages to read, the official
  documentation, questions to check what was learnt, and, folded, a
  teacher's version with the solution route (it prints only if you open
  it). A4 or Letter, black and white, links written out.
- **The class table** (`/en/teachers/class/`): drop your students' save
  files or paste their codes; download the table as CSV (one column per
  chapter, the last save, the on-call streak; comma-separated in English,
  semicolon-separated in French, as spreadsheets expect, and you can
  change it) or print it. Everything happens in your browser: nothing is
  sent anywhere.

## Develop

```bash
npm install
npm run dev                # http://localhost:4321
npm test                   # replays every quest (Vitest)
npm run build              # dist/: the site, and dist/integration/: the file to embed
npm run preview &          # http://localhost:4340
npm run test:browser    # checks the game in Chromium (1000 and 375 px, CSP, embedding)
npm run links              # fetches every external link the game and the site show
```

| Directory | Contents |
|---|---|
| `src/pages/`, `src/layouts/` | the site's pages (Astro): `/en/`, `/fr/`, and the root |
| `public/.htaccess` | Apache configuration: HTTPS, language at the root, cache, security, CORS |
| `src/engine/` | the engine: simulated shell, commands, manual, stories and their chapters |
| `src/interface/` | the game's interface (terminal, story menu, progress) and its styles |
| `src/element.ts` | the embeddable `<quetes-de-sysadmin>` element |
| `src/texts/` | every text of the game, per language, in Fluent format |
| `tests/` | replayed games and browser checks |
| `docs/` | [scenarios](docs/SCENARIOS.md), [embedding](docs/EMBEDDING.md), [deployment](docs/DEPLOYMENT.md), [roadmap](docs/ROADMAP.md), [translating](docs/TRANSLATING.md), [an offensive story](docs/OFFENSIVE-STORY.md) |

Want to write a quest, fix a bug or translate the game? Start with
[CONTRIBUTING.md](CONTRIBUTING.md).

The project started in French: the code is now in English, apart from some
data identifiers (stories, chapters, places) and comments still being moved
(see CONTRIBUTING.md).

## Where this game comes from

Sysadmin Quests is **inspired by
[Terminus](https://web.mit.edu/mprat/Public/web/Terminus/Web/main.html),
created at MIT by Shawn Conrad and Michele Pratusevich**: the idea of a world
where each place is a directory and each object a file comes from there. The
places, stories, puzzles and code are our own. The game was born as
"Terminus en français" on [Les rouages du net](https://rouages.net), a
French site that explains the internet, computing and AI, before becoming
this independent project.

## Principles

- **Static**: a site with no server and no database, published at
  [sysadmin.rouages.net](https://sysadmin.rouages.net); everything happens in
  the browser, progress is kept locally, with no account.
- **Learning to help yourself**: `man`, `--help` and `man -k` work everywhere
  from the first quest, and some puzzles can only be solved by reading the
  manual.
- **Real commands**: same names, same common options, same outputs; every
  deliberate difference from a real Linux is documented.
- **Safe**: addresses and domain names reserved for examples, no real
  target; security quests stay defensive.
- **Accessible** (WCAG 2.2 AA, checked by axe-core and by hand on every
  page and dialog): keyboard, screen readers (what they are given to say is
  recorded and checked, see
  [docs/screen-reader-walkthrough.md](docs/screen-reader-walkthrough.md);
  reports from real NVDA, VoiceOver or TalkBack users are welcome),
  contrast, reduced motion, forced colours, mobile; see
  [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).
- **No ads, no cookies, no third-party resources**; anonymous visit
  statistics on the project's own server (Umami), kept 25 months at most,
  off under Do Not Track,
  Global Privacy Control and in exam mode: what is counted is listed in
  [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#statistics).
- **English first**, French too; Spanish (`/es/`) and German (`/de/`) are
  translations in progress, and more languages will come (Mandarin,
  Korean…): texts are kept apart from the code (see
  [docs/TRANSLATING.md](docs/TRANSLATING.md)).

## Licences

- **Code**: [GNU GPL version 3](LICENSE) (or any later version). You may
  use, study, modify and redistribute the game; modified versions you
  distribute stay under the GPL.
- **Texts** (stories, dialogues, debriefs, documentation):
  [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA
  4.0)](LICENSE-CONTENUS.txt), like [Les rouages du net](https://rouages.net).

Terminus, the MIT game that inspired this one, is not reused: neither its
code nor its texts. Third-party packages and their licences:
[THIRD-PARTY.md](THIRD-PARTY.md).

## Who uses it

Do you use the game in a class, a club or on your own site? You may tell us,
so that we know where it helps: open an issue with the
["Are you using it?"](https://github.com/Rouages-du-net/quetes-de-sysadmin/issues/new?template=using-it.md)
form, or send a pull request adding one line to the list below. It is
voluntary and nothing is tracked to build this list (the conditions of use
are in [docs/EMBEDDING.md](docs/EMBEDDING.md#conditions)).

<!-- one line per site: [Name](https://example.org) — how it is used -->
_No one has listed themselves yet._
