# Embedding Sysadmin Quests in a website

— [Version française](INTEGRER.md)

The game is a standalone **web component**: a single JavaScript file, with no
dependency, no cookie and no third-party resource. It works in any HTML
page (static site, CMS, learning platform…). From sysadmin.rouages.net, it
counts anonymous visit statistics on the project's own Umami server (see
"Privacy" below; `stats="off"` turns them off).

## In two lines

```html
<script type="module" src="https://sysadmin.rouages.net/integration/quetes-de-sysadmin.js"></script>
<quetes-de-sysadmin></quetes-de-sysadmin>
```

To depend on no outside server, copy the folder `dist/integration/` (after
`npm run build`: `quetes-de-sysadmin.js` and its `chunks/`) to your site and
change the script's address.

The file is small: it loads the rest of the game (its interface and engine,
each story, each group of texts) from `chunks/`, next to it, relative to its
own address, and only when needed.

The sysadmin.rouages.net server sends the `Access-Control-Allow-Origin: *`
header for this file and its chunks (see `public/.htaccess`): a "module"
script loaded from another site requires it. If you host them yourself on
another domain than your page, set the same header.

## Attributes

| Attribute | Values | Effect |
|---|---|---|
| `lang` | `en`, `fr`, and in beta `es`, `de` | the game's language; without it, the page's language (`lang` of a parent element), otherwise English; an unknown language gives English. Changed on the element, the game starts again in the new language (what was played is kept); a change of the page's own `lang` is not followed |
| `story` | a story's identifier: `eraser`, `datacenter`, `packet`, `time-machine`, `archives`… (the older French ids, `effaceur`, `paquet`…, still work) | the story opened at start, directly on its machine, even without its SSH key (without the attribute, you start from the workstation, or from the story in progress) |
| `save-key` | text | the save's key in `localStorage` (default `quetes-de-sysadmin`); change it to keep several games apart on one site |
| `theme` | `light`, `dark` | forces a theme (default: the system's) |
| `exam-control` | `page` | your page shows its own exam-mode checkbox (see below): the game's, at its bottom, is hidden |
| `stats` | `off` | no visit statistics from your page (see "Privacy") |

The French attribute names used before still work:
`langue`, `histoire`, `cle`, and `theme="clair"` / `"sombre"`.

Removed from the page (a single-page application changing views, for
example), the element stops its timers; moved within the page, the game
goes on; put back later, it starts again from the save.

Example: a networking course that opens "The Lost Packet" directly:

```html
<quetes-de-sysadmin story="packet" save-key="networking-course" lang="en"></quetes-de-sysadmin>
```

## Exam mode

Exam mode (no hints, a timer per chapter) is a checkbox at the bottom of
the game. A page can show it elsewhere, for instance in a section for
teachers: add `exam-control="page"`, then use the element's `exam`
property (setting it restarts the current chapter, after a confirmation if
the chapter is in progress) and its `exam-change` event
(`event.detail.exam`), as the site's home page does in
`src/exam-control.ts`. Your script must be a file, not inline, if your
page has a CSP.

## The app badge event

When what deserves attention changes (stories released since the last
visit, today's incident not solved yet), the game dispatches a `qds-badge`
event (`event.detail.count`), which bubbles out of the element. The site
shows it on the installed app's icon (`src/pwa/badge.ts`); a host page may
ignore it, or use it as it likes.

## Reporting a problem

The game has its own "Report a problem or an idea" button. A page may open
the same dialog from its own link by calling the element's
`openFeedback()` method, as the site's footer does in
`src/pwa/feedback-link.ts`. Nothing is sent: the player sees the report
and opens a GitHub issue or copies the text themselves.

## Colours

The game lives in a shadow root (Shadow DOM): its styles don't spill onto
the page, and the page's styles don't break it. To match your site, redefine
these CSS variables on the element. Without them, the game uses its
"machine room" theme: console light (phosphor green, amber LEDs) on a
charcoal background if the system is in dark mode, a "clean room" in light
mode.

```css
quetes-de-sysadmin {
  --qds-accent: #0b6e4f;
  --qds-amber: #8a4f00;
  --qds-background: #ffffff;
  --qds-card: #f5f5f5;
  --qds-text: #111111;
  --qds-muted: #555555;
  --qds-border: #dddddd;
  --qds-terminal-background: #101010;
  --qds-terminal-text: #e0ffe0;
  --qds-terminal-prompt: #ffcc66;
  --qds-font: system-ui, sans-serif;
  --qds-font-mono: ui-monospace, monospace;
}
```

`--qds-accent` colours the links, the buttons and the LEDs of finished
chapters; `--qds-amber`, the LED of the next chapter to play and the
difficulty stars. Keep enough contrast (WCAG AA) between text and background.
The French names of earlier versions (`--qds-ambre`, `--qds-fond`,
`--qds-carte`, `--qds-texte`, `--qds-discret`, `--qds-bord`,
`--qds-terminal-fond`, `--qds-terminal-texte`, `--qds-terminal-invite`,
`--qds-police`, `--qds-police-mono`, `--qds-taille-terminal`) still work.

## Licence and credit

The code is under the **GPL v3 or later** and the texts under **CC BY-SA
4.0**: you may use, modify and redistribute it, provided you keep the same
licences and the credit shown under the game (the Sysadmin Quests project,
inspired by Terminus, created at MIT by Shawn Conrad and Michele
Pratusevich).

## Conditions

- **Free**: no fee, no account, no registration.
- **Credit expected**: leave the credit under the game as it is.
- **No guarantee of availability**: the file served by sysadmin.rouages.net
  is run by volunteers; it may change, move or stop. For a class or a
  service that must not depend on us, **host it yourself**: copy the folder
  `dist/integration/` (see "In two lines"), nothing else is needed.
- **Source code**: the file starts with a notice giving the licence and the
  address of the source ([github.com/Rouages-du-net/quetes-de-sysadmin](https://github.com/Rouages-du-net/quetes-de-sysadmin));
  keep that notice if you copy it. Third-party notices:
  [THIRD-PARTY.md](../THIRD-PARTY.md).
- **Tell us (optional)**: if you embed the game, you may add your site to the
  list in the README (see "Who uses it"). Nothing obliges you to, and nothing
  is tracked to build that list.

## Privacy

**Visit statistics.** The file served by sysadmin.rouages.net counts, on
the project's own [Umami](https://umami.is) server, a few anonymous
figures, so that we know where the game is used: one view when the game
loads (your page's host name only, never its title nor its path; the
origin of the site the visitor came from, if another one; the screen's
size and the browser's language), then an event when a story is opened
(its id), when a chapter is finished (its id) and the game's language. No
cookie, no identifier kept in the browser, no third-party script: the game
posts these figures itself. Never what the player types, their save, their
progress codes or their name. Nothing is sent in exam mode, nor when the
browser asks not to be tracked (Do Not Track, Global Privacy Control). The
figures are kept 25 months at most. The exact list: [docs/DEPLOYMENT.md, "Statistics"](DEPLOYMENT.md#statistics).

To turn them off on your page, add `stats="off"`:

```html
<quetes-de-sysadmin stats="off"></quetes-de-sysadmin>
```

If your page has its own Content Security Policy, its `connect-src` must
allow the statistics server for them to be counted; otherwise the browser
blocks the request (and may say so in its console) and the game plays the
same. A copy of `dist/integration/` built without the statistics variables
(the default, see `.env.example`) sends nothing at all.

**Everything else stays in the browser.** Progress is kept in the
`localStorage` of the host page, under the chosen key. Next to it, the same
key with a suffix keeps the display settings (`KEY-display`), on-call
results (`KEY-on-call`, from which the on-call streak is computed), the last
runs of each finished chapter, to compare a replay with (`KEY-runs`: numbers
and the commands typed), what's new since the last visit (`KEY-whats-new`:
the newest release seen, the stories still marked "New") and the chapter in
progress, one per language (`KEY-autosave-en`, `KEY-autosave-fr`): the
inputs typed since the chapter opened, so the game can offer to resume it
after the page was closed. They may hold the story's passwords as the player
typed them: fictional game passwords, which stay in the browser like the
rest. The player can turn this autosave off in the settings.

The daily reminder's calendar file is made in the browser and downloaded:
nothing leaves it, and only the player's calendar app keeps the reminder.
The feed of new stories is a static file that feed readers fetch: the site
learns nothing about them.
