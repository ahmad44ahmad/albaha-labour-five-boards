# CLAUDE.md: albaha-labour-five-boards

Five interactive Arabic (RTL) boards on Al-Baha's labour market, 2016 to 2026: the sister of `ten-years-five-boards`. The deliverable is
ONE self-contained file, `dist/index.html`, pasted whole into a Google Sites embed or served by GitHub Pages. `src/` is the source of truth;
`dist/` is built, never committed. The repository is public: no secrets, keys or personal data.
A push to `main` that passes every check is published at once: https://ahmad44ahmad.github.io/albaha-labour-five-boards/

## Commands
```
npm ci                 # once; then `npx playwright install chromium webkit` for the checks
npm run data           # src/data/labour.json, sources/series-excerpt.json and sources/seal.json, from sources/ and C:/dev/rasd-albaha/data (read only, local)
npm run build          # dist/index.html, dist/og.jpg, dist/apple-touch-icon.png       (npm run dev: rebuild on change, http://localhost:4173)
npm run og             # redraw src/assets/og.jpg from the built page (build first, and again after)
npm run icon           # redraw src/assets/apple-touch-icon.png from the ministry's mark (src/assets/mark.svg, as it is)
npm run check:source   # asks DataSaudi the saved queries again: 0 as it was read, 10 changed, 2 not read. It writes nothing
npm test               # build, then every check side by side; ENGINES=chromium,webkit adds Safari's engine
```
- `check:copy`: the figures, ranks, years and conditions of the prose, recomputed from `sources/` with its own arithmetic, not the page's module, and looked
  for in their own sentence; every cell of `labour.json` against its table; `sources/seal.json` (checksums), so a source changed without `npm run data` fails.
  It also compares the day of every event read from a post on X with the time in the post's id, in Riyadh time.
  It cannot check a sentence whose source is a news page (the health staff of 2027, the wording of an event): those are read by a person, `docs/SOURCES.md`.
- `verify:sim`: board 5's goals against a search on the source table; `--self-test` plants five faults (the prototype's bar and one in the second ladder among them).
- `verify:layout` / `verify:phone`: every state of every board, by its address and by its tab: labels or dots on one another, text outside its card, a chart
  drawn for another size than it is shown at, a percent sign on the wrong side, sideways scroll, words under 12 px, a face that is not loaded, a button or heading too pale for its ground; board 4's sheet of events and every tooltip too. `--self-test` spoils the page
  ten ways, each to be caught by its own measure. One visible page per window: a hidden tab draws slowly.
- `verify:phone` also runs `phone.mjs`: on a phone the chart that plays is brought between the tabs and the dock before its years go on, and the first
  visit's opening waits for it; both engines' touch, with and without `scrollend`, on a busy phone, and what the page showed at each step.
- `verify:behave`: playing, dragging the years, filters, sliders, dialog, touch, the short laptop window and the column with a mouse (`short`, `column`: in Chromium with its scrollbars shown,
  which Playwright hides). `verify:keys`: the keyboard, names, roles, states.
  The numbers expected there are written out by hand: work them out, never copy them from the page.
  Playwright's WebKit now and then stops drawing a window: `framed()` in `common.mjs` repeats such a run once and prints `NOTE`.
  A failed check is never repeated, every wait has an end, and `all.mjs` stops a part after eight minutes.

## Rules for changes
- `docs/SOURCES.md` decides what may be said. A new claim is added there first, with its source and what it does not say.
- GOSI and the private sector are two counts by two definitions: never added, subtracted, joined, or called by each other's name.
- The registers are counts at the end of each quarter; the survey's rates are yearly averages, and their "2026" is the last four quarters. A line never
  crosses a change of estimate or questionnaire: the Kingdom 2021 and 2025, the regions 2021, 2023 and 2025; and, once its data are added,
  2027-Q1 in social insurance, the civil service and the two together (health staff move from one register to the other). Compare the same quarter with the same quarter.
- What does not flatter stays on the page: the fall in men, participation, the private sector's Saudi share, the rate of labour cases.
- A rank is shown only where it does not turn on counts the source contradicts (`unranked()` in `boards/ranks.js`). An indicator the source has only from a
  later year (`from` in `core/stats.js`) has no value, dots, place or bar before it, and is not counted (`missing()`): never `unranked()`, whose lead speaks of growth.
