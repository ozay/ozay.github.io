# ozay.github.io

The personal site of Özay Özaydın, live at <https://ozay.github.io>.
Static and bilingual (EN/TR). Plain HTML, CSS and vanilla JavaScript —
no build step, no framework, no package manager, no trackers, no cookies.
The one request to a third party is the Chess.com public API, which the chess
page calls for the current rating; it carries no identifier and sets no cookie.

## Running it locally

The blog loads posts with `fetch`, which browsers block for pages opened straight
from disk (`file://`). So serve the folder over HTTP:

```bash
python3 -m http.server 4321
```

Then open <http://localhost:4321>. Everything except the blog also works by
double-clicking the HTML files.

## Updating the content

All the content lives in eight files, seven of which you edit by hand. You should never need to touch the HTML to
add a paper, a course, a talk or a post.

| What | File |
|---|---|
| Publications + research themes | `assets/data/publications.js` |
| Book chapters, conference papers | `assets/data/publications.js` (`SITE_CHAPTERS`, `SITE_CONFERENCE_PAPERS`) |
| Courses, themes, universities, active term | `assets/data/courses.js` |
| Bio, links, supervised theses, career timeline | `assets/data/profile.js` |
| Blog index | `assets/data/posts.js` |
| Talks and lecture decks | `assets/data/talks.js` |
| Conference series and editions | `assets/data/conferences.js` |
| Funding sources and partner institutes | `assets/data/funding.js` |
| Chess figures (generated — see below) | `assets/data/chess.js` |

Each file starts with a comment explaining its fields. The pages derive their
figures and headline numbers from these files, so the charts, counts and filters
update themselves.

### A new talk

Put the deck in `talks/<year>-<event>-<topic>/` (see "Presentations" below),
then add an entry at the top of `SITE_TALKS` in `assets/data/talks.js`. A talk
dated in the future shows as **Upcoming** on the Talks page and on the home page
until its last day has passed; nothing needs taking down afterwards. Set
`paper` to a publication's exact title and the card links to it on the Research
page. Lecture decks go in `SITE_LECTURES` instead, and their course's card on
the Teaching page gains a "Lecture slides" button.

### A new conference

`conferences.js` holds two lists, and the split is the point of the file.

`SITE_CONF_SERIES` is the recurring meeting itself — EURO, YAEM, WCTR. A series
changes far more slowly than its dates, so this list stays useful even when
nobody has refreshed the deadlines for a year. Add one when you find a meeting
worth other people's time; set `often: true` and it is also pinned to the band
near the top of the page.

`SITE_CONF_EDITIONS` is one particular year of one series. Give it a `series`
key, a `year`, a city, and then as much as you have actually checked:

- **No `roles`** and it is a listing — it tells a visitor the meeting is
  happening, and claims nothing about you.
- **With `roles`** (`chair`, `organising`, `scientific`, `track`, `reviewer`,
  `speaker`, `attendee`) it joins your record, and shows under "Coming up"
  while it is still in the future.
- **`deadline`** puts it in "Open calls" until that day passes, then drops it.
  Leave it out unless you have opened the page and read it. A wrong deadline is
  worse than no deadline.
- **`date`/`dateEnd` are optional.** With no `date` the card shows the year
  alone — which is how to list a meeting whose days you have not checked. A
  year-only edition counts as upcoming only in a later year, because its month
  is unknown.
- **`talk`** takes the `date` of an entry in `talks.js`, and the card then
  carries that talk's slide link.
- **A one-off conference** that belongs to no series leaves `series` out and
  gives `name` instead. It then shows in the record but not in the directory,
  which is right: nobody can go to it again. Like a series name, `name` is not
  translated.
- **`editionTr` and `countryTr`** give the Turkish forms of the ordinal and the
  country ("45." for "45th", "Almanya" for "Germany"). Without them the English
  form shows in both languages, which is right for a city but wrong for a
  country. The series `name` is deliberately not translated: a conference is
  called what it calls itself.

Only upcoming editions and past ones with a role are shown, so there is no
point listing a past meeting you had nothing to do with.

