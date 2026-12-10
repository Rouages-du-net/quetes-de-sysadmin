# Contributing to Sysadmin Quests

Thank you for wanting to write a quest, fix a bug or translate the game!
This page says what we expect from a contribution, and above all the
**format of a quest**. — [Version française](CONTRIBUTING.fr.md)

The full rules are in [`CLAUDE.md`](CLAUDE.md): it is written for AI coding
agents, but its rules apply to everyone.

## Ways to help

- **Report a bug**: open an issue with what you typed, what the game
  answered, and what a real Linux would have answered (with a link to the
  tool's documentation if you can). The game's "Report a problem or an
  idea" button (under the menu, among a chapter's actions, and in the
  site's footer) writes it for you: the player picks the kind (a command's
  behaviour, an unclear text or hint, an idea, other), writes a message,
  ticks the context to include (version, language, chapter, the last
  commands and their outputs, browser, settings, notebook), sees the exact
  text, then opens a prefilled GitHub issue themselves or copies the text.
  The game sends nothing. Reports arrive as issues built on
  `.github/ISSUE_TEMPLATE/feedback.md`, titled `[bug]`, `[text]`, `[idea]`
  or `[other]`, starting with `<!-- sysadmin-quests feedback v1 -->`;
  their headings are in the player's language, the lines under them keep
  English labels (`version:`, `chapter:`…). A report too long for a link
  lacks its oldest commands and says so; the player was asked to paste the
  copied text. The text is built by `src/engine/feedback.ts`.
- **Fix a command's behaviour**: a wrong option, message or exit code is a
  bug; see "A new simulated tool" below for where commands live.
- **Write a quest**: see "The format of a quest". Propose the idea in an
  issue first (the story, the commands it teaches, the traps), so we can
  agree on where it fits.
- **Translate**: every text lives in `src/texts/<language>/*.ftl`
  (Fluent format). A new language starts as a **draft**
  (`src/texts/languages.json`): it is translated file by file (the
  manual, page by page), what is missing shows in English, and a story it
  doesn't translate yet is played in English. One story is a good unit of
  work: its `chapter-*.ftl` and `hints-*.ftl` files, and its own file if it
  has one; `npm run coverage:texts` lists what is left. See
  [`docs/TRANSLATING.md`](docs/TRANSLATING.md) for names, passwords and
  machine names, which are translated too.

## Principles

- **Real commands, real behaviours.** Names, common options, exit codes and
  error messages faithful to the real tool (on Debian), based on its
  official documentation, cited in a comment and in the debrief. Anything
  simplified goes in the **table of differences** in `docs/SCENARIOS.md`.
- **The manual first.** Every simulated command has its `man` page, answers
  `--help` and shows up in `man -k`. Hints point to the manual rather than
  giving the answer.
- **Objectives checked on the state of the simulated system**, never on the
  command typed: several correct solutions must pass.
- **100 % static and deterministic**: no real machine, no real network,
  nothing random without a seed (no `Date.now`, no `Math.random` in the
  engine).
- **Safe examples**: documentation addresses (RFC 5737: 192.0.2.0/24,
  198.51.100.0/24, 203.0.113.0/24; RFC 1918 for internal networks; RFC 3849
  for IPv6), documentation MAC addresses (RFC 7042), `.example` domains for
  anything public and `.internal` for internal machines. No real personal
  data. Security quests stay defensive: protect, detect, repair.
- **Accessible**: playable with the keyboard and on a 375 px screen,
  readable by screen readers, AA contrast, `prefers-reduced-motion`
  respected; WCAG 2.2 AA, checked by `tests/a11y.mjs` (add a new page,
  dialog or state to its list), see `docs/ACCESSIBILITY.md`.
- **No ads, no cookies, no third-party resources**, and nothing that breaks
  the Content Security Policy in `public/.htaccess` (no inline scripts). The
  only thing that leaves the browser is the anonymous visit statistics of
  `src/stats.ts` (the project's own Umami server, kept 25 months at most,
  only in a build given its
  variables; off under Do Not Track, Global Privacy Control and in exam
  mode): what they send is listed in `docs/DEPLOYMENT.md`, "Statistics".
  Never add to it anything typed, a save, a progress code or a name.

## Languages

- **English first.** English is the reference language of the game's texts:
  every text is written in English first (`src/texts/en/`), then
  translated (`src/texts/fr/`…). A missing translation shows in English.
- **The repository is in English**: documentation, code comments, commit
  messages and pull requests. French versions of the README, of this page
  and of the embedding guide are kept up to date; the other documents are in
  English only.
- **Code in English.** The project started in French. Files and
  identifiers (variables, functions, types, components) are now in
  English, and so is the world (places, machines, accounts, passwords);
  so are CSS classes, internal values and comments. Write **new** code in
  English, and don't mix a large rename with a feature in the same pull
  request. Public names get an English alias
  first, with the French one kept for compatibility (the embeddable element
  takes `lang`, `story`, `save-key` and `theme="light|dark"`, and still
  accepts `langue`, `histoire`, `cle` and `theme="clair|sombre"`).