- The Kingdom's employment ratio is the total row of the regional table (`ek`), not participation x (1 - unemployment): that stays in `check-copy.mjs`, as a counter-check.
- National decisions beside local numbers: never a cause.
- `.github/workflows/source-watch.yml` runs `check:source` every Sunday and opens an issue when the figures have changed, one for each change, with the steps in it. A new quarter is brought in by a person: the
  headlines rest on the numbers. GitHub turns a schedule off after 60 days without activity; the last step turns it on again, which is not proven to be enough.
- An event on board 4 was opened at its public source; its wording (`text` in `sources/labour-events.json`) may be narrower than the register's,
  never wider. `also` = later rows of the same matter, not counted: they open under their event, and the
  sheet's title counts them apart (`evidence.js`). The day of an event read from a post on X is the day of that post in Riyadh; from a page, the day the page gives (`iso` corrects the register's). Governorate tags are read from the words shown, never typed;
  the ones no event names are the census list less those, and a missing name is never said to be a missing service.
- The search in the sheet of events (`evidence.js`) reads an event's words, year and source, folded by `plain()`: no `\u` escape there, the build refuses it. The field
  stands after the close button, at 16 px or more, and on a phone the sheet keeps its height while it shows.
- The register (`C:/dev/rasd-albaha`) and `C:/dev/ten-years-five-boards` are read, never written.
- Board 5's arithmetic lives in `core/stats.js` (`goals`), so that it can be tested without a page; `weight.js` only draws it.
- Board 5 has two ladders (`st.by`): women among Saudis, and Saudis among all participants, never called «نسبة توطين». The five «تجاوز» goals and the reset go back to the
  first. Changing the ladder moves nothing: the rank's name is short because a longer one wraps the headline, and the line's padding in `.cl .ln` follows the ladder's columns, on the stage and in `phone.css`.
- A board fills its words before it draws its charts: a chart takes the size the words leave (`box()`).
- Two views: the laptop stage (1560x900, scaled) and the phone column, up to 1023 px wide whatever the pointer. The query is written twice, in `fit-stage.js` and
  `styles/phone.css`. Where a short window would take the stage under 0.8, it takes the window's width instead, up to 0.9, and the page scrolls (`html.tall`). There and
  in the column a new board starts at its headline (`go()`). Paper takes the stage: printed from the column, the charts are drawn for it, but only
  where the paper is as wide as the stage: in a frame of another page it would be cut (`matchMedia('print')` in `controls.js`).
- A click after a touch does not say where the finger was: the browser moves it to a target, and Safari's engine calls it a mouse's. Ask `finger()` in `tooltip.js`: it answers
  for the one click that follows the finger, and never for a press that no pointer made.
  On the phone view a touch on board 4's dots opens every event within 22 px of the finger, the nearest first (`touched()` in `field.js`). Scripts ask `narrow()`. `media.css` and `fit-stage.css` stay last.
- On the phone `#play` first draws its first step, then brings the chart into the band between the tabs and the dock, then lets the years go on
  (`core/frame.js`, the same file in both dashboards: change both). The opening waits until 70% of the chart has come to rest there, and never scrolls by itself.
  It reads where the page stands only in a drawn frame: a busy phone tells an old place, and Chromium adds what it has glided since to a jump.
- Scripts are bundled to classic IIFE, never `type="module"` (Google Sites embed). No CDN, no request outside the file, but for `apple-touch-icon.png`, which an iPhone reads when the page is added to its home screen.
- A new character: the build says so; rerun `tools/fonts/subset.py` (it reads the tag `v1-single-file` of the first dashboard beside this repository).
- Western digits; a percentage in a sentence goes through `bd()` or `ltr()`. The ministry logo is never edited or recoloured.
- The `og:` tags in `src/index.html` carry the address the page is expected to have; change them if the repository gets another name.
- Playwright's WebKit on Windows lifts a word whose tanween ends a line, in every font. Judge tanween on a real iPhone.