Set `SITE_CONF_CHECKED` to the day you last opened the links. It is printed in
the caveat at the foot of the page, and a directory that does not say when it
was last looked at is worth nothing.

### Each semester

1. In `assets/data/courses.js`, set `SITE_ACTIVE_TERM` to the new term, e.g.
   `"2027-2028 Fall"`. This drives the "Active this term" badge.
2. Add that term to the front of the `terms` array of every course you are
   teaching. For a brand-new course, copy an existing entry.

That is the whole job. The teaching load chart, the per-course sparklines, the
term counts and the four headline numbers all follow from `terms`.

### A new publication

Add an entry at the **top** of `SITE_PUBLICATIONS`. Set `topic` to one of the keys
in `SITE_TOPICS` at the top of the same file. Fill in `doi` when you have one — the
card then shows a DOI button instead of a Google Scholar search link.

Give `volume`, `issue`, `pages` and `artno` as bare values — `"171"`, `"4"`,
`"270–281"`, `"106999"` — and leave out the ones that do not apply. `Site.bib`
in `site.js` assembles them, so the card reads *Volume 171, Pages 270–281* in
English and *Cilt 171, Sayfa 270–281* in Turkish. The copied citation stays
English in both.

### A new book chapter or conference paper

Add an entry at the **top** of `SITE_CHAPTERS` or `SITE_CONFERENCE_PAPERS`, at
the foot of the same file. Both are kept out of `SITE_PUBLICATIONS` on purpose:
the three figures and the headline count on `research.html` are about journal
articles. Each gets its own section below the filterable list, and neither is
searchable. A conference paper also carries `event`, the conference and where
it was held, in both languages.

### A new funding source

`funding.html` is **unlisted**: it is deliberately absent from the navigation,
the footer and `sitemap.xml`, and carries `<meta name="robots" content="noindex,
nofollow">`. Reach it at <https://ozay.github.io/funding.html>. To publish it properly
later, add the nav and footer entries back (the `navFunding` i18n key is already
there, in both languages), drop the `robots` meta, and add it to the sitemap.

Add an entry to `SITE_FUNDING` in `assets/data/funding.js`. Set `group` to one of
the keys in `SITE_FUNDING_GROUPS` and `kind` to one of `SITE_FUNDING_KINDS`
(`funder`, `portal` or `institute` — not everything listed hands out money).
Set `often: true` and it is also pinned to the band at the top of the page.
The search box covers the name, the `tags` string and both description lines.

### The manuscript tracker

`manuscripts.html` is **unlisted** like the Funding page: not in the nav, the
footer or `sitemap.xml`, and marked `noindex`. It is still public — anyone with
the address can read every title, journal, manuscript ID and decision on it.
Reach it at <https://ozay.github.io/manuscripts.html>.

The data is `assets/data/manuscripts.json`, one entry per submission round in
the order they happened — the same rows as the old "My Papers" sheet. `project`
groups the rounds of one manuscript; `status` is one of `planned`, `submitted`,
`editor`, `review`, `revision`, `major`, `minor`, `accepted`, `rejected`,
`withdrawn`, `returned`, or empty for "not recorded".

**Editing happens on the page.** Open <https://ozay.github.io/manuscripts.html#edit>
once, press **Edit**, and paste a GitHub fine-grained personal access token
limited to this repository with *Contents: Read and write*. The token stays in
that browser's local storage; after that the Edit button is always there in that
browser. Each card has **Update** (record a decision) and **Next round** (a
revision back to the same journal, or a new journal after a rejection); every row
in the list has a pencil. Changes are held as a draft in the browser until you
press **Save to GitHub**, which commits the JSON file to `main` and so triggers the
normal Pages deploy. While signed in, the page reads the file straight from
GitHub, so a save shows at once; the public copy catches up a minute or two later.
**Sign out** removes the token from the browser.

Because the page commits to `main` itself, run `git pull` in this folder before
committing anything locally, or the next push will be rejected.

### Challenges and Traditions

`challenges.html` is the index of the Challenges and Traditions category. Its pages
are `king.html`, the scores of our King games, and `guest-room.html`, the guest the
room is named after each quarter. All three are **unlisted** like the manuscript
tracker: not in the nav, the footer or `sitemap.xml`, and marked `noindex`, but
public to anyone with the address.