- **No text in the code.** Everything shown to the player (story, dialogue,
  debrief, message, `man` page) goes in the `.ftl` files; the code only
  calls `t('id', { variable })`. Whole sentences per key, named variables,
  plurals and numbers through Fluent: word order changes between languages.
- **Simulated outputs** imitate the real tool in the system's language:
  most tools answer in English whatever the game's language.

## The format of a quest

A **story** is a series of **chapters** (quests), on a machine of the
simulated network. A chapter is:

| File | Contents |
|---|---|
| `src/engine/chapters/<id>.ts` | the chapter: its commands, starting world, state and events |
| `src/texts/en/chapter-<id>.ftl` (and `fr/`) | all its texts: the starting email, files, events, debrief |
| `src/texts/en/hints-<story>.ftl` (and `fr/`) | its graduated hints: a lead, then almost the answer, for each step |
| `tests/<story>.test.ts` | the replayed game: the expected solution, another solution, the false leads |
| `docs/SCENARIOS.md` | its sheet: the story, the commands learnt, the goal, the traps |

A new chapter also goes in its story's module (`src/engine/stories/<story>.ts`,
the chapters in order), at the end of `CODE_ORDER` in
`src/engine/progress.ts` and of `tests/progress/order.txt`, and in at
least one learning path (`src/engine/paths.ts`). A new story gets its
module in `src/engine/stories/`, declares in `src/engine/chapters/index.ts`
which chapters unlock it (`after`), and gets a machine in
`src/engine/machines.ts`, and a release date in `src/engine/releases.ts`
(the day it reaches `main`: the feed of new stories and the menu's "New"
badges read it; `tests/releases.test.ts` fails while one is missing).
Then run `npm run catalogue`: the menu knows the
stories from `src/engine/catalogue.json` without loading them (the game
loads a story only when it is opened), and `npm test` fails while it is
out of date. A chapter's module must not call `t()` when it is imported:
its texts load with it.

#### Adding a story (or porting one written before the split)

The game loads a story only when it is opened, so a story is wired in three
places, which `tests/catalogue.test.ts` checks agree:

1. `src/engine/stories/<story>.ts`: imports its chapters from
   `src/engine/chapters/` and exports them in order,
   `export const chapters: Chapter[] = [first, second, third];`
   (copy any story's module).
2. `src/engine/chapters/index.ts`: one import,
   `import { chapters as myStory } from '../stories/<story>';`, and one
   entry in `STORIES`, `{ id: '<story>', after: [...], chapters: myStory }`.
   A story written the old way imported each chapter here: move those
   imports into its module.
3. `npm run catalogue`: rewrites `src/engine/catalogue.json` (the menu, its
   chapters' commands and size, and the text files that load with the
   story: its `chapter-*.ftl` and `hints-<story>.ftl`, plus those of other
   stories its modules name).

Texts shared by the story outside those files (a `<story>.ftl` like
`blood-drive.ftl`) load with the core texts. Nothing else changes: machines,
paths, `CODE_ORDER`, tests. `npm run build` then checks the first visit's
budget: the story's own code must stay in its chunk, so the engine's core
(shell, commands, `console.ts`) never imports a chapter.

#### A story's own commands

A tool that only one story (or a few) uses goes in an **engine family**,
not in the first visit (`src/engine/families.ts`, see `docs/DEPLOYMENT.md`,
"Chunks and budget"). Its engine (`src/engine/<tool>.ts`) and its commands
(`src/engine/commands/<tool>.ts`) stay where they are; then:

1. `src/engine/families/<family>.ts` imports its commands and calls
   `registerFamily('<family>', { ...MY_COMMANDS }, HOOKS)` (copy
   `families/cups.ts`); its loader goes in `FAMILIES` and its `HOOKS` type in
   `Hooks` (`families.ts`).
2. The story's module imports it: `import '../families/<family>';`
   (`tests/families.test.ts` checks that every story whose chapters list the
   family's commands does). A story whose world runs them by itself (a
   cron job, a unit) without its chapters listing them, or whose machine a
   core command asks of the family (lsblk on described disks), imports it
   too and says so in `RUN_BY_THE_WORLD` there.
3. The core (the shell, the other commands) never imports the family's
   modules: where it must call into the tool, it goes through a hook,
   `family('<family>').myFunction(…)` (throws `NeedsLoading`: the line runs
   again once the family is there) or `familyIfLoaded('<family>')?.…` for a
   question only the story's machines can answer yes to.
   `tests/families.test.ts` fails if the game reaches a family's module.
4. Its commands stay in `commands/index.ts`'s table by their entry
   (options, section, `cmdlet`…), generated into `src/engine/families.json`
   by `npm run catalogue`; their options and examples go in `pages.ts` and
   `examples.ts` as for any command.

A command every story may meet (`sleep`, `base64`) stays in the core.

### The chapter (`Chapter`, in `src/engine/world.ts`)

- `id`, `number`, and the story that holds it.
- `commands`: the commands the chapter teaches. The chapter also keeps
  the commands of every chapter it assumes (its story's `after`
  prerequisites and its story's earlier chapters) that exist on its machine
  (`src/engine/availability.ts`); the others answer "you don't have this
  command yet", and their manual stays readable with `man`. A few basic
  everyday commands (`ps`, `df`, `whoami`, `date`…: `EVERYDAY` there) are
  in every chapter whose machine has them. `withhold`
  keeps an assumed command gated when it would do the lesson for the
  player.
- `createWorld(t)`: the starting file system; texts come from `t('…')`,
  never from the code.
- `state()` and `initialise(jeu)`: the state of the simulated tools
  (services, firewall, directory…) at the start.
- `welcome`: the file read on arrival (often an email); `password` for
  sudo.
- `events`: conditions on the state, checked after each command and
  when the editor closes. Each shows its message only once. The `final`
  event ends the chapter: it is the debrief.

### Events: hints and false leads

A good chapter expects the common mistakes and answers them with an event
that **explains without giving the solution**: what happened, and where to
look (a `man` page, a file, a command to observe). For example: the
configuration changed without reloading the service, the rule that doesn't
survive a reboot, the password stored in clear text.

### The debrief

The final message always has three parts, and a fourth when another tool
does the same job:

```
WHAT HAPPENED
GOOD PRACTICE
ANOTHER WAY           (optional: the other tool, and the trade-off)
DOCUMENTATION
```

In exam mode, it is the only message of the chapter that shows: it must make
sense without the hints that came before. The documentation links point to
the tool's **official** documentation (manual pages, project site, RFCs).

### Difficulty

Each chapter shows a difficulty from 1 to 5 stars, computed by
`src/engine/difficulty.ts` from the chapters it assumes (those that open its
story, then the earlier ones of its story) and from its size (the steps the
game checks, the commands it introduces): there is nothing to set by hand.
The scale is absolute, with fixed thresholds: a new story gets its own
levels and changes no one else's, so choose its `after` for what it really
assumes, not for its stars.

### Tests

Each chapter has at least:

- a test that **replays the expected solution** to the end
  (`expect(c.finished).toContain('<id>')`);
- a test of **another correct solution**, when there is one;
- a test of the **false leads**: each hint event is triggered, and the
  chapter isn't finished while the mistake remains.

The tests replay every quest in every complete language, and in each draft
language the stories it translates (`languagesFor()` in `tests/names.ts`).
The scenarios in the tests are written with the English names of places and
files (the `inLanguage()` helper translates them), and texts are checked in
French.

## A new simulated tool

A tool (nginx, nftables, slapd…) has its engine in `src/engine/<tool>.ts`
(no DOM, no displayed text) and its commands in
`src/engine/commandes/<tool>.ts`. For each command:

- its entry in `src/engine/commands/index.ts`, or in an engine family when
  only some stories use it (see "A story's own commands");
- its options in `src/engine/commands/pages.ts`, its examples and SEE ALSO
  in `src/engine/commands/examples.ts` (they load with the manual);
- its page in `src/texts/en/manual.ftl` and `fr/manual.ftl`
  (`man-<command>`, `.synopsis`, `.option-X`, `.example-N`);
- a row in the table of differences in `docs/SCENARIOS.md`;
- a line in the structure section of `CLAUDE.md`.

## Before opening a pull request

```bash
npm test                    # every quest replayed
npm run build               # the site, the embeddable file, tsc, the first-visit budget
npm run catalogue           # after adding a story or a chapter
npm run preview &           # then:
npm run test:browser     # Chromium, 1000 and 375 px, CSP
```

For a visible change, play the chapter in a browser at 375 and 1000 px wide:
no console error, no horizontal scrolling.

To look for dead weight (texts, exports, manual pages, commands, CSS classes
or public files nothing uses), `npm run unused` rewrites `docs/UNUSED.md`, an
index to read before removing anything: each section says how it is computed
and its false positives. It is not part of `npm test`.

Pull requests go to `main`. Describe what changes for the player, how you
checked it, and any difference from the real tool you introduced.

## Licences

The code is under the **GPL v3 or later** (`LICENSE`), the texts under
**CC BY-SA 4.0** (`LICENSE-CONTENUS.txt`). By contributing, you agree that
your contribution is published under these licences.

The game is **inspired by Terminus, created at MIT by Shawn Conrad and
Michele Pratusevich**: we keep this credit, but reuse neither its places,
its texts nor its puzzles.