To add a game, put an entry at the top of `SITE_KING_GAMES` in
`assets/data/king.js`: who called each deal, the contract, and how many cards or
tricks each player took. Points, totals and every statistic are worked out from
those counts. A deal whose counts do not add up is marked on the page, and so is
any final total that differs from the paper sheet.

The blank score sheet linked at the top of the page is
`assets/files/king-skor-kagidi.pdf`. It is printed from an HTML file kept outside
this repository, in `Assets/Website/King/`.

For the guest room, keep one entry per quarter in `assets/data/guest-room.js`:
names and nights, most recent stay first, no dates of stay. The page works out the
winner and changes the room's name by date.

### The linear calendar

`calendar.html` shows a year with one row per month and one column per day. It is
**unlisted** like the manuscript tracker: not in the nav, the footer or
`sitemap.xml`, and marked `noindex`. Reach it at
<https://ozay.github.io/calendar.html>; add `#2028` to open a given year.

The page is public but **the entries are not in it**, and must never be committed
here. They are kept in the local storage of the browser, under
`ozay-linear-calendar`. **Export** and **Import** move them by hand.

**Full screen** hides everything but the calendar, and **Pop out** opens that same
view in its own window. It can be bookmarked as `calendar.html?view=full`.

**Sync** is optional and set up per device. It keeps the entries in
`calendar.json` in the **private** repository `ozay/calendar-data`, using a
fine-grained token limited to that repository with *Contents: Read and write*
(a separate token from the manuscript tracker's). The page refuses to send
anything if that repository is public. It syncs on opening, after each change,
and every minute while open. Changes from two devices are merged; if both
changed the same entry, the device that syncs last wins, and the repository's
history has the other version. **Disconnect** forgets the token but keeps the
entries.

Two layers come from the site: conferences with dates and
deadlines from `assets/data/conferences.js` (editions with only a year are left
out), and Turkish public holidays from `assets/data/holidays.js`. The religious
holidays there run to 2035, from the Diyanet's lists; add later years to `first`.
Editing or deleting one of these on the page changes it in that browser only;
**Restore original** in its dialog, or the button under **Edit…**, brings it back.

### A new blog post

1. Write `content/posts/<slug>.en.md`, and `content/posts/<slug>.tr.md` if you are
   translating it. Standard Markdown: headings, bold, italics, links, lists,
   blockquotes, code, tables, images.
2. Add an entry at the top of `SITE_POSTS` in `assets/data/posts.js` with the same
   `slug`. Set `hasTr: false` if there is no Turkish version — readers on the
   Turkish setting then see the English text with a short note.

3. Run these two, and commit what they make:

   ```bash
   python3 tools/share-images.py   # the picture shown beside a shared link
   node tools/build-posts.js       # posts/<slug>.html and posts/<slug>.tr.html
   ```

Each post has its own finished page per language, so links show the right title and
picture on LinkedIn and in search. Never edit the pages in `posts/` by hand: change
the Markdown, `posts.js` or `post.html` (their frame, so rerun `build-posts.js` after
changing the menu or footer there) and build again. Old `post.html?p=<slug>` links
forward to the new pages. If you change a title, pass the slug to `share-images.py`
to redraw its picture.

A post about a TED talk also takes a `ted` block (the fields are explained at the
top of `posts.js`). The video then sits above the text, and the post is listed on
the TED page as well as under Writing. Set `live: true` once the Turkish subtitles
are published on ted.com. The player loads only when a reader presses play.

At most one post goes out a day. Run `python3 tools/next-post-date.py` for the date
of a new post: today if today is free, otherwise a week after the last post in the
queue. A post dated ahead stays off every list until its day, then appears by
itself; nothing needs pushing again.

The two posts currently published are starters written to get the blog going.
Edit or delete them as you like; delete both the `.md` files and the entry in
`posts.js`.

### The chess page

`chess.html` is a dashboard over the Chess.com game archive. It is the one page
whose data you do **not** edit by hand.

Two sources feed it, deliberately:

- **The eight numbers in the band at the top** are fetched from the Chess.com
  public API when the page loads, so the rating and the record are always
  current. The API needs no key and sets no cookie. If the request fails — the
  reader is offline, the API is down — the page falls back to the last built
  snapshot and the "Live from Chess.com" badge stays dark.
- **Every figure** comes from `assets/data/chess.js`, which is generated.
  Reading a thousand games in the browser would mean downloading several
  megabytes of notation to draw one line.

To rebuild the figures after a few hundred more games:

```bash
python3 tools/chess-refresh.py
```

It downloads every monthly archive, derives the rating series, the monthly and
per-colour records, the ending reasons, the opening families, the hour-of-day
and game-length breakdowns, and writes `assets/data/chess.js`. The archives are
cached in `tools/.chess-cache/` (git-ignored), so a re-run only fetches the
months that have changed; delete that folder to force a full download. The
script needs nothing but Python 3 — no packages.

The username is the `USERNAME` constant at the top of the script. `TZ` next to
it is the timezone the "when I play" figures are drawn in.

Two things worth knowing before you trust a number on that page:

- The API reports both players' ratings **after** a game. The pairing-gap figure
  is therefore reconstructed from each game's rating change, not measured; the
  page says so. Any new figure comparing your rating to your opponent's needs
  the same correction, or it will simply restate the result.
- Only rated games at the rapid time class are counted, which is what makes the
  totals match the record Chess.com shows on your profile. Daily and blitz games
  are in the archive and are ignored.

The prose on the page reads the numbers out loud. Those sentences are
interpretation, not data. If a rebuild moves a number far enough that a sentence
stops being true, the sentence needs editing too; the figures will not do it for
you.

## Presentations

Talks and lectures are HTML slide decks that share one engine,
`assets/deck/deck.js` and `deck.css`. A deck supplies its slides and its look;
the engine supplies everything else, the same way in every deck.

### A new deck

1. Copy `talks/_template/` to `talks/<year>-<event>-<topic>/`, for example
   `talks/2027-icors-sdg-network/`. For a lecture, copy it to
   `courses/<code>/week-NN/` instead, and add one more `../` to the asset paths
   in its `<head>` and at the end of `<body>`.
2. Set the `<title>` and the canonical link to the deck's new address. The QR
   codes point at that address.
3. Write the slides, one `<section class="slide" data-title="…">` each. The
   `data-title` is what the overview and the presenter view show.

The template's comments explain the rest. Useful pieces inside a slide:

| Markup | What it does |
|---|---|
| `<aside class="notes">…</aside>` | Speaker notes. Shown only in the presenter view. |
| `<div class="deck-qr"></div>` | A QR code to the deck's own address. |
| `<div class="deck-brand"></div>` | Your logo and name. |
| `<button data-go="7">` | Jumps to slide 7. |
| `data-steps="3"` on a slide | Four states (0–3) inside the slide. `→` walks through them before moving on; the slide's script follows along with `Deck.onStep(n, k => …)`. |
| `data-notes="…"` on a slide | Speaker notes as plain text, instead of an `aside`. |
| `\( … \)` and `\[ … \]` | Maths, if the deck loads MathJax (the template does). |

And on the `<main data-deck>` element: `data-back` / `data-back-label` for the
link at the left of the bar, `data-label` for a context line such as
"ENMU2050 · Week 1", and `data-themes="light dark"` to offer a dark mode.
A deck designed at a fixed size, with every measurement in pixels, adds
`data-size="1600x900"`: its slides are laid out at that size and scaled to the
screen. The YAEM 2026 deck works this way; the other two reflow instead.

A deck's own script goes after `deck.js` and can react to slides with
`Deck.onEnter(5, () => { … })`. The Kapıkule deck uses this to animate its charts.

### Presenting

| Key | |
|---|---|
| `→` `←` (or Space) | next / previous slide |
| `O` | overview of all slides |
| `F` | full screen |
| `P` | presenter view: current and next slide, your notes, a timer and a clock |
| `B` | black screen, for discussion; press again to return |
| digits, then `Enter` | jump to that slide, e.g. `1` `2` `Enter` |
| `⌘P` / `Ctrl+P` | print, or save as PDF (see below) |

**Presenter view.** Press `P` and allow the pop-up. Put the presenter window on
your laptop screen and the deck on the projector. Moving in either window moves
both.

**Without internet.** Fonts, maths and the QR library are part of the site, so a
deck needs nothing from the internet. To present at a venue with bad Wi-Fi, open
the deck's `index.html` straight from this folder. **Try that once with Wi-Fi off
before the day:** some browsers refuse web fonts on pages opened from disk, in
which case the slides fall back to a system font. Maths and everything else keep
working.

**A PDF for organisers.** Press `⌘P` (or `Ctrl+P`), or use the PDF button in
the overview, and choose "Save as PDF". Before the print dialog opens, the deck
takes every slide to its finished state behind a black screen: charts drawn,
counters complete, every step revealed. That is why the dialog takes a
couple of seconds to appear. Each slide becomes one page at the deck's own
proportions, in the light theme, without the controls or your notes, and the
deck returns to the slide you were on. The browser's own File → Print skips the
preparation and prints the slides as they currently look.



Two mechanisms, deliberately:

- **Short UI strings** (navigation, buttons, filter labels, chart titles) live in
  `assets/js/i18n.js` and are applied to elements carrying `data-i18n="key"`.
- **Long prose** sits directly in the HTML, in paired blocks:
  `<p data-lang="en">…</p><p data-lang="tr">…</p>`. CSS hides whichever does not
  match `<html lang>`. Both versions are in the page source, which search engines
  like, and you edit the text where you can see it.

The language is remembered in `localStorage` and can be forced with `?lang=tr`.
The theme works the same way, defaulting to the visitor's system preference.

## Layout

```
index.html  about.html  research.html  teaching.html  talks.html
writing.html  post.html  chess.html  contact.html  404.html
conferences.html
wrapped-2026.html         full-screen year review, English only; no shared nav or styles
funding.html              unlisted; see "Funding" below
manuscripts.html          unlisted; see "The manuscript tracker"
calendar.html             unlisted; see "The linear calendar"
challenges.html  king.html  guest-room.html  unlisted; see "Challenges and Traditions"
assets/
  css/base.css      design tokens, layout, shared components
  css/pages.css     hero, timeline, charts, cards, blog
  css/calendar.css  the linear calendar, including its print layout
  js/site.js        theme, language, nav, reveals, counters
  js/i18n.js        UI string dictionary
  js/charts.js      SVG chart builders (no dependencies)
  js/home.js  about.js  research.js  teaching.js  talks.js  blog.js  post.js
  js/funding.js    the Funding page
  js/conferences.js the Conferences page
  js/chess.js      the Chess page
  js/manuscripts.js the manuscript tracker (reads and saves data/manuscripts.json)
  js/king.js        the King page (reads data/king.js)
  js/guest-room.js  the guest room page (reads data/guest-room.js)
  js/calendar.js    the linear calendar (entries stay in the browser)
  js/vendor/marked.min.js   Markdown parser, v12.0.2, vendored on purpose
  data/             the content files (chess.js is generated)
  img/logo.svg  favicon.svg
  deck/             the shared slide engine (see "Presentations")
    deck.css  deck.js
    fonts/          Archivo, Overpass and STIX Two Text, served locally
    vendor/         MathJax 3.2.2 and qrcode-generator 1.4.4
content/posts/      the Markdown posts
talks/<slug>/       one folder per talk; talks/_template/ is the starter
tools/chess-refresh.py    rebuilds assets/data/chess.js from the Chess.com API
courses/<code>/<week>/   lecture decks, e.g. courses/enmu2050/week-01/

kapikule.html  multivariate-week1-trial.html
content/yaem2026-chemdecision.html  content/multivariate-week1-trial.html
                    old addresses that now forward to the new ones

.nojekyll           stops GitHub Pages running Jekyll over the folder
.github/workflows/  the Pages deploy job
```

This folder is the whole repository. It sits inside `Assets/Website/`, which is
free to hold anything else you like — drafts, source images, the old Google Sites
export — none of which is tracked or published.

The navigation and footer are repeated in each HTML file, since there is no build
step. If you change a nav link, change it in all twelve pages — and match whole
lines, because the header's `<li>` is a suffix of the footer's (same markup, six
spaces of indent against ten), so a plain substring replace drops a stray
nav-indented link into the footer list.

## Publishing (GitHub Pages)

The site lives at **<https://ozay.github.io>**.

This repository deploys itself. `.github/workflows/deploy.yml` uploads the whole
folder to GitHub Pages on every push to `main` — there is no build step, because
the site is already static.

Two files make that work, and neither should be deleted:

| File | Why it is there |
|---|---|
| `.nojekyll` | Stops Pages running the site through Jekyll, which would otherwise ignore files and folders beginning with `_`. |
| `.github/workflows/deploy.yml` | The deploy job itself. |

Because the repository is named `ozay.github.io`, it is a GitHub *user site*: it
publishes at the root of the domain, so every relative path in the HTML resolves
without a base-path prefix.

### Settings this repository depends on

These are configured once, in the GitHub web UI:

1. **Default branch is `main`** — *Settings → General → Default branch*. The
   workflow only triggers on pushes to `main`.
2. **Pages source is "Deploy from a branch"** (`main`, `/ (root)`) — *Settings →
   Pages → Build and deployment → Source*. GitHub then publishes every push
   itself, and `deploy.yml` runs alongside it. The source was switched to
   "GitHub Actions" in November 2026 and about half the deploys then failed at
   random with *No artifacts named "github-pages" were found*, so it went back.
3. **The `github-pages` environment allows `main`** — *Settings → Environments →
   github-pages → Deployment branches and tags*. This repository previously
   deployed from `master`, so the environment may still be pinned to it. A run
   that fails with *"Branch main is not allowed to deploy to github-pages due to
   environment protection rules"* means this needs fixing.

### Everyday use

```bash
git add -A && git commit -m "Add autumn 2027 courses" && git push
```

Watch the run on the *Actions* tab; it takes about a minute.

### Using a custom domain later

Nothing here is locked to `ozay.github.io`. To move the site to your own domain:

1. Add a file named `CNAME` at the root of this repository containing just the
   domain, e.g. `ozay.in`.
2. Point the domain's DNS at GitHub — four A records on the apex
   (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`)
   and a `CNAME` record for `www` pointing at `ozay.github.io.`.
3. Update the absolute URLs that refer to the site by name: the
   `<link rel="canonical">` and `<meta property="og:url">` tags in each HTML
   file, the `Sitemap:` line in `robots.txt`, and every `<loc>` in `sitemap.xml`.

Do the DNS before adding `CNAME`. Pages sets the custom domain the moment a
deploy sees that file, and immediately starts redirecting `ozay.github.io` to it —
which goes nowhere until DNS has propagated.

### Old Google Sites links

The previous site was on Google Sites. These paths will not resolve here:

| Old | New |
|---|---|
| `/home` | `index.html` |
| `/about-me` | `about.html` |
| `/courses` | `teaching.html` |
| `/publications` | `research.html` |
| `/contact` | `contact.html` |

### A caution about Dropbox

This repository lives inside Dropbox, and Dropbox syncs `.git/` along with
everything else. That is usually fine on one machine, but if you ever edit the
site from two machines at once, Dropbox can sync Git's internal files mid-write
and corrupt the repository. If that worries you, move this `ozay.github.io`
folder somewhere outside Dropbox and let GitHub be the backup instead — the repo
is then the single source of truth.

## Notes on the data

- Publication **themes** and course **themes** are editorial judgements, assigned
  by hand in the data files. Change any you disagree with; the charts follow.
- The chart colours come from a colourblind-safe palette validated for both light
  and dark surfaces. If you change them, keep the categorical order fixed rather
  than cycling hues, and keep the "show data table" toggles — they are what makes
  the figures readable without relying on colour.
- Co-author counts, course totals and every headline number are computed from the
  data files at page load, so they cannot drift out of sync with the lists.
