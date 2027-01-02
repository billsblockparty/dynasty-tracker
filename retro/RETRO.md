# RETRO.md: the Retro edition ("DynastyCast")

Retro's own design source of truth. Since 2026-11-24 (brief FR-1) the retro look is BBP's only published look: the tracker
theme below is the site root. `DESIGN.md` governs YILM's look and the structure both sites share; none of its look rules
apply here, and nothing in this file applies to YILM or to Classic's own build. Gradients and glow are allowed here and only here.

Page: `/dynasty-tracker/retro/` (`site/retro/index.html`, self-contained, plus `site/retro/data.json` for in-place
updates). BBP only; not ported to YILM.

## Isolation (hard rules)

1. All Retro code lives in `retro/`: `build.py`, `template.html`, this file (and, for the tracker theme below, `theme_build.py`,
   `theme.css`, `theme.js`, `wordmark.svg`, `wordmark_gen.py`, the `favicon*` files, `fonts/`; `qa/` holds development audits only).
2. `retro/build.py` only reads `pipeline/` (as text / JSON; it never imports or runs a pipeline script) and only
   writes `site/retro/`. It shares no CSS, JS or fitting code with Classic.
3. Nothing under `pipeline/` and nothing in Classic's HTML/CSS/JS is edited for Retro (`pipeline/` stays identical to YILM's
   shared code). Classic's build has no link to Retro; the published root (the tracker theme) is BBP's only tracker page, and the
   loop links to it ("Tracker").
4. The page reads Classic's `../build.json` (read-only) to notice a new deploy. That is its only runtime dependency
   on Classic; `build.py` itself never reads `site/`.

## Build

- `python3 retro/build.py` (workflow step "Retro edition", directly after "Past seasons (year switch)",
  `continue-on-error: true`; runs in every mode, so it refreshes with the Tuesday update and the 10-minute live runs). The
  tracker theme ("Mechanism" below) runs later, after "Save season data", and a failure there stops the deploy.
- Atomic: `index.html` and `data.json` are written to a temp directory and moved to `site/retro/` together, only after
  everything succeeded. Any
  missing or malformed input: message on stderr, exit 1, and `site/retro/` does not exist (a stale one is removed).
  The tracker still deploys (the theme step then writes `site/retro/tracker/`, the redirect, again).
- `retro/**` is not in the workflow's push paths. Test with Actions > Run workflow > build.
- Needs Pillow (already installed by the workflow's Install step).
- `template.html` is the page; `build.py` replaces the single marker `/*__RETRO_DATA__*/` with
  `const TV="<template version>";let D={...};`.
- `data.json` = the same `D` plus `tv`. `D.v` is the data version (first 12 hex of the SHA-256 of the data);
  `tv` / `TV` is the template version (first 12 hex of the SHA-256 of `template.html`). Neither is Classic's
  `build.json` `v`: `build.py` reads nothing outside `pipeline/`.

## Screens and data sources

| # | Screen | Source (read-only) | Fields of `D` |
|---|---|---|---|
| 1 | League Standings | `data_block.js`: `G`, `T` (w, l, pf), `H` (order), `PH` (movement, computed, not shown) | `stand` |
| 2 | Current Scoreboard | `wk{G+1}.json` `out[rid].mid / .pts` + `FUT` win % (pre-game figure, does not move in-game); `done` / `live` / `home` for the label | `mus`, `wk` |
| 3 | Week G+1 Forecast | `data_block.js`: `FUT` week G+1 projected score and win % | `mus` |
| 4 | Week G Results | `data_block.js`: `WK` week G; winner first, highest winning score first | `res` |
| 5 | League Almanac | `WK` (highest / lowest single week), `T` (PF, PA, all-play, luck high / low); ties go to the higher seed | `alm` |
| 6 | Hall of Champions | `champions.json` | `champs` |
| - | Team pictures | `avatars/{roster id}.webp` via `history/teams.json` `sleeper_roster`, shrunk to 20x20 PNG (bilinear), inlined | `av` |
| - | Short names | first `FN` key in `new_tail.js` naming the team; a team `FN` does not list takes `SH[roster id]` from `full_update.py` | `sh` |

- H2H standings only. Bye line under seed 2, playoff line under seed 6 (fixed in the template, BBP's format).
- Matchups are ordered by Sleeper matchup id, the favourite (higher win %) on top.
- No `wk{G+1}.json` (after the last regular-season week): screens 2 and 3 and the score lines of the ticker are left
  out; the build succeeds.
- Screen 2's panel header has three states (`D.wk`), decided from the week file's own fields: `done` (NFL teams
  whose game is final), `live` (NFL teams playing now), `home` (the week's home teams, one per game, so
  2 x `len(home)` teams play that week):
  - `Week N · Final` (`final`): `home` is not empty, `live` is empty, every `home` team is in `done`, and `done`
    holds at least 2 x `len(home)` teams. Stays until the next weekly build moves `G` on.
  - `Week N · Live` (`live`): not final, and `done` or `live` is not empty or any fantasy score is above 0.
  - `Week N · Pre-game` (`pre`): everything else (what `full_update.py` writes on Tuesday: `done` empty, all `pts` 0).
- Never highlight Bill's Block Party (DESIGN.md rule 13 applies here too). Champions and records show whoever the
  data says.
- `<meta name="robots" content="noindex">`. Start screen has a small CLASSIC link to `../`.

## Tokens (`:root` in template.html)

| Token | Value | Job |
|---|---|---|
| `--purple` | `#332370` | frame background, gradient end |
| `--orange` | `#e28144` | gradient end (header bar, stage) |
| `--blue` | `#354e84` | panels, lower display line |
| `--gray` | `#545658` | spare |
| `--yellow` | `#ffff6f` | titles, column heads, rank numbers, playoff line |
| `--peri` | `#8b9df8` | dimmed text (losers, win %), bye line, badge ring |
| `--white` / `--black` | `#fff` / `#000` | text fill / outline and hard shadow |
| `--win` / `--loss` | `#7dffa0` / `#ff8f8f` | spare |
| `--line` | `#8da4e8` | rule above the lower display line |
| `--badge-hi` / `--badge-lo` | `#5f6def` / `#2040fa` | TL badge and favicon plate fill (gradient) |
| `--glow` | `rgba(255,255,255,.25)` | panel inner glow |
| `--drift` | `#222` | luminance drift layer |
| `--halo` | `rgba(255,255,255,.35)` | soft-focus text glow |
| `--wash` | `#808080` | desaturation overlay |
| `--card` | 8-step blue gradient | champion cards |

## Type treatment

- Martian Mono (Google Fonts, variable: wdth 75-112.5, wght 100-800), `font-stretch:75%`, `letter-spacing:-.05em`;
  the clock uses 112.5%.
- Every text in the frame: black outline under the fill (`-webkit-text-stroke:2px #000; paint-order:stroke`, `.375cqw`
  on the 4:3 layout), hard offset shadow `.375cqw .375cqw #000`, plus a faint halo `0 0 .06em var(--halo)`.
- Phones: full-bleed frame, `font-size:clamp(.875rem,4vw,1.125rem)`, side margin 24px. Wide screens (>=768px and
  landscape): a 4:3 frame, `font-size:min(4vh,3vw)`, side margin 7.8125%.
- Standings columns: rank `1.6em`, picture, name `1fr`, W-L `3.1em`, PF `4.6em`; on phones rank `1.4em`, W-L `2.6em`,
  PF `4.2em` (holds 1999.9). PF was 4.6em on phones until 2026-11-09: at 360 the longest short name ("Block Party")
  had 0.6px to spare in Chromium and overran its box by 3.4px in WebKitGTK; now 6.4px / 2.4px to spare.

## Team names (fit rule)

- Every team name, on every screen and in the ticker, starts as the full name. `fitNames()` keeps it when it fits its
  own box on one line; otherwise that one element shows the short form (so one screen can mix full and short names).
  Ticker: per message, full names if the whole message fits, else short names.
- The test is the text width (a Range, to a fraction of a pixel) against the box's content width. Type size, column
  widths and layout are never changed to make a name fit.
- Runs after every screen change, on resize, when fonts finish loading, and after the turn-on.
- Name boxes (`.nm`) and the title (`h1`) do not clip (`overflow:visible`): a clip box there shaved the outline and
  hard shadow at its edges. The ticker keeps its clip box, widened by `.25em` side padding that only the outline and
  shadow may enter.

## Overlays and motion

- `.desat`: `--wash` with `mix-blend-mode:saturation`, opacity .1 (10% desaturation).
- `.drift`: vertical black / `--drift` gradient, `mix-blend-mode:screen`, opacity .06, 8s alternate.
- `canvas.grain`: half-resolution noise redrawn every 83ms, `mix-blend-mode:overlay`, opacity .18.
- `.flash` + `tvon`: 1.6s TV turn-on when Start is pressed.
- Wipe: each screen and each ticker message is revealed left to right with `clip-path` in steps (0.55s / 0.45s).
- Screens advance every 10s on the wall clock; tap the left / right half or use the arrow keys (Space = next), the
  chosen screen gets its full 10s. Page bars show the position.
- Music: Web Audio synthesis only (no audio file); Sound button toggles it.

## The no-container-filter lesson

No `filter` on any container. iOS Safari re-rasterises a filtered ancestor at low resolution after each animation,
so everything inside goes blurry. Soft focus therefore comes from the text halo, and the wash from the
saturation-blend overlay. The only `filter` on the page is the `drop-shadow` on the TL badge (`.mk`), which holds
nothing but its own drawn mark (one small inline svg since 2026-11-12; two lines of text before). Keep it that way.

## TL badge and favicon (2026-11-12)

One mark everywhere (Nicklaus, 2026-11-12): **TL**, T in `--yellow` (as "THE"), L in `--white` (as "LEAGUE"), on the blue plate. It
replaces the ODL / DYNASTY badge and the ODL favicon of pass 5 (same day, earlier).

- **Badge** (`.mk` in the loop's header): the plate is unchanged CSS (gradient `--badge-hi` to `--badge-lo`, white 2px border,
  periwinkle hairline, hard shadow, the same box: 67.36 x 53.06px at 402 wide, 139.67 x 110px at 1280 x 800). On it, one inline svg
  (`.mk-g`, viewBox 127 x 100 = the plate, out of flow so the plate keeps its box; `wordmark_gen.py badge()`): TL alone, no second
  line. It is the favicon's 32px composition scaled by 5/3: cap 60 of the plate's 100, strokes 10, T 30 wide, L 20 wide, 10 apart,
  black outline 3.33, `--orange` step at 3.33 / 3.33, `--peri` step at 6.67 / 6.67; T's steps reach L's outline. Total ink 73.3 x 73.3
  units, centred. Measured from pixels (8x): ink to the plate's inner frame 13.75 / 13.5px left / right and 6.5 / 6.75px top / bottom
  at 402 wide (ink 35.75 x 35.75px), 29.1 / 28.4px and 14.25 / 14.25px at 1280 x 800 (ink 77.5px). No closed counters; the narrowest
  opening (between T's periwinkle step and L's outline, under T's bar) is 6.67 units = 3.5px at 402 wide, 7.3px at 1280 x 800. Contrast on the plate's
  gradient as the favicon's (below). Tokens only (`--white --yellow --orange --peri --black`), no new token.
- **Letters.** T and L here are the icons' grid letters (`_tl()`: square corners, whole units), not `letters()`. `letters()` still
  holds O D S N Y (pass 5, for ODL / DYNASTY) and the pair gaps `GO` / `GD`: unused by anything since this change, kept for a later
  word. `wordmark.svg` itself is unchanged (`wordmark_gen.py C` still reproduces it byte for byte).
- **Favicon** (cleanup job 1). The same mark on the same plate (gradient `--badge-hi` to `--badge-lo`, white border, hard shadow). Square letters as the wordmark's T and L, on a
  whole-unit grid. Three drawings from `wordmark_gen.py` (literal token values: a favicon cannot read the page's custom properties):
  - **16px** (`icon16()` -> `retro/favicon-16.svg` -> `favicon-16.png`): hand-hinted, 1 unit = 1 pixel, `shape-rendering:crispEdges`.
    Plain letters with 2px strokes, no outline, no steps. T 6 x 9, L 4 x 9, 1px apart; ink to the plate's inner frame 1 / 1 / 2 / 2px
    (left / right / top / bottom), read from the PNG's pixels.
  - **32px** (`icon()` -> `retro/favicon.svg`, viewBox 64 -> `favicon-32.png`): the stepped title's treatment: black outline, `--orange`
    step at 1 / 1px, `--peri` step at 2 / 2px; stems 3px. T's steps touch L's outline, as in the wordmark. Total ink (fill, outline,
    steps) 2.50px from the plate's inner frame on all four sides (measured on a 16x render).
  - **180px** (`icon180()` -> `favicon-180.png`, apple-touch-icon): the 32px artwork scaled 2.375 on `--purple`, 14px margin, opaque.
  - Contrast on the plate's gradient (3:1 required, graphics): white 4.27 (top) to 6.61:1 (bottom), yellow 4.02 to 6.23:1.
  - **Links: PNG only, three, each with its size** (`sizes="16x16"`, `"32x32"`, apple-touch `"180x180"`), so a tab at 1x takes the
    hinted 16px drawing and a tab at 2x the 32px one. No svg icon link: a browser that prefers an svg icon at any size would scale the
    32px artwork down to 16px, the unreadable case this replaces. `favicon.svg` and `favicon-16.svg` stay in the repo as the PNGs'
    sources. Desktop Safari's pinned-tab `mask-icon` is still not provided.
- **Single source:** `python3 retro/wordmark_gen.py apply` writes `retro/favicon.html` (three self-contained `<link>` tags, data URIs)
  and the marked blocks of `template.html` (`<!--ICON-->`, `<!--MK-->`, `/*MK-CSS*/`) from the committed files. The builds read the
  committed results only: `build.py` is unchanged (the links and the svg are part of the template, so `tv` changes with them);
  `theme_build.py` reads `favicon.html` (patch 9; still exactly three links). After changing a letter or an icon:
  `wordmark_gen.py icon > retro/favicon.svg`, `wordmark_gen.py icon16 > retro/favicon-16.svg`, `python3 retro/qa/icons_png.py`,
  `wordmark_gen.py apply`, rebuild, `retro/qa/loop.py badge`.
## Auto-update (no reload)

- Every 2 minutes the page fetches `../build.json` (`no-store`). When its `v` is one the page has not handled yet
  (the first poll after load included), it fetches `./data.json` (`no-store`).
- New data (`data.json` `v` differs from the page's `D.v`): held until the next screen change, then swapped in place.
  The screen list, the stage and the ticker are rebuilt (screens 2 and 3 appear or disappear with `mus`); pictures
  already on the page are kept. No reload: the music keeps playing and the clock sync (`offset`) is untouched.
- `data.json` missing, not JSON or the wrong shape: the current data stays and the next poll tries again.
- Template changed (`data.json` `tv` differs from the page's `TV`): the page reloads at the next screen change. That
  reload skips the start screen (no turn-on, sound off: browsers do not start audio without a tap) so an unattended
  screen keeps running. A manual reload shows the start screen as usual.

## Checks before shipping a change

- 360, 402, 440 wide and 1280x800, every screen, captured after the wipe: nothing clipped, wrapped or ellipsised;
  every team name on one line; panels full width between the side margins (measured).
- Measure with Martian Mono actually loaded (it does not load in the sandbox without a local copy).
- Real iPhone Safari is checked by Nicklaus.
- Classic unchanged: `git status` shows changes only in `retro/` (plus the documented one-liners).

---

# Tracker theme (the site root, `/dynasty-tracker/`)

The full tracker in the DynastyCast look: Classic's built page with the theme, published at the site root
`/dynasty-tracker/` since 2026-11-24 (brief FR-1; from 2026-11-09 it was a sandbox copy at `/dynasty-tracker/retro/tracker/`,
which is now a redirect to the root that keeps the `#hash`). BBP's only look: Classic's own page is a build intermediate and is
not published. These rules replace DESIGN.md's look rules on BBP; Nicklaus's precision standards carry over. BBP only. The loop
links here ("Tracker"). Below, "the copy" means this page.

## Status per tab

| Tab | Status | Effort left |
|---|---|---|
| Standings, phones (360P / 402P / 440P / 874L; Dumb, Nerd, H2H, Median) | `LIVE` 2026-11-09; Glossary 2026-11-12; rank chips and streak tile on the one solid recipe 2026-11-12 (cleanup job 2) | - |
| Standings, desktop (>= 1100px, incl. 956L: the table, the one-team-per-row cards with the Nerd column, Glossary; 1100 / 1240 / 1440 / 1920) | `LIVE` 2026-11-12 ("Pass 5" below); every rank chip on the solid recipe 2026-11-12 (cleanup job 2) | - |
| Leaderboards, Players, The Wire, Compare, phones and desktop (360P / 402P / 440P / 874L / 956L / 1440; every stat, position, filter, Position / Team, Pts / per game, the eight Compare sections, menus, Glossary) | `LIVE` 2026-11-11 ("Pass 2" below) | - |
| Matchups, phones and desktop (360P / 402P / 440P / 1100 / 1440 / 1920; every week, Lineup / Optimal, Position / Slate, Lean / Detailed, Colors, FINAL / LIVE / PROJ, week menu) | `LIVE` 2026-11-11 ("Game Day" below); pre-game sim figures leave on start, "· Live" card header, SIM SUB row 2026-12-11 ("Decisions (2026-12-11, pre-game sim figures)" below) | - |
| Playoffs, phones and desktop (bracket, game panels, matchup builder, schedule, lineups) | `LIVE` 2026-11-11 ("Game Day" below) | - |
| Rosters, Drafts (list below 1100px and the board from 1100px) and Paper Trail (Picks, Players, the sheet with its two-column trade rows), phones and desktop (360P / 402P / 440P / 874L / 956L / 1440; every team, year, order, sort and colour mode, Glossary) | `LIVE` 2026-11-11 ("Pass 3" below) | - |
| Stats (all 17 sections, every toggle, Glossary) and Team Hub (every team, Data and Trends, every week, Glossary), phones and desktop (360P / 402P / 440P / 874L / 956L / 1440) | `LIVE` 2026-11-11 ("Pass 4" below) | - |
| 2025 season page (`/2025/`, year switch): every tab themed by the same theme (2021-24 stay Classic) | `LIVE` 2026-12-02 ("Decisions (2026-12-02, 2025 page in retro)" below) | the page is one page of about 635k elements (DESIGN.md §8) |

**All twelve tabs are themed, phones and desktop (2026-11-12).** What is still open is listed under "Known issues / cleanup".

## Decisions (Nicklaus, 2026-11-09)

- Rank tiles: CSS-drawn (option B); Classic's bitmap art stays available with `class="rk-art"` on `<html>`.
- Type treatment per role (rule 2 below).
- Martian Mono self-hosted with `size-adjust:87.5%`.
- Static grain printed on the surfaces; no desaturation, no drift, no overlay layers.
- The chunks are copied into the copy (about 13 MB more per deploy).
- Past-season pages stay Classic's.
- Bye = yellow, playoff = periwinkle (the reverse of the loop's two line colours; it follows Classic's gold bye tier).
- `theme_build.py` runs after `retro/build.py`, `continue-on-error`.

## Decisions (2026-11-10, from Nicklaus's iPhone and desktop Safari reports)

- 2026-11-10 · Dark ink never carries the black shadow or outline (rule 2); the default shadow's colour is derived from
  the ink (`--shk`) · the blanket T1 shadow sat behind Classic's dark text on every pastel tile outside Standings
  (position tiles, pick tiles, selected white segments: 4,241 text nodes over 100 tab states at 402P), read as doubled
  letters.
- 2026-11-10 · Lineup score cells: figure 18.375px -> 14.5px (11.5px for a lineup with a five-character figure), label
  tracking .06em -> 0, ink + shadow centred (rule 11) · in Classic's 38px cell the Martian Mono figure left 1.6px to
  the frame and its shadow reached the frame line.
- 2026-11-10 · FK / FL flex chips: no shadow (chips are T0, rule 2).
- 2026-11-10 · Header wordmark: option C, the stepped title, replaces Classic's script art in the copy (Nicklaus's pick of
  three) · the script clashed with the look and its opaque black counters showed on the purple ground.

## Decisions (2026-11-11, Game Day pass)

- 2026-11-11 · Matchups and Playoffs themed, phones and desktop (section "Game Day") · the two tabs that share the lineup.
- 2026-11-11 · Position palette = six tokens `--pos-*`, tiles filled with them, black ink, no shadow · one colour set for the
  Standings position labels, lineup tiles, position pills and (later) Drafts; dark tiles with coloured ink were the alternative
  (weaker at 14px, and K / DEF as text on blue are only 3.4 / 2.9:1).
- 2026-11-11 · Lineup score cells 44px wide with an 18px figure (was 38px / 14.5px since 2026-11-10; Classic 38px / 18.375px)
  · Nicklaus wants the figures large; the 6px per side comes out of the name columns and no name gains an abbreviation or a line.
- 2026-11-11 · Home / road tiles and injury tags are solid colour with black ink, no ring · a ringed 17px tile leaves the 10.7px
  "@" under 2px top and bottom in every engine.
- 2026-11-11 · "Week rank N" is a figure, not a tile · rule 5 (tile no taller than the 8px capitals beside it) and rule 11 (2px
  above and below the digit) cannot both hold for a digit worth reading.
- 2026-11-11 · Paper Trail > Picks: tile digits centred by Martian Mono's own glyph ink (theme.css block "Paper Trail > Picks",
  theme.js item 4) · Nicklaus, iPhone: TIMES TRADED "1" sat right of centre (measured 10.4px / 5.3px in a 23px tile; "2" 8.5 / 7.2).
  Classic's `tileSnap` places the digit by `BC7`, Barlow Condensed's outlines.
- 2026-11-11 · Selected segments, team switch and menu rows are the badge everywhere those components occur (not only Game Day)
  · they are one component; rule 4.

## Decisions (2026-11-11, pass 2: Leaderboards, Players, The Wire, Compare)

- 2026-11-11 · Leaderboards, Players, The Wire and Compare themed, phones and desktop (section "Pass 2") · the four tabs built from
  token-driven tables and pills.
- 2026-11-11 · Players and The Wire stand on a `--blue-2` plate (Playoffs' recipe) · Classic has no panel there and title, pills,
  search and column heads stood on the ground.
- 2026-11-11 · Pills (`.lbc`, `.wpb`) are `--blue-3` wells with a 4px corner; selected = the badge; a position pill carries its
  `--pos-*` colour as the label and, selected, as the fill with black ink · Classic's black 999px pills used `--ink` as a fill; the
  round pill is not part of this look. K / DEF labels are 5.59 / 4.66:1 on `--blue-3` (3.43 / 2.86:1 on `--blue`).
- 2026-11-11 · Bye weeks: past = `--peri-lt`, this week = white, upcoming = yellow (Classic's token) · Classic's past bye is
  `#4b5262`, 1.34:1 on the row. The rule is not scoped to one tab (same component on Rosters: 39 -> 15 under the limit there).
- 2026-11-11 · Compare: A = `--peri`, B = `--orange` (as the Playoffs builder keys); the Players section's position heads are
  position chips, not coloured text · K / DEF as text on the panel are 4.43 / 3.69:1.
- 2026-11-11 · Compare section pills between 760 and 1099px: 11px, tracking 0, 3px between pills (Classic 12.5px, .05em, 7px)
  · eight 57.4px pills on a landscape phone: "POSITIONS" ran past the pill's edge; now 3.3px each side.
- 2026-11-11 · Compare position chips between two figures are 17px tall (Classic 15px), rows unchanged · "QB" had 1.85px under
  the tail of "Q".
- 2026-11-11 · theme.js item 5: Compare > Schedule right-hand seed chips are taken away from Classic's tile fitter · a Classic bug
  (below, "Pass 2") that CSS cannot undo.

## Decisions (2026-11-11, pass 3: Rosters, Drafts, Paper Trail)

- 2026-11-11 · Rosters, Drafts (list and desktop board) and Paper Trail (Picks, Players, sheet) themed, phones and desktop (section
  "Pass 3") · the rest of Front Office.
- 2026-11-11 · The three sections stand on a `--blue-2` plate (the Players / The Wire recipe) · Classic has no panel there: titles,
  year buttons, the Picks / Players switch and Rosters' group heads stood on the ground.
- 2026-11-11 · Head strips are `--blue-3` everywhere: Rosters' position-group heads, the round heads of Drafts and Paper Trail, the
  sheet's season strip (as The Wire's column heads) · K and DEF as label text are 4.43 / 3.69:1 on the plate and 5.59 / 4.66:1 on the
  strip; Classic's season strip is the page colour, which reads as "ground" here.
- 2026-11-11 · Year buttons and the Picks / Players switch: unselected = a raised `--blue` button, selected = the badge (rule 4)
  · they were Classic's white button with black text.
- 2026-11-11 · Rosters team picker: selected = the badge; the other teams' pictures are dimmed by opacity alone · Classic uses
  `--ink` as the selected fill and `filter:grayscale(1)` on the pictures (rule 8: no filter).
- 2026-11-11 · A traded pick's banner on the Drafts board is the white ticket with black ink (the colours of the TIMES TRADED tile
  and the FAAB tile); the VIA box of the list is a `--blue-3` chip with a yellow ring (superseded 2026-11-25: the list's via mark is a quiet
  text line, see "Decisions (2026-11-25, Drafts via line)") · one motif for "this changed hands"; Classic's
  gold literals have no token here. Yellow was the alternative (louder: 25 of 40 cells carry a banner in 2026).
- 2026-11-11 · Board cells: black ink at full strength · Classic dims four of the cell's lines to 70-82% ("QB" in the strip 3.83:1).
- 2026-11-11 · theme.js item 6: Paper Trail's tile width, column widths and NFL slot edge by Martian Mono's glyph ink · Classic's
  values are written inline by private fitters (below, "Pass 3").

## Decisions (2026-11-11, pass 4: Stats, Team Hub)

- 2026-11-11 · Stats and Team Hub themed, phones and desktop (section "Pass 4") · the last two tabs.
- 2026-11-11 · Better / worse cells are solid: `--win` / `--loss` with black ink, level = a `--blue-3` well, the team's own cell white
  · Classic's 17 to 20% tints carried 4.3:1 text, and a tint is not 3:1 against its row; the solid result tile is the look's
  motif already. A dark cell with a coloured ring and digit was the alternative (quieter, but the fill no longer says anything).
- 2026-11-11 · Heat scale in five fills: `--win`, `--win-2`, the well, `--loss-2`, `--loss` (two new tokens, each `--win` / `--loss`
  70% + `--blue-3`); best and worst rank carry a black 2px inner ring · every fill is 3.6:1 or more against the panel with black ink
  at 7.2:1 or more.
- 2026-11-11 · Bye exposure: 1 = the well with a yellow ring and digit, 2 = solid yellow, 3 or more = solid orange · Classic's three
  gold / orange tints were 1.9 to 2.2:1 as text on the ground.
- 2026-11-11 · Rank chips on these two tabs: rank 1 = solid yellow, last = solid `--loss`, black ink, no ring (Standings and the other
  tabs keep the ringed chip) · Classic's tile fitter leaves 1.75 to 2.75px above and below the digit; a 1px ring inside that is under
  rule 11's 2px (measured 1.0 to 1.3px in WebKitGTK).
- 2026-11-11 · Fitter-sized rank chips: the tile is drawn around the digit (`.ct::before`), not the digit centred in the tile · the
  fitter writes both side paddings inline with `!important` from a canvas that is glyph ink in one engine and the advance box in the
  other; CSS cannot override them and rule 10 forbids rewriting the fitter.
- 2026-11-11 · Bar tracks are black, not `--blue-3` · a track is read as a scale: black is 2.0 to 2.6:1 against the rows, `--blue-3`
  1.3 to 1.6:1.
- 2026-11-11 · Team Hub stands on a `--blue-2` plate (the Players recipe); its cards are `--blue`, the odds boxes and the Trends chart
  cards are `--blue-3` wells · on a well the palette's orange is 4.72:1 as a line and as text (2.90:1 on `--blue`), so the three
  series colours stay palette colours.
- 2026-11-11 · Team Hub hero: the seed tile is the Standings rank tile (rule 6), not Classic's numeral art.
- 2026-11-11 · Corners 4px on cards and wells, 2px on tiles (Classic 5 to 12px).

## Decisions (2026-11-12, pass 5: Standings on desktop, Glossary, ODL badge and favicon)

- 2026-11-12 · Standings on desktop themed (section "Pass 5") · the last layout that only had the token overrides.
- 2026-11-12 · Desktop Standings rank chips (table cells and stat lines): rank 1 = solid yellow, last = solid `--loss`, black ink, no
  ring; the tile is drawn round the digit, 1px wider on each side and 1.5px taller above and below than Classic's fitted chip · the
  recipe of pass 4; Classic's fitter leaves 1.75px above and below the digit and 2.25px beside "10" in a 10 to 11px chip, and a 1px
  ring inside that is under rule 11. **The phone layouts keep the ringed chip of 2026-11-09** (not in this pass's scope; see cleanup).
- 2026-11-12 · Table streak tile = the cards' solid result tile (black ink, 1px hard shadow) · Classic's 16% tint carried the loss
  ink at 3.68:1.
- 2026-11-12 · Table head = a `--blue-3` strip; row dividers `--blue-3`; the 4px rule before the simulation columns stays the frame
  colour (black) · rule 1; black is 1.9 to 2.6:1 against the rows, the ground's purple (Classic's stated intent: "the page colour")
  would be 1.2 to 1.5:1.
- 2026-11-12 · #1 odds are `--yellow` (Classic's literal gold), as the bye column; playoffs odds stay white (Classic's choice).
- 2026-11-12 · Table, 1100 to 1239px: the last column keeps 9px to the panel's frame (Classic 3px); the 6px come out of TEAM · the
  Playoffs figures with their shadow stood 2px from the frame.
- 2026-11-12 · Standings Glossary: the 8px plate of the other tabs behind the switch and the text, at every width; its Hide / Show
  switch selects to the badge · the label was 3.2:1 and the text 2.0 to 4.3:1 on the orange end of the ground; the switch was the one
  segment left with Classic's white selected state.
- 2026-11-12 · ODL badge and favicon drawn in the wordmark's letterforms (replaced the same day by TL: section "TL badge and favicon"); the favicon is one more
  checked patch of `theme_build.py` (patch 9) · Nicklaus's request.
- 2026-11-12 · The audits live in `retro/qa/` (README there) · they were outside the repo.

## Decisions (2026-11-12, cleanup job 1: Nicklaus's parked requests 33 to 37, TL favicon)

- 2026-11-12 · Empty rank dots (`.seg10 i:not(.on)`, Standings on phones and desktop) are dark sockets: `--blue-3` core, black ring (was
  a `--peri` ring) · Nicklaus: the empty dots were too prominent, the filled part must dominate. The brightest part of an empty dot was
  its ring, 3.21:1 against the lighter row and 4.15:1 against the darker one, close to a filled `--peri-lt` dot (4.80 / 6.19:1). Now no
  part of an empty dot is lighter than its row (ring 2.57 / 2.00:1, core 1.63 / 1.26:1, both darker), filled cores are 4.73 to 8.36:1
  lighter. Reading taken of rule 3: the dots repeat the rank chip's digit beside them, so an empty step is not a sole cue and needs no
  3:1. The same track logic as pass 4's black bar tracks. A solid `--blue-3` dot without the ring was the quieter alternative (1.26:1
  on the darker row: close to invisible).
- 2026-11-12 · Bench band (`.lbh` on Matchups and in the Playoffs lineups): 18px of panel above it (was 0), a `--blue-3` head strip (was
  the page colour `--pg`, purple) closed by a 2px black line above and below, label `--yellow` (was `--peri-lt`), inner rule `--blue`.
  Strip height 33.5px and every player row unchanged · Nicklaus: Bench was attached to the last starter (in Slate view: to the last
  slate) and read as one section with it. Purple inside a panel reads as the ground showing through (pass 3's reason for the `--blue-3`
  head strips); 18px is Classic's own `.lbh` margin, which Classic's later `margin` shorthand resets to 0.
- 2026-11-12 · Slate header (`.slg b`, day and time) stands in a framed tile: the slate day tile's recipe (`.stc`: `--blue-3` well, 1px
  ring in the slate's state colour, 1px hard shadow, 2px corner), 22px tall · Nicklaus: visibility. The tile hangs 2.5px above and below
  Classic's 17px line, so the header row keeps its 24px and nothing below moves; the starters count moves right by the two paddings.
- 2026-11-12 · Slate view surfaces (request 37): no change, already met since Game Day · the request came from the Playoffs lineups, which
  stood on the ground until Game Day gave `.pox` its plate; measured `--blue-2` behind every slate header and total line on both tabs.
- 2026-11-12 · vs / @ (request 33): the tiles are removed; the glyph takes its tile's colour, "vs" `--win` and "@" `--peri-lt`, 15px
  (Classic 11.5px), T1 shadow, in Classic's unchanged 20 x 17px slot (Nicklaus's pick of two mocks; option B was 19px with "@" in
  `--peri` and the T2 outline) · Nicklaus: the "@" tile had a black cap that "vs" did not. Cause: Classic's Standings row rule `.r`
  also matches the road tile's class `r` and gives it a 1px top border (Known issues, 38); the copy's solid tile made it visible.
  `--peri` as text is 3.21:1 on the lighter row, `--peri-lt` 4.80 / 6.19:1, `--win` 6.48 / 8.36:1. "@" shares `--peri-lt` with the
  row's dim labels (PROJ, BYE): it is told apart by its place, weight and size, and from "vs" by colour. **The HOME / ROAD word tags
  (`.hrt`, comparison card) and the card's home / road tags are unchanged: solid `--win` / `--peri` tiles with black ink.**
- 2026-11-12 · Favicon = TL (section "TL badge and favicon"): hand-hinted 16px drawing, stepped 32px and 180px; PNG links only · ODL
  was unreadable at 16px. Nicklaus's decision.
- 2026-11-12 · Loop badge = TL alone, the favicon's composition on the unchanged plate (Nicklaus's pick of two mocks; option 1 kept
  the DYNASTY line under a smaller TL) · one mark everywhere; DYNASTY's counters were 1.7px at 402 wide.
- 2026-11-12 · Phone Standings rank chips go to the solid desktop style (Nicklaus) · cleanup job 2, not touched here.
- 2026-11-12 · The Team Hub hero seed tile stays the blue CSS-drawn tile and is the retro rank-tile standard (Nicklaus).

## Decisions (2026-11-12, cleanup job 2: one rank-chip style on Standings, phone streak tile)

- 2026-11-12 · **Rank chips are to match everywhere (Nicklaus: "match the chips everywhere ... continuity is important").** The solid
  recipe is the single rank-chip style: rank 1 = solid `--yellow`, last = solid `--loss`, black ink, no ring; other ranks keep their
  digit colour on the 45% black tile. Done on Standings in this job, every layout; the other tabs' ringed chips follow in the next job.
- 2026-11-12 · Phone Standings (below 1100px): the fitter-sized stat-line chips use the drawn tile of desktop (`--ce:1px`, `--cv:1.5px`)
  · with `--cv:1px` Chromium read 1.76 to 1.94px above or below on 2 to 7 chips a state at all four phone widths (rule 11: 2px).
- 2026-11-12 · Phone streak tile: drawn round the glyph ink, at Classic's height (`--cv:0`; desktop keeps .5px) · the ink already has
  2.46px or more above and below, so rule 5 is kept; with .5px the tile stood 0.78px under the Median record at 402P and 440P.
- 2026-11-12 · Chips Classic's fitter does not size take the same two fills on their own box, every layout: the Nerd view's
  dropped-points chips (never fitter-sized: they stand under their figure), the week strip's chips (a tapped row), the desktop table's
  Proj finish tile, and any chip between a redraw and the fitter's next run · with the ring the dropped-points chips stood 1.18px
  (above) and 2.35px (beside) from it in Chromium; a ring flashing after H2H / Median would have shown the old style.
- 2026-11-12 · Season chart (SVG) chips: rank 1 and last solid with black digits, ranks 2-3 lose the green ring and keep the green
  digit; boxes unchanged (19 x 13 units); every chip digit of the chart is T0 (no shadow, rule 2) and ink-centred (`--ix`).
- 2026-11-12 · The three copies of the drawn-tile recipe are one rule set (theme.css PART 8) · proved neutral: computed geometry and
  paint of every drawn tile on Stats, Team Hub and desktop Standings identical before and after in both engines.
- 2026-11-12 · Kept as shipped, no code change (Nicklaus): empty rank dots keep the black ring; the HOME / ROAD word tags stay solid
  tiles; the favicon links stay PNG-only (no svg link).

## Decisions (2026-11-12, job 3: vs / at, the record's dash, solid rank chips on every tab)

- 2026-11-12 · **vs / at (Nicklaus: "the @ is too far from the logo ... use at so both words are the same length").** The away word reads
  "at"; both words are their own text (no 20px slot), one width, one left edge, and the game line is tightened: 5px from the word's ink
  to the logo's box, 4px from the logo's box to the dot's ink, 5px from the dot's ink to the kickoff's (4px of row clear of each 1px
  shadow) · the line is 6.58px shorter on every row; Classic's fitter gives the game line its size back at the 360P and 956L layouts.
- 2026-11-12 · The word's ink stands a fixed .7px from the name's box, so word and logo keep one x on every row (approved as built) ·
  a name's first letter has its own left bearing (0.2 to 1.9px), so ink on ink at 0px and logos on one x cannot both hold; the
  residual is -0.44 to +0.59px by row.
- 2026-11-12 · The right-hand team's line is not mirrored (Classic's order, right-aligned, kickoff outermost); the titles stay
  Classic's ("Home" / "Road").
- 2026-11-12 · Each word's glyph ink is centred on the logo's centre (`translate` -.9px -> .1px): "vs" stands 1px lower than it
  shipped · the shipped glyphs were centred on the 17px slot with the shadow counted, 1px above the logo's centre by glyph ink.
- 2026-11-12 · Schedule grid: the word starts on the rank chip's left edge, the logo follows 5px after its ink and the star follows
  the logo (approved; the logo leaves the column of the figure above it, 13px left at 402P).
- 2026-11-12 · 360P Playoffs lineups: the name line stands 0.62px higher inside the same row (accepted) · Classic's fitter returns the
  game line from 11.5px to 12.75px there.
- 2026-11-12 · **The record's dash is shorter; the record's width does not change (Nicklaus).** White to white 4px on each side at
  the dash's own height, the dash at most .27em long and never under 5.8px · the first mock (space added round the dash) widened the
  record by 7.6 to 9.6px and cost names their size at 360P and 402P ("Cheating is Trying" took two lines); even 1.5px did.
- 2026-11-12 · **Solid rank chips on every tab** (the decision of cleanup job 2 carried out): Leaderboards, Compare, the Matchups and
  Playoffs cards, bracket seeds and opponent chips. A seed chip takes the solid fill for seed 1 only: `.gsd.b.last` stays a plain
  `--loss` digit (Classic's markup marks the worst seed, its stylesheet does not).
- 2026-11-13 · **Remaining schedule, picture against the rank tile (Nicklaus: ship mock C).** Stats cells (`.pane-sx .sox`): the
  pictures take Paper Trail's lighter ring (white 1px ring, black 1px hard shadow); from the 402P layout up to 1099px the two-line
  cell's picture-to-chip gap is 4px (Classic 3px) on Stats and Team Hub; the 360P layout keeps 3px and the desktop one-line cell its
  5px · row colour now showing between the picture's paint and the tile: 360P 1.17px, 402P 2.11px (WebKitGTK 2.20), 440P 2.01px
  (2.15), 1440 1.40px (1.95); Team Hub 2.58px at 402P (2.67). It was 0px or less (the shadow ran under the chip). Rejected: widening
  the gap alone to 9px / 7px (B): at 360P two-digit chips ran 1.36px past the 44.6px cell and the AVG figure moved 4px at 1440.

## Decisions (2026-11-18, Compare › Players: logos, IR / Taxi bands)

- 2026-11-18 · Compare player rows show the NFL logo (Classic's change, DESIGN.md §6 Compare › Players): the logo rule of Classic wins
  in retro too (22 × 20px, one `url()` layer, radius 0); re-centred for retro's lower names: name line `top:-1.06px` (+0.42px from the
  name's cap centre; retro Matchups +0.66), GP line `top:-.75px` (0.00px). Phones show the GP-line state at every width below 760px.
- 2026-11-18 · Compare rows square (`html.retro .cmx .cr{border-radius:0}`, as `.cr.lu`): the tile was clipped by the 9px row corners.
  Band strip = §34 Bench band, `margin-top:12px` (Classic's position-head gap).
- 2026-11-18 · Removed as dead: Pass 2's Compare team text-chip rules (`.cmx .nfl` text-shadow / radius / tracking, the 25% black
  gradient, the `.nfl` parts of the `--ix` text-indent and `.ct` tracking rules) and **theme.js item 4's `['.cmx .nfl',700,0]` entry**
  (it wrote `--ix` on 4,626 hidden-text logos; only the removed text-indent rule read it), and the mock's `.cmx .cr .cn>.pq` radius
  rule (the tile was already radius 0) · every `.nfl` in the Compare chunk is a logo (32 teams, all with the logo rule); retro counts
  at 9 widths identical with and without them.

## Decisions (2026-11-18, lineup rows)

- 2026-11-18 · Matchups / Playoffs lineup rows = dark framed bands with a lip (briefs RL-2 to RL-4; Nicklaus 16:11 and 17:18 ET) · CSS at
  the end of theme.css ("Lineup rows = dark framed bands on the panel"): row `background-color:var(--blue-3)` and
  `box-shadow:0 2px 0 0 var(--black)`; `::before` `inset:0; box-shadow:inset 0 0 0 1px var(--black); background:none; z-index:2`;
  `margin-top:6px` on row -> row, `.lbh:not(.psbh)` -> row, `.mcr.slc` -> row, on `.mcr.ltot2 + .lpv`, and (>=1100px) on
  `.mup > .lus + .mcard` (Classic 0 there; phones keep Classic's 20px). Tokens `--blue-2`, `--blue-3`, `--black`; no new token.
- Measured on the built page (Chromium 360P / 402P / 440P / 1440, 20 states a width; WebKitGTK 402P layout; ship re-check 402P / 1440):
  every gap 6.000px in layout (per 1440 state set of the re-check: 75 row, 15 strip, 6 slate header, 1 "Points gained", 1 result card;
  RL-4 counts at 4px: 315 / 60 / 54 / 5 / 8 a width), row fill #202f4f and gap #2a3e6a from pixels, frame 1.00px (WebKitGTK 3 device
  px at 3x; Chromium phones 0.83-1.08, whole device pixels at 2.555x), lip 2.00px black at 1440 (phones 1.96-2.35, same rasterisation),
  1.5px of panel between the row's right edge and the panel frame at every width (Matchups and Playoffs), 0 rows within 0.5px of
  another element, row boxes and every box inside a row 0.000px vs main (y only by the gaps), dark-ink and contrast 0 (Matchups +
  Playoffs, 402P / 1440, 72 states), frame gaps (rule 11) unchanged in count (4 / 4 pre-existing `i.pp.sm` readings, none new; cell
  readings within one device px), pinned Points band and open week menu: 0 pixels of the rows painted over them, tilechk 0, Classic
  byte-identical. Height at 402P (screen 1,027 CSS px) vs before: starters +48px (569.81 -> 617.81), full current lineup with
  Bench / IR / Taxi +108px (1,353.44 -> 1,461.44; 1.318 -> 1.423 screens), Slate order +120px. The panel's inner glow lightens the
  ends of each gap (visible about 4px, measurable to 9-12px): accepted.
- Rejected (not picked by Nicklaus after the mocks): A, B, C (RL-1 mock variants); D (`--blue-2` rows on a 4px `--blue-3` gap painted
  by a zero-blur shadow); E without the frame (`rl-nf`; the strips and the Points band share the rows' `--blue-3`); S1 / S2
  (`--sh-hard` with the 2px sideways offset, gaps 4 / 6px): the rows end 1.5px from the panel frame, so the sideways shadow ran 0.5px
  into the frame on phones and on Playoffs at 1440 and read as a thicker frame, not depth.
- Elements that share the row colour (not changed): Bench / IR / Taxi strips, the Points band, slate header tiles (`--blue-3`,
  1.00:1 against a row; separated by the 6px gap, the frame and their own rules / ring); FK / FL chips 1.32:1 against the row (their
  1px ring carries them).

## Decisions (2026-11-18, plates and wells)

- 2026-11-18 · Matchups (rows, tiles, VS chip, win-bar track, Points band, week menu) and Playoffs lineup rows take the plate / well
  language (brief PL-1, approved mock RL-5 parts A + B; Nicklaus 18:34 ET: "I honestly don't have any critiques of it") · rule 13;
  tokens `--plate`, `--plate-hi`, `--lip`, `--well`, `--well-sh`, `--tile-foot`, `--well-up`, `--well-dn`, `--well-lv`. CSS: the
  "Lineup rows = plates on the panel" block at the end of theme.css (the RL ship block, values replaced in place; the mock's switch
  classes `.rl-p` / `.rl-pb` are gone). Old -> new: row fill `--blue-3` -> `--plate`; lip `0 2px 0 0 black` -> `--lip` (3px); frame
  `::before` gains `inset 0 2px 0 0 var(--plate-hi)` (1px visible under the 1px frame); every gap 6px -> 7px; `.cv .fs` = wells,
  `.cv.pjc` background none; position tiles `inset 0 -3px 0 0 var(--tile-foot)` after their 1px side line. Matchups only (`.pane-mu`;
  PART 5's rules stay for Playoffs' own tiles and Points band): tiles `--blue` -> `--plate` + `inset 0 1px 0 0 var(--plate-hi)` +
  `--lip`; selected tile 1px white ring + `--lip` (`:not(#z)` kept: Classic's `#mu-N:checked` / `#hwW-N:checked` / `#fwW-N:checked`
  ring rule would win otherwise); VS chip and win-bar track (`.g4b:not(#z)`, as PART 5) = wells; Points band `--blue-3` -> `--plate`,
  `--peri` ring kept, `--sh-hard` -> `--lip`. PART 5's selected-card declaration corrected 2px -> 1px (it never painted; nothing
  changes on screen).
- **Week menu, three tiers** by a class from `mu_build.py` (`wkf` future / `wkn` now / `wkp` past, the same test as the tag Proj /
  Now / Final; both repos, unstyled outside this theme): future `--blue` fill, `--yellow` label, `--white` tag; now = the menu's
  default row (no rule); past `--blue-3` fill, `--peri-lt` label and tag (the tag inherits the label colour, so a selected past week's
  tag turns white with its label; the mock's fixed `--peri-lt` tag sat on the badge at 3.89:1 to 2.89:1); 4px between tiers
  (`.wkf + .wkn`, `.wkn + .wkp`, `.wkf + .wkp`; never above the first row). The selected row (Classic's `#mw-N:checked` rule, an id)
  is the badge in every tier. Menu 538.31 -> 546.31px (WebKitGTK 530 -> 538px).
- Measured on the built copy (Chromium; ship = mock pixel for pixel in 18 full-page captures at 402P / 1440: current week, Optimal,
  Slate order, past week, future week, menu open with Weeks 10 / 11 / 12 selected, Playoffs; the only difference is the selected
  past week's tag, above): every gap 7.000px in layout at 360P / 402P / 440P / 1440 (per width, current week: 15 row, 3 strip;
  Optimal + 1 "Points gained"; Slate order 6 slate header + 12 row; past week 16 row; future week 18 row; Playoffs 17 row, 3 strip,
  1 "Points gained", 6 slate header; result card at 1440 on past and future weeks 7.000px; on the current week the card stands beside
  the lineup, not under it); lip `0 3px 0 0` black on every row; row boxes and every box inside a row 0.000px against main (y only by
  the gaps; 0 x / width changes over 22 Matchups and Playoffs states at 402P and 1440); Playoffs tiles, band and every element outside
  the lineup rows: computed styles identical to main (5 states); every other tab pixel-identical to main at 402 and 1440 (Standings
  1440 differs by 68 pixels between two runs of main as well). Height at 402P: starters 617.81 -> 625.81px (+8), full lineup 1,457.44
  -> 1,475.44px (+18). Contrast against the lightest pixel under the ink (text on / off difference, dilated 1px): 0 under the limits
  on any changed element (Matchups + Playoffs, 144 states at 360P / 402P / 440P / 1440); lowest: loss delta on the loss well 6.21:1
  (360P, Week 9 Detailed), win delta on the win well 7.07:1, Points band figures 6.39:1, "Points" 6.71:1, menu labels on the badge
  5.40:1; selected past week tag white on the badge 4.92:1 at its lightest stop (was `--peri-lt`, 2.89:1). Dark-ink 0. Frame gaps:
  wells' figures >= 3.13px from the side lines and the 2px shade at the phone widths, 3.50px at 1440; Chromium 360P reads one FK chip
  bottom gap 1.57px in Week 9 Final (one device pixel lower than main's 1.96px; the chip's box is unchanged; WebKitGTK at the 360P
  layout reads 0 violations in that state). tilechk 0 (both trackers and the copy). Clip / ellipsis / extra lines / sideways scroll 0.
  WebKitGTK at the 473px layout paints the gradient, highlight, lip, wells, tile foot, tiles and menu as Chromium (sampled colours
  within 3/255 on the same structures).

## Decisions (2026-11-18, game line centres)

- 2026-11-18 · The lineup game line ("vs [logo] · TNF"; Matchups and Playoffs lineups, schedule grid excluded) has one centre: word
  ink, logo box and kickoff ink (capitals / digits) within 0.34px of each other on every row (brief GL-1, mock `cab7212` approved by
  Nicklaus 22:35 ET as built, the 360P shrunk-lineup case accepted) · before, the word sat on PART 10's padding formula and the kickoff on
  the line's baseline, which the engines rounded apart: 1px jumps from row to row (word - kickoff -1.55 to -0.08px at 402P). Mechanism
  under Game Day, "vs / at" ("Down (GL-1 …)"); block "GL-1" in theme.css. No size, x position or gap changed.
- Measured on the built copy (ink from screenshots, coverage-weighted, shadow excluded; logo = the painted box; Chromium device scale 4;
  16 states a width: Weeks 11 / 10 / 12 x Actual / Optimal x Position / Slate with Bench / IR / Taxi, Playoffs bracket default, Final,
  Final Slate + Optimal, Builder; 581 lines, 441 with a kickoff). min / median / max in px, before (main `c76139a`) -> after:

  | width | word - logo | kickoff - logo | word - kickoff | row to row (word - kickoff, one lineup) | lines outside 0.34 |
  |---|---|---|---|---|---|
  | 402P | -1.60 / -0.44 / -0.18 -> -0.20 / +0.04 / +0.29 | -0.27 / -0.04 / +1.01 -> -0.16 / -0.03 / +0.14 | -1.55 / -1.25 / -0.08 -> -0.10 / -0.08 / +0.22 | 1.48 -> 0.32 | 481 -> 0 |
  | 440P | -1.59 / -0.43 / -0.19 -> -0.19 / +0.04 / +0.29 | -0.28 / -0.04 / +1.02 -> -0.17 / -0.04 / +0.14 | -1.56 / -1.25 / -0.07 -> -0.10 / +0.19 / +0.22 | 1.47 -> 0.33 | 488 -> 0 |
  | 360P | -1.59 / -0.43 / -0.19 -> -0.23 / +0.03 / +0.29 | -0.28 / +0.12 / +1.20 -> -0.19 / -0.04 / +0.19 | -1.66 / -1.26 / -0.07 -> -0.22 / +0.10 / +0.42 | 1.56 -> 0.64 | 496 -> 13 |
  | 1440 | -1.53 / -0.53 / -0.42 -> +0.08 / +0.08 / +0.23 | -0.06 / -0.04 / +0.96 -> -0.06 / -0.04 / -0.04 | -1.49 / -1.36 / -0.36 -> +0.11 / +0.26 / +0.29 | 1.13 -> 0.17 | 581 -> 0 |

  Dot - kickoff centre after: -0.03 to +0.10px (Chromium). 360P's 13 lines are the known case: Week 12, the lineups luFit sets to an
  11px game line, all "vs", word - kickoff +0.39 to +0.42px (each pair with the logo within 0.34).
  WebKitGTK (473px layout, 3x; 12 of the 16
  states, 420 lines): word - kickoff +0.19 to +0.21 ("vs") and -0.07 to -0.05 ("at") on every row, row to row 0.28, dot - kickoff
  -0.20 to -0.14; word / kickoff - logo outside 0.34 on 11 lines, none from the page: Nacua and Achane (Week 12, 6 lines) sit at a
  rare device phase (row y x 3 fraction .453) where the painted logo rounds one device pixel (0.33px) from the text, the known case of
  the mock; Sadiq, Tate (Week 10) and Boswell (Week 12 Optimal Slate) read a partly repainted logo picture (11.2 to 16.2px tall of 21),
  their word against the logo's layout box is +0.30 as on every other row.
- Checks on the built copy against main: boxes (Matchups 14 states, Playoffs 10, 360P / 402P / 440P / 1440): only the
  word, dot and kickoff boxes change, y only (word 0.29 to 0.44px by its translate; dot and kickoff boxes 13 -> 17px, 12 -> 17px at the
  11px size, tops up to 2.53px), x and width 0.000; rows, names, logos, cells and the schedule grid 0.000. Ink x 0.03px at most (the 12
  Nov gaps unchanged). Schedule grid computed styles identical to main (0 of 4,833 elements and pseudos). Frame gaps, clip / wrap /
  ellipsis / sideways scroll, text under 11px, dark-ink and tilechk: identical to main / 0 (details in the GL-2 report).

## Mechanism ("always-current clone")

- `python3 retro/theme_build.py`: workflow step "Retro tracker theme", every mode, after "Retro edition" and after "Save season
  data", directly before `configure-pages` / upload / deploy, **no `continue-on-error`** (2026-11-24, FR-1): a failure stops the
  run before the deploy, so the last good deploy stays live; the data commit has already happened. `retro/**` is in the
  workflow's push paths (since 2026-11-18).
- **Build order:** `retro/build.py` replaces the whole `site/retro/` folder on every run (and removes it when it
  fails), so the theme step must come after it. Loop build fails: `site/retro/` is gone, the theme step still writes the redirect
  `site/retro/tracker/index.html`, and the tracker is published without the loop. Theme build fails: the run stops before the
  deploy (`site/index.html` is then still Classic's build, which is not fit to publish).
- Reads: Classic's page (`site/index.html` while it carries no `class="retro"`; on a second run, the copy saved in
  `site-classic/index.html`), `site/p/*` and `site/build.json` (used in place, no copy), `retro/theme.css`, `retro/theme.js`,
  `retro/wordmark.svg`, `retro/favicon.html`, `retro/fonts/`. Writes, only after every check passed: `site-classic/index.html`
  (Classic's page; `site-classic/` is git-ignored, never published, and holds a symlink to every other entry of `site/`, so
  `python3 -m http.server` in it serves Classic with its chunks for `tools/tilechk.py`, `tools/shots.py` and `retro/qa` `h.CL`),
  `site/fonts/` (Martian Mono), `site/retro/tracker/index.html` (redirect: `location.replace("../../" + location.hash)`, a
  `<noscript>` meta refresh, `noindex`, page colour `--purple`), moves `site/DynastyStandings.html` into `site-classic/` (BBP no
  longer publishes the download file; `pipeline/build_site.py` still writes it), and last `site/index.html` (temp file + rename).
  Any missing input or marker: message on stderr, exit 1, and nothing under `site/` is changed.
- Re-runnable: a second run reads `site-classic/index.html`, never the themed root page.
- This relaxes hard rule 2 above for this one script: `theme_build.py` reads and writes `site/`. It edits nothing
  under `pipeline/`. The 2021-24 archive pages (`pipeline/history_pages.py`, inside `run.py`) lift `<style>` / `<link>` from
  Classic's `site/index.html` before this step runs, so they stay Classic and byte-identical. `site/2025/` (the year switch) is
  Classic's page (FR-3 themes it).
- **The patches** (seven since 2026-11-24: 1-4 and 7-9; the only differences from Classic's `index.html`; each is checked and the build fails if one does
  not apply): (1) `class="retro"` on `<html>`; (2) Classic's Google Fonts link replaced by the self-hosted Martian
  Mono face (`<head>`); (3) the reveal script's four `document.fonts.load()` calls ask for Martian Mono; (4) one
  `noindex` robots meta (Classic already has it); (5) and (6) dropped 2026-11-24 (FR-1: at the root Classic's own
  year-button hrefs are right, and the title stays Classic's); (8) the header wordmark: `The <img class="lgs">` (Classic's script art) is replaced by visually hidden text "The League"
  (`.wm-tx`, the h1's accessible name) + the inline `retro/wordmark.svg` (`aria-hidden`), see "Wordmark"; (7) `<style id="retro-theme">` + `<script id="retro-theme-js">` as the last things in
  `<body>`, after every `<style>` of the page including the ones `lazy.py` moves out of the chunks (the build checks
  that the theme is the last `<style>` and that no chunk carries one); (9) the favicon (2026-11-12): the three self-contained
  `<link>` tags of `retro/favicon.html` after the charset meta; any icon link of Classic's is dropped first and the build checks
  that exactly three remain. After any change to Classic's page shell
  (head, reveal script, year buttons, style order) run the script and check that all seven still apply.
- Verified at the root (2026-11-24, FR-1): chunks load from `p/`, `#hash` deep links and the hash kept on tab change, the refresh
  pill polls `./build.json`, `/retro/tracker/#x` lands on `/#x`. Nothing is requested from Google.

## Font

- Martian Mono, self-hosted: `retro/fonts/martian-mono-latin(-ext)-wdth-normal.woff2` (unmodified
  `@fontsource-variable/martian-mono` 5.3.0, SIL OFL 1.1, licence in `retro/fonts/OFL.txt`).
- `@font-face` is declared with **`font-stretch:75%`** (one width, so the family itself is the condensed face) and
  **`size-adjust:87.5%`** (Martian Mono capitals are .80em, Barlow Condensed / IBM Plex Sans .70em). Both act on the
  face, so layout AND the canvas measurements in Classic's fitters see the same glyphs (checked in Chromium and
  WebKitGTK: canvas advance = DOM advance = .525em, cap .70em). Every Classic font size keeps its cap height, and the
  fitters produce Classic's sizes without being touched.
- The theme points `--display` and `--body` at it. `letter-spacing:-.05em` on running text, `0` in tiles and chips;
  `word-spacing:-.22em`.
- Minimum text: 11 CSS px nominal, as Classic. Because of `size-adjust`, 11px Martian Mono has the cap height of
  11px Barlow Condensed (7.7px); its x-height is larger (.53em against .46em). Digits inside tiles beside figures
  follow the tile rule, as in DESIGN.md §2.16.
- Glyph ink used by the theme (rank-tile offsets in theme.css, table `G` in theme.js) is read from the font files with
  fontTools (`varLib.instancer` at wdth 75, wght 700 / 800), never from a canvas. Re-read it if the font files change.

## Decisions (2026-11-19, slat board)

- 2026-11-19 · Matchups and Playoffs lineup rows become a slat board (brief RL-7; the `rl-s` version of mock RL-6): the rows of a
  block touch (0 gap between players), one black frame and one 3px `--lip` per block, players separated by a bevel (2px new token
  `--slat-sh` `rgba(0,0,0,.30)` at the foot of the upper row + the 1px `--plate-hi` at the top of the lower row), no black line
  between players; 7px after a block unchanged · Nicklaus 06:04 ET: "go with recs" (recommendation `rl-s`); the `rl-sk` comparator
  (a 1px black seam between rows) rejected. Rules 1 and 13; CSS block renamed "Lineup rows = a slat board of plates on the panel"
  (theme.css, unconditional; no switch class). Old -> new: row -> row `margin-top` 7px -> 0; row `box-shadow` `--lip` -> none when a
  lineup row follows; `::before` first / middle / last as rule 13 (single-row block unchanged).
- Measured on the built copy against a copy built from main f4ab427 (Chromium unless named): ship = mock pixel for pixel (6 full-page
  captures at 402P: current week Position / Optimal / Slate order, Week 9, Week 12, Playoffs bracket; 0 pixels, noise floor 0).
  17 states per width (Weeks 11 / 9 / 12 x Position / Optimal / Slate / Detailed, Colors; Playoffs bracket, Final, builder), 360P /
  402P / 440P / 1440: row x, width, height and every box inside a row 0.000 against main, y only by the removed gaps; row -> row gap
  0.000 (270 a width), strip -> row 7.000 (51), slate header -> row 7.000 (20), "Points gained" 7.000 (3), result card at 1440
  7.000 (8); roles 70 first / 200 middle / 70 last / 14 single per width. Bands at a boundary (tile and well columns, pixels): 1440
  (2x) shade 4 device px = 2.000 CSS px, highlight 2 = 1.000, no black; block top 1px black + 1px highlight; block bottom 1px black +
  3px lip (8 device px); sides 1px black on every row; phones (2.555x) the same widths with blended edge pixels, no black between
  rows. Heights at 402P: starters 625.81 -> 569.81px, full lineup 1,475.44 -> 1,370.44px (-56 / -105 = 8 / 15 gaps x 7px). Row ink to
  the frame edges (shade and highlight counted as edges): lowest top 4.31px, bottom 5.48px (360P); no glyph within 3px of a row
  boundary, so no text surface changed and the shade sits under no glyph. Frame gaps of the framed elements in the rows: no new
  reading under a limit (360P / 402P / 440P / 1440 totals 5 / 5 / 3 / 3 against main's 6 / 5 / 3 / 3: the matchup bar's QB pill and
  Q / IR chips, each under the same limit on main).
  Dark-ink 0, low contrast 0 (Matchups + Playoffs, 36 states each at 360P / 402P / 440P / 1440). Clip / ellipsis / wrap / sideways scroll / text under 11px:
  identical to main per state (100 states over 4 widths). tilechk 0 (Classic BBP, the copy). Every other tab pixel-identical to main
  at 402P / 1440 (Standings Nerd 1440: 68 pixels, also between two runs of main); Playoffs schedule grid computed styles identical (750
  elements). Pinned Points band: `elementFromPoint` never a row; 0 pixels of a row `::before` over the band at 1440; at 402P a no-op
  style toggle repaints the band by the same order of pixels as hiding the `::before` (fractional page scale), same on main. The week
  menu does not reach the lineup rows at 402P; at 1440 it does and every label is topmost except under the sticky tab band (as main).
  WebKitGTK (473px layout, GDK_SCALE 3): the three roles' computed `box-shadow` match Chromium; boundary 6 device px shade + 3
  highlight, no black; block top 3 + 3, bottom 12 black; colours within 1/255 of Chromium; frame gaps: only the QB pill (as Chromium);
  dark-ink 0, low contrast 0 (Matchups 20 states, Playoffs 15). WebKitGTK at 1440 (scale 2): roles' `box-shadow` as Chromium; shade
  4 device px (2 CSS px) + highlight 2 (1), no black; block top 2 black + 2 highlight; bottom 8 black (4 CSS px); sides 1px black.

## Decisions (2026-11-19, flat rows)

- 2026-11-19 · Matchups and Playoffs lineup rows become flat rows by slot group (brief FS-1 = RL-8e version 3; Nicklaus 11:28 ET "go with
  rec") · the slat board, plates, wells, lips and bevels leave the lineups; rule 1 now describes the recipe; rule 13 is not in use. CSS:
  block "Lineup rows = flat rows by slot group" at the end of theme.css (the approved mock's rules, switch classes removed, same order;
  replaces the slat block and the Matchups-only PL-1 block). Old -> new: row fill `--plate` -> `--blue-2` / `--blue` by slot group +
  `--grain` 96px; frame / lip / bevel -> 1px `--row-divider` (`::before`, `--rt` top / `--rb` foot); 7px after a block -> Classic's
  spacing; projection cells well -> nothing; result cells tint over `--well` + side lines -> `--res-*` over plain `--blue-2` + `inset 0 0
  0 1px` ring in `--win` / `--loss` / `--yellow`, radius 0; centre line 1px `--line` -> 2px `--blue-3` at `calc(50% - 1px)`; position
  tiles, matchup tiles, selected tile, VS chip, win bar, Points band -> PART 5's rules (the PL-1 rules removed); week menu tiers -> none
  (`.wkf` / `.wkn` / `.wkp` stay in the markup, unstyled). Texture level 2 on the Matchups pane's dark flat surfaces (rule 1). Tokens:
  `--plate`, `--plate-hi`, `--lip`, `--well`, `--well-sh`, `--tile-foot`, `--slat-sh` removed (no use left anywhere, Playoffs included);
  `--well-up` / `--well-dn` / `--well-lv` renamed `--res-up` / `--res-dn` / `--res-lv`, same values; PART 5's score-cell tints were the
  same literals and now read the tokens (computed values identical). No new colour, no new token.
- Measured on the built copy (Chromium unless named; data of 2026-11-19, Week 11 current):
  - Ship = the approved mock rebuilt as a reference (theme of main with the two blocks switched off by `html.retro:not(.rl-f)` /
    `:not(.rl-ft)` + the mock's rules, classes `rl-f rl-ft rl-g2 rl-fx rl-fxt rl-fxr` on `<html>`): 0 pixels over 32 full-page
    captures (402P / 1440: current week Position / Optimal / Slate / Detailed, Week 9 Lean / Detailed / Optimal / Slate, Week 12, week
    menu open with Weeks 9 / 11 / 12 selected, Playoffs bracket default, Final, Final Slate, Matchup builder); noise floor (reference
    captured twice) 0. Removing the switch classes needed no specificity fix.
  - Boxes against main (Matchups 12 states, Playoffs 10, 402P / 1440): x and width of every element 0.000; heights change only on
    containers by the removed 7px gaps (current week -21px = 3 strips; Optimal -28; Slate order -63 / -70 with each slate 7px shorter);
    week menu 546.31 -> 538.31px (tiers' 2 x 4px gone). Heights at 402P: starters 569.81 -> 569.81px (rows touched already), full
    current lineup 1,453.44 -> 1,432.44px. Playoffs schedule grid: 0 boxes changed.
  - Result cells (simulated mixed lineup: LIVE, FINAL up, FINAL dn and PROJ in one lineup, 402P, 3 device px per CSS px): ring 3 device
    px (1.000 CSS px) left and right on every cell, 2-3 device px top / bottom (fractional row y), no side drops out; cell 61.31px in a
    63.31px row, 1.00px from each row edge, so the ring never doubles a divider.
  - Dark-ink and contrast (`darkink.py`, Matchups 21 + Playoffs 15 states, 402P / 1440): 0 FAIL, 0 low. Lowest readings: 4.65:1
    (Week 9, Colors: Team, a team-coloured position tile: the existing §8 team-colour item, not the rows) and 4.73:1 ("22% win" on
    a matchup tile, loss colour over the grained `--blue`). tilechk 0 (Classic BBP, YILM, the copy; 360P / 402P / 440P / 874L / 956L /
    402 / 440 / 360 / 1440).
- 2026-11-19 · Game line word = GL-3 candidate D (Game Day, "vs / at") · measured on the built copy: pixel-identical to the GL-3 test
  page's D rules (32 full-page captures, 402P / 1440). x-band centre ("vs": the word; "at": its "a") minus kickoff ink centre, Chromium at
  device scale 4 (plain 424 / 473 / 518 / 1440 = the 360P / 402P / 440P layouts and desktop): current week 31 lines a width, -0.12 to
  +0.08, 0 outside 0.34; Playoffs bracket default (473 / 1440) and Final (424), 119 lines, 0 outside; Week 12, 40 lines a width, 1 outside
  at 402P / 440P / 1440 and 2 at 360P, every one a line whose kickoff has lowercase ink beyond the capitals the check assumes ("Fri 3
  PM": the i's dot, +0.34 to +0.36; the 360P 11px line's short form "Thu 4:30p": h and p, -0.71 / -0.72). Word, dot and kickoff x and
  width 0.000 against main; schedule grid boxes 0.000.
- 2026-11-19 · Detailed stat label tiles `.dxl>u` ink-centred (brief FS-1 part E) · before: Martian Mono 700 10px, tracking 0, a flex
  box 34 x 16px with padding 0 0 1px, `rgba(0,0,0,.45)` over the row (`--blue` light / `--blue-2` dark rows), radius 2px, ink 7.00 to
  7.35px tall; gaps (Chromium 402P, 86 tiles of Week 9 Detailed) top 2.61-3.72, bottom 5.10-6.16, left / right 4.05-12.32 (equal within
  0.09). After: `display:block`, `text-align:center`, `line-height:1`, `text-box: trim-both cap alphabetic`, padding `calc((16px - .7em) /
  2) 0` = 4.5px; box 34 x 16px and every box around it 0.000 against main. WebKitGTK (473px layout, 3x): top 4.50-4.66, bottom
  4.18-4.34, |top - bottom| 0.28-0.33 on every label but FUM (0.48: its U overshoots .166px below, nothing above), |left - right| <= 0.10.
  Chromium reads |top - bottom| up to 0.94 because it puts text on whole CSS px: the reading follows each tile's y phase (mean +0.13).
  Contrast: label on its tile 4.93:1 (DEF / ALLOW on the light row's tile) to 15.81:1; tile against the row 1.73:1 (light) / 1.50:1
  (dark). With the theme's 1px hard shadow `--sh-1` (Nicklaus 12:54 ET, brief FS-1b; outside the tile, so the gaps above are
  unchanged): the shadow's edge is 5.00px from the value text to its right, 3.00px from the next line below, 6.00px on the mirrored side
  (no shadow there), at 360P / 402P / 440P / 1440.
- 2026-11-19 · Playoffs takes texture level 2 (brief FS-1b, Nicklaus 12:54 ET): grain on `.pane-po section.pox`, `.mcr.ltot.lsb`,
  `.msh.lbh:not(.psbh)`, `.mcr.slc` / `.slg`, `.mcr.ltot2` (Matchups' list; the schedule grid's strip excluded; never dark-ink tiles,
  chips or menus, rule 8). Measured at 402P (means, text off): strip vs panel ring 1.174 -> 1.268, strip vs dark row 1.080 -> 1.000
  (the grained strip matches the dark rows; the rows themselves unchanged). The visible panel beside the Playoffs rows is `.pox`'s 12px
  spread ring (box-shadow), which takes no background: it stays plain.
- 2026-11-19 · LIVE = the word only, boxed = final (Nicklaus 13:06 ET; FS-1b mock `lv-w`, now unconditional): `.fs.lv` takes
  `background:none; box-shadow:none`; figure white 700, word `--yellow`; PROJ stays `--peri-lt` 500. Contrast (lightest pixel under the
  glyph, 402P): LIVE figure 10.52 / word 9.91 on the dark row, 8.16 / 7.69 on the light row (were 6.81 / 6.41 over the tint).
  `--res-lv` stays: PART 5's score-cell rule (`.cr.lu .cv .fs.lv`) still reads it (overridden in the lineups).
- 2026-11-19 · Block frame + foot shadow (Nicklaus 13:06 ET; FS-1b mock `pm-a`, now unconditional; `pm-b` --peri frame and `pm-ns`
  not taken). Perimeter before (Chromium): phones, rows 1.5px inside the panel's 2px black frame with ~1.5px of glow-lit panel between;
  Points band 10.00px above the first row; at 1440 Matchups the rows are the centre column (>380px from the panel edges); Playoffs rows
  run 10.5px outside `.pox`'s box into its 12px spread ring, 1.5px from its black frame. Frame 1px (3 device px at 402P); contrast black
  on `--blue` 2.57:1, on `--blue-2` 2.00:1. Every block is followed by 18.00px before the next strip / slate header (no flush case;
  the measured FS-1b "covers the next strip" note was wrong), so the 2px shadow ends 16px clear; label ink of the next element >= 27.33px
  below the shadow (360P / 402P / 1440, Matchups current, Slate order, Playoffs). One flush case: the result card under the Week 9
  lineup at 1440 (Classic 0 gap), its ink 15.00px below the shadow. Position tiles: ink to the frame >= 4.89px (rule 11).
- Phase 2a checks on the final build (Chromium unless named; 2026-11-19): boxes vs main at 360P / 402P / 440P / 874L / 956L / 1440
  (Matchups 12 + Playoffs 10 states): x / width 0.000, element counts equal, heights only on containers (the removed 7px gaps); dark-ink /
  contrast 0 FAIL 0 low at all six widths (lowest 4.65:1, the Colors: Team tile, §8); clip / ellipsis / wrap / sideways scroll 0; text
  under 11px equal to main once the "vs" box (now `font-size:0`, its word drawn by `::after`, like "at") gets the "at" exemption (44 = 44
  at 402P + 1440); frame gaps (`gapf.py`, 360P / 402P / 440P / 1440): 4 per width, all the matchup bar's QB pill (pre-existing), none on
  FINAL cells or label tiles; separations at 402P (means, Matchups / Playoffs): light row vs panel 1.273 / 1.276, dark row vs panel 1.008 /
  1.010, frame vs light row 2.35, vs dark row 1.86, vs panel 1.84 / 1.84, strip vs light row 1.60 / 1.61, strip vs dark row 1.27 / 1.27;
  pinned Points band topmost 162 / 162 points per width (402P / 1440, Matchups and Playoffs, 6 scroll positions), week menu labels 14 / 14
  topmost and 0 menu pixels changed by the frame / shadow; with the frame and shadow switched off only the band's partly covered edge
  column changes (3-8 device px at 402P, 0-4 at 1440; a no-op toggle changes 0); Playoffs schedule grid computed styles identical to main
  (2,253 elements and pseudos, custom properties aside); tilechk 0 (Classic BBP, YILM, the copy); every other tab identical to main at
  402P / 1440 (Standings 402P: 1 px of 2/255). WebKitGTK vs Chromium: 1440 (2x) frame, divider, centre line, FINAL rings, label shadow
  identical, row means within 0.4/255, grain std within 0.02; 402P (3x) row means within 0.4, divider and centre line identical, no hairline
  at same-shade joins (max 0.67/255 WebKitGTK, 1.22 Chromium). Game line, kickoff ink from capitals and digits only (Week 12): Chromium
  0 of 40 outside 0.34 at 424 / 473 / 518 / 1440; WebKitGTK 402P 0 of 13 measured (+0.18 to +0.21).

## Decisions (2026-11-19, simple rows + lighter panel)

- 2026-11-19 · Brief NF-4 (Nicklaus 19:38 ET "yes to recs"; earlier the same day: one dark row colour, a line between every two players,
  no black title bars, no darker field). theme.css block "Lineup rows = simple rows" (rewritten in place from "flat rows by slot group";
  the eight `.lgs` shade rules, the odd-slate rule, the old `--rt` / `--rb` rules deleted; no `:not(#_)` padding). Rule 1 rewritten.
  No token added or removed.
- Measured (Chromium, `tools/device.py`, pixel means with text hidden; 360P / 402P / 440P / 1440 agree to 0.01-0.2 of a channel):
  row `--blue-2` + grain 38.94 / 57.41 / 98.02; line `--blue-3` 32 / 47 / 79 (row / line 1.174, every join identical); panel `--blue` +
  grain 48.56 / 71.71 / 121.73 (row / panel 1.254); strip 29.73 / 43.59 / 73.15 (row / strip 1.233, strip / panel 1.546); Points band
  29.54 / 43.41 / 72.95 (band / panel 1.550); frame black (frame / row 1.856, frame / panel 2.328); unselected tile 38.42 / 56.89 / 97.63
  (tile / panel 1.264); result, bracket and bye cards `--blue-2` flat (1.165-1.169 against the panel); selected tile `--blue` flat (1.106
  against the grained panel, 1.00:1 by token; 1.398 against an unselected tile; its white ring 8.16:1 against the panel).
- Text (lightest pixel under each glyph, 402P and 1440): lowest on the panel 4.80:1 ("Order" / "Lineup" 11px), on a row 4.89:1
  (Week 9 "−10.7" 11px), on a card 4.73:1 ("21% win" on the selected tile), unselected tile 6.10, result card 6.19, bracket 6.10;
  `darkink.py` Matchups + Playoffs 0 FAIL 0 low at 402P and 1440.
- Selected Playoffs bracket card (brief NF-4b, closes NF-4's open item 1): Classic fills it through
  `#bk-<game>:checked~.prd label[for="bk-<game>"]{border-color:var(--chalk);background:var(--deck-2)}` (the border loses to the frame
  rule; `--deck-2` = `--blue-2` here), so after NF-4 it equalled the unselected cards (1.000:1). It now takes the selected matchup tile's
  treatment exactly: `background-color:var(--blue)!important;box-shadow:inset 0 0 0 1px var(--white),var(--sh-hard)!important` (the
  `!important` on box-shadow because readability.css's shared `.pbm` frame list sets `box-shadow:var(--sh-hard)!important`). Measured
  (402P, 1440; every bracket game selected in turn): fill 53 / 78 / 132 vs unselected 42 / 62 / 106 = 1.29:1; ring white, 8.16:1 against
  the card and against `--blue` (9.02 against the grained panel mean); ring 3 device px on all four sides at 402P (1 at 1440, DPR 1),
  interrupted only where the 1px `--blue-3` divider `.pbd` crosses it (3 device rows each side at 402P; open item below); text lowest
  4.73:1 ("29%" / "39%" / "48%" 11px `--loss-lt`); ink to ring >= 4.00px left, >= 4.00px right, >= 5.00px top, >= 6.00px bottom (rule 11:
  3 / 2); boxes 0.000px against NF-4's build. Avatar discs (`i.av.g4a`, `i.av.pba`): 0 pixels visible at 402P on Matchups (10 avatars)
  and the bracket (12): every team logo is an opaque 96 x 96 RGB webp drawn with `cover`, so the disc colour never shows.
- Open, not decided: (1) (closed, NF-4c: the divider stops at the ring, see below). (2) (closed, NF-4b: 0 disc pixels visible). (3) `border-radius:4px` on the retro Points band and on the pinned Optimal total is inert: Classic's
  `.mcr{border-radius:0!important}` (readability.css) wins on both, both compute 0px. Left as written, not changed.
- Pinned Optimal total (`.lus-o .mcr.ltot:not(.lsb)`): the Points band's surface, `--blue-3` + grain, `inset 0 0 0 1px var(--peri)` +
  `--sh-hard`, no bottom border, 14px sides; no `:not(#_)` (the retro selector (0,5,1) already beats Classic's (0,2,0) and (0,4,0)). Cost:
  the total 1.000px shorter, everything below it in the Optimal view 1.000px higher; nothing else moves (boxes vs main).
- `.mcard` scope (brief NF-4c): NF-4's `html.retro .mcard{background:var(--blue-2)!important}` was unscoped and recoloured Compare's 45
  `.mcard.chead` head cards (53 / 78 / 132 -> 42 / 62 / 106). Now `html.retro .mcard` keeps main's `--blue` and
  `html.retro :is(.pane-mu,.pane-po) .mcard` sets `--blue-2`. Measured: Compare 45 cards 53 / 78 / 132 (= main), Matchups 5 per week and
  Playoffs 1 per game panel 42 / 62 / 106; every tab other than Matchups / Playoffs pixel-identical to main at 402P and 1440. The other
  NF-4 classes (`.g4`, `.pbm`, `.pbyt`, `.pbd`, `.pox`, `section.mux`, `.lus-o .ltot`) exist only in the Matchups / Playoffs chunks.
- Selected bracket card divider (brief NF-4c): on the selected card only, `.pbd` is painted as
  `linear-gradient(var(--blue-3),var(--blue-3)) 50% 0/calc(100% - 2px) 100% no-repeat` (same token, 2px narrower than its box, centred), so
  it stops at the white ring's inner edge; no box moves (0.000px vs NF-4b, all 5 games, 402P and 1440). `clip-path:inset(0 1px)` was tried
  first and dropped: Chromium anti-aliases the clip at the card's fractional x (divider 3 device rows -> 2 + one 30% row, ring's inner
  column 244 / 245 / 247 at 402P). Measured, Chromium and WebKitGTK, 402P and 1440: ring 0 broken device rows on all four sides; at each
  divider end 0 device px of card fill between the divider and the ring; divider rows as the unselected cards' (3 at 402P, 1 at 1440).

## Decisions (2026-11-20, lineup points cell)

- 2026-11-20 · Brief LV-2 (Nicklaus 10:48 ET, variant A): the lineup score cell's big figure shows real points only; the bottom line
  holds the pre-game projection in every state, no PROJ / LIVE / FINAL word (Classic markup from `mu_build._pjl` / `live.js`). Retro:
  the figure takes Classic's `--chalk` (= white here) and the T1 shadow by layer 1; theme.css's three per-word text-indent constants
  became one rule `calc(var(--fz,0) * 13px - 1px + var(--fxj,0px))`, `--fz` from theme.js (Martian Mono wght 600 bearings at wdth 75,
  fontTools, x .875, unitless), `--fxj` = the engine's advance offset at 600 13px; both `.fs.lv small{color:var(--yellow)}` rules
  removed (no word left; no other selector used them). theme.js `fig()` now sees real points only: a not-started cell's no-break space
  trims to '' (no `--fx`), so `.fs5` follows real points. QA fixtures (gapf*.py, darkink.py) inject live.js's new markup.
- Measured: contrast (lightest pixel) not started 10.52, live 10.52, final up 7.04, final down 8.44 (:1); ink |L-R| 360P 1.00, 402P 0.67,
  440P 0.34, 1440 2.01px (DPR 1; mock's constants 1.33 / 1.33 / 0.67 / 2.01); WebKitGTK 402P <= 0.67, 1440 1.0px; boxes 0.000px vs main
  (20 states x 6 widths, bracket panels) and through not started -> live -> final; darkink 0 FAIL 0 low; tilechk_r 0; gapf: only main's
  existing `i.pp.sm` 'QB' pill item.

## Decisions (2026-11-21, bracket on the ground)

- 2026-11-21 · Briefs PB-1 / PB-1b / PB-1c (Nicklaus 2026-11-19 22:50 ET "a lot of blue"; option A second pass approved 2026-11-21 21:36 ET
  "A second pass looks good"; option B, head strip + bye wells on the panel, dropped). Playoffs › Bracket view only (`#pv-b` checked):
  the title, subtitle and view switch stand on a **header plate** (the `.pox` recipe: `--blue` + grain, 12px plate, 2px black frame, 2px
  hard offset, glow; outer left / right / top edges = `.pox`'s, its plate ending 12px under the switch); the bracket (round headings,
  cards, connectors, key) stands **on the ground**; the selected game's panel `.bkx` takes the `.pox` recipe. Matchup and Schedule views
  keep `.pox` exactly. No token added, no colour added.
- CSS (theme.css PART 5, "--- Playoffs ---", block "Bracket view: the bracket stands on the ground"): `section.pox:has(>#pv-b:checked)`
  (`:has()`: Safari 15.4+, Chrome 105+, Firefox 121+; without it nothing matches and `.pox` shows whole, as before) = one-column grid,
  no fill / ring / glow; `.posh` / `.prsub` / `.pvw` on rows 1-3 (`.pvw` `justify-self:start`); `.pox::before` (plate) and `.pox::after`
  (glow, `margin:-12px -12px 2px`) span rows 1-3; plate `margin-bottom:14px` (the switch's own margin) so it ends at the switch. Grid items
  paint in order: no z-index, no `isolation`, no script (PB-1b's measured `--pbhh` from theme.js was dropped in PB-1c). `.prd` margin-top
  6px -> -12.4px, `.bkx` 14px -> 29.4px, `.bkx>.bkp>.mcard:first-child{margin-top:0}` (the card's 6px margin no longer collapses through
  the grid item `.bkx`; keeps it 14px from the plate's outer frame on top, as on the sides).
- Measured (402P unless named; pixel means, text hidden): blue share below the nav band, viewport 87.4% -> 39.9% (panel 13.3, card 26.6,
  purple 48.7), full page 78.3% -> 63.9%. Ground at the bracket top 46.34 / 31.56 / 102.18 (lightest 51 / 35 / 112), at its bottom
  56.51 / 37.13 / 100.32 (lightest 61 / 40 / 108); unselected card / ground 1.32 (top) / 1.23 (bottom); `--peri` connector 5.12 / 4.82,
  white connector and selected ring 13.0 / 12.2. Gaps, ink incl. its 1px shadow (WebKitGTK GDK_SCALE 3, the authority): round-heading ink
  top to the plate's outer frame 15.83 / 15.99 / 15.99, key ink bottom to the game panel's outer frame 16.17 / 16.01 / 16.01 at 360P /
  402P / 440P (Chromium 360P 15.57 / 16.53: whole-CSS-px text snapping). Ground text (lightest pixel under each glyph), lowest
  "projected path" 11.5px: 6.99 (360P), 6.98 (402P, 440P, 874L), 6.90 (956L, 1440), 7.10 (360); lowest ground glyph page-y 1249-1301px,
  lightest ground under it 65 / 43 / 109. Header plate text 5.28 ("If the season ended today ...", = main). Selected ring 3 device px
  on all four sides, every game (as main). Header region vs main: 0 px with grain off; with grain max 7/255 (grain tile resampled at the
  plate's size). Boxes: Matchup / Schedule views 0 moved, 0 px vs main (402P, 1440); Bracket view = the approved PB-1b mock to 0.000px.
  darkink Playoffs 402P + 1440 0 FAIL 0 low; tilechk_r 0; every other tab pixel-identical to main.

## Decisions (2026-11-21, empty lineup slot)

- 2026-11-21 · Briefs ES-1 / ES-1b (Nicklaus 2026-11-20 21:34 ET "ship recs"; second pass after the independent critique): an empty
  starter slot (Classic markup `mu_build.ecell`, `.cn.emp` / `.cv.emp`; DESIGN.md §6 "Empty starter slot") reads the grey tile with
  the slot's position, "Empty", no game line, and the band rows' "–" on the points cell's bottom line, at a player row's height.
  The theme takes Classic's block ("Empty" `--text-dim` = `--peri-lt`, T1 by the automatic rule; the dash is `.fpj`, white Martian
  Mono 600 13px with its `--fz` indent, the same element and treatment as the IR / Taxi band rows' dash; no tint, no ring), plus
  theme.css block "Empty lineup slot": label `margin-right:-.06em`; a 4+ letter label (`.w4`, FLEX) at Classic's 11px with
  `letter-spacing:-.07em` and `margin-right:-.02em`; the name's `padding-bottom:.25em` (Classic's .19em is IBM Plex Sans 600's). No
  token added.
- Measured (402P unless named): contrast (lightest pixel under the ink) "Empty" 6.19 on `--blue-2` + grain (lightest 42 / 62 / 106),
  label 8.28 on the grey tile, "–" 10.54-10.71; WebKitGTK GDK_SCALE 3: label "FLEX" ink L / R / T / B 7.00 / 6.83 / 26.97 / 26.65px
  (360P / 402P / 440P), 1440 6.80 / 6.96 (DEF 6.53 / 7.29, 1440 6.37 / 7.45); Chromium 7.23 / 7.35; "Empty" ink centre minus tile
  centre +0.10 (1440 +0.24); dash ink 6.76 x 2.05-2.44 as the band dash, baseline = the opposite small figure's; row 63.31 / tile
  61.31px with both sides empty. Boxes 0.000px vs main outside the empty side (exceptions in DESIGN.md §6); darkink Matchups 402P +
  1440 0 FAIL 0 low (9 "Empty" nodes); tilechk_r 0; theme_build's 9 patches apply.
- Rule 3: the PB-1c wording is in force (Nicklaus approved 2026-11-21 22:15 ET); the 1100px purple zone is retired.

## Decisions (2026-11-24, Paper Trail trade step)

- 2026-11-24 · Brief PT-1e (Nicklaus chose V2 14:02 ET, recs 14:04 / 14:19 ET; DESIGN.md §6 Paper Trail "Trade step in a sheet"):
  the sheet's trade rows lose "Traded to / From"; the logo slot holds the Stats › Trades swap badge (fill `--swap-fill` `#8da3d1`,
  black glyph, the theme's `--sh-hard`; the same values on Stats' `.txsw`, which the theme otherwise leaves to the tokens); one headed
  column per team (18px logo with the theme's white ring + black 1px hard shadow, Martian Mono name, 1px rule in black: the §2.15 border rule paints it `--frame`, as the sheet's row dividers). theme.css
  block "Paper Trail sheet, trade step": `--ptak:2px` (the ring's black shadow reaches 2px under the box) so Classic's `gapFit` keeps
  6px of ink each side of the rule; `--swap-fill`. Structure stays in paper_build.py. Measured in WebKitGTK 3x at 473 CSS px: rule
  gaps 6.00-6.06px above, 6.00 below (16 heads); darkink (Paper Trail + Stats, 440P / 1440) 0 FAIL 0 low; gapf3 0 (360P-1440);
  ovf3 / ovf4 0; gapf4 5 at 402P, all Stats › Ranks "10" chips, the same 5 on main.
- **Retro is BBP only** (Nicklaus 2026-11-24 14:05 ET: "YiLM will always be Yilm, retro is only for non YILM tracker").

## Decisions (2026-11-24, Team Hub score columns)

- 2026-11-24 · Briefs FR-2 / FR-2b (Nicklaus approved the second pass 2026-11-24 19:49 ET; DESIGN.md §9). Team Hub's game lists in the
  copy get one Score track and one third-column track (theme.css block "Score columns", last in the file; Classic's inline `--cols`
  is not read, the rows' track list is replaced; no token, colour, size, component or script added; nothing under pipeline/):

  | List | Classic / main tracks | retro |
  |---|---|---|
  | Could have won / lost | 1fr 92px 70px | 1fr 99px 77px |
  | Close games | 1fr 96px 50px | 1fr 99px 77px |
  | Season highs faced, Median splits (Games) | 1fr 92px 54px | 1fr 99px 77px |

  Score 99px: 13 characters x 7.6px = 98.8px ("199.99–199.99", Martian Mono wght 600 16px, size-adjust .875, tracking -.05em), whole
  px, right-aligned. Third column 77px: "−100.00" = 52.90px of glyph ink from the font's outlines + 24px, rounded up. One Score right
  edge and one third-column right edge on all four lists (FR-2c, Chromium, 10 teams: 360P 324 / 407, 402P 373 / 456, 440P 418 / 501,
  1440 1297 / 1380 CSS px; before: three Score edges per width). The first column gives up the space (−14px Could have, −30px the
  others); no line count changes (0 of 387 cells at 360P / 402P / 440P / 1440, re-measured FR-2c), smallest name-to-Score ink gap
  20.76px at 360P on real data (FR-2b; Range gap 20.69px re-measured FR-2c). Score-to-third-column ink gaps at 402P on real data
  (FR-2b, carried): Games lists min 28.57px (was 7), Close games 51.27px, Could have 23.09px (kept under the 24px target by decision:
  a separate 84px track would break the shared edge); Range gaps re-measured FR-2c, the same at all four widths: 29.80 / 52.59 /
  23.94px (base 6.80 / 22.78 / 10.12). Cells past their box: 0 (base 31, up to 6.81px). Checks (FR-2c): Classic byte-identical
  (47 chunks + index.html, build stamp aside); boxes at 402P: Stats 0 changed, Team Hub only `.sxr` game-row children resized,
  0 moved, page heights identical; tilechk_r 360P / 402P / 440P 0; ovf4 402P / 360P 0; theme_build's 9 patches apply.

## Decisions (2026-11-25, Draft year slates)

- 2026-11-25 · Briefs TD-6 .. TD-6c (Nicklaus 2026-11-24 22:30 ET from his iPhone: "separate the years from each other so each year is
  its own raised slate ... visually separate the rounds even more"; recommendations approved 2026-11-25 07:40 ET; DESIGN.md §6 "Team
  Hub › Draft", §9). Structure in th_build.py (block "Year slates", both looks); the theme's part is theme.css "Team Hub › Draft" +
  its "Year slates" sub-block (surface values only):
  - every year / draft is its own slate: `--blue` under its rows, 2px black frame, 4px corner, `2px 2px 0` black shadow, on the
    `--blue-2` plate, 16.00px apart (layout and pixels, 360P / 402P / 440P / 874L / 1440; WebKitGTK 402P the same). The rookie
    container has no fill / frame of its own (`html.retro .tqfv .tqfp.tqfrk{background:none;border-radius:0}`; the desktop rule that
    painted it black for the 3px year breaks is gone).
  - every year strip stands on its slate's frame like the startup strip did (no top line, padding-top 8px below 1366px: 33 -> 30px);
    the strip keeps its 3px black foot line.
  - round break 3 -> 6px black (`--tqf-thick`), also the desktop column rules; the round ramp unchanged (6px black vs R1 / R2 / R3 /
    R4 2.574 / 2.055 / 1.633 / 1.344:1 computed). Rejected: blocks framed on a dark well (their 1px frame was 1.14:1 against the well:
    invisible; +140px a team), and 8px (+58px a team over 6px for no visible gain).
  - heads (RD / PICK / PLAYER on phones, ROUND n from 1366px) once on the plate, no fill, no column rules; Martian Mono cap ink 8.00px
    above the first slate (`--tqfqm` 6.33px, `--tqfhm` 6px); `--peri-lt` 6.19:1 on `--blue-2`.
  - a round without a pick is 28px tall below 1366px (was 46px), its number / dash centred by ink with `--tqfny` .67px / `--tqfzy`
    -.5px (measured 0.00-0.17px off the row centre at 402P); saves 18px per empty round (0-126px a team at 402P).
  Height against FR-1 at 402P (6px breaks and 28px empty rounds together): +33.33px Team Ram Rod, +96.33px Bill's Block Party, +69.33px
  Reverse Apache Master (0.03-0.09 screens of 1,027px); 1440 +64px. Pick rows: 0.000px change in x, width and height.

## Decisions (2026-11-25, Drafts NFL slot)

- 2026-11-25 · Briefs DL-1 .. DL-1c (Nicklaus 2026-11-24 22:34 ET; approved 2026-11-25 07:40 ET; DESIGN.md §6 "Drafts round table").
  Structure in pipeline/draft_build.py (one-line slot, form per draft view, one RPTS tile width per draft). The theme adds only the
  Martian Mono baseline offsets after the `.dftl` rule: `html.retro .dfx.dfn1{--dfnb:0px}` (13px) and `.dfx.dfn1.dfn11{--dfnb:.6px}`
  (11px), so the slot's digits sit on the RPTS figure's baseline (measured from pixels: -0.33..+0.33px at 13px, -0.67..+1.00 at 11px;
  Classic's Barlow values 1px / 1.7px live in draft_build.py). Slot ink in Martian Mono comes from the font's outlines (wght 600, wdth
  75, x .875), so RD / PK fields keep one x per draft view in the theme too.

## Decisions (2026-11-25, Draft round bars)

- 2026-11-25 · Briefs TD-7 .. TD-7d (Nicklaus 08:31 ET round bars; 09:29 ET V2 and "much more contrasting"; 10:19 ET "you have to
  also add it to the top for round 1"; 10:20 ET "get rid of the word rookie and make the years bigger ... just a big 2026"; DESIGN.md
  §6 "Team Hub › Draft", §9). Structure in th_build.py (block "Round bars + big year", both looks); the theme's part is theme.css
  "Team Hub › Draft" (surface values only):
  - below 1366px every rookie round opens with a bar, Round 1 included (directly under the year strip: no top line of its own, the
    strip's 3px black foot is that line, 22px; elsewhere 24px = 2px black + 20px field + 2px black); empty rounds keep the 28px "–"
    row; startup: no bars. Bar `--tqfb` = `--peri` + `--grain`, label Martian Mono 11px caps in `--tqfi` = `--black`, no shadow
    (`text-shadow:none!important` on the bar and its children); `--tqfll` 16.33px puts the label's left ink on the year's (0.00px
    Chromium, -0.01px WebKitGTK); `--tqfly` .33px centres it in the field for WebKitGTK (0.17px low there, 0.50px high in Chromium).
    The number column is gone (0px track), so the pick tile drops its left 1px frame where it stands on the slate frame
    (`inset -1px 0 0 0` only, digits re-centred with padding `1px 1.59px 0 .41px`).
  - **Rules broken on purpose (rule 14 above):** `--peri` gets one more job (round bars; its other jobs stay), and the bar is lighter
    than its container (surface order). Why: any dark bar is <= 2.57:1 against the round ramp and fades down it (TD-7 / TD-7b mocks);
    the light bar is 3.04 / 3.74 / 4.62 / 5.49:1 against R1 / R2 / R3 / R4, 6.29:1 against the year strip, black ink on it 7.10:1
    (pixels, grain included, 402P). Alternative `--peri-lt` (4.49 / 5.53 / 6.83 / 8.12:1, strip 9.31:1, ink 10.51:1) captured, not
    shipped: Nicklaus's call.
  - year strip label = the year alone, Martian Mono 700 18px, `--yellow`, tabular, `letter-spacing:0!important` (as the rank tiles'
    large figures; the body's -.05em does not apply); the startup's "STARTUP" stays 12px caps after it, baseline-aligned, 8.00px of ink
    between (`--tqfwg` 7px). Strip height unchanged (30px): digit ink 13.33px, 7.00 / 6.67px clear of the strip's top edge and of its
    3px foot (Chromium 3x; WebKitGTK 7.00 / 6.00px with the T1 shadow), `--tqfyy` 1.89px; the count's ink centre on the digits'
    (`--tqfcy` -.28px, -0.17px). Digits 13.33px vs the bar label's 8.33px: the strip out-ranks the bars. From 1366px the year cell
    keeps the year over the two count lines, 8.00px of ink between all three, centred in the cell (`--tqfyd` 2.89px, `--tqfcd` 1px).
    20px was built for comparison only (fits: 6.00 / 6.33px), not shipped.
  Height against main at 402P: +380px a team (+304px Bill's Block Party), 0.30-0.37 screens of 1,027px. darkink 0 FAIL / 0 low
  (402P, 360P); gapf 3 on the Draft view (main 33; the three left are startup two-digit tiles, |L-R| > .5).

## Decisions (2026-11-25, Drafts via line)

- 2026-11-25 · Briefs VIA-1 .. VIA-1d (Nicklaus 08:28 ET: the original owner is a secondary fact; 11:46 ET "leave the board";
  approved 14:51 ET; DESIGN.md §6 "Drafts round table", §9). The list's VIA chip (`--blue-3` with a yellow ring) becomes one quiet
  line "via <owner>" under the GM name (from 760px); structure in draft_build.py (both looks), the theme's part is one rule in
  theme.css block "Drafts":
  - colour `--text-dim` = `--peri-lt`, Martian Mono 600 11px, mixed case, no fill / ring; T1 (1px hard black shadow) by rule 2, as
    the row's other light text; the body's -.05em tracking kept; `word-spacing:-2.455px` (the body's -.22em + .625px) so the real
    space between "via" and the name gives Classic's 2.75px gap.
  - `--dfvb` 0px: the name + via glyph ink (shadow pixels not counted, as the avatar's centre is its box without its shadow) sits
    -0.34 .. +0.15px from the avatar's centre (mean -0.12, Chromium 3x, 760-1099px); Nick / Brian are the -0.34 (the Martian Mono
    i-dot rises above the cap height), every other name within ±0.15px. Layout moves in whole-px steps (1px of `--dfvb` = 0.5px):
    1px gives -0.84 .. -0.35. Counting the shadow pixel, 1px would be the match (-0.35 .. +0.14).
  - contrast 7.03:1 on the GM cell (pixels); darkink 0 FAIL on the Drafts pane. theme.js item 4's `['.pane-df .dfvia',600,1]` entry
    removed (its `--ix` only fed the chip's padding); `--via-bg` / `--via-line` removed from `html.retro:root`, `--via-ink` from the
    root token block (nothing reads them). The board banner (white ticket, `--via-bar*`) is unchanged.

## Decisions (2026-11-25, Paper Trail move types)

- 2026-11-25 · Briefs PT-2 .. PT-2g (Nicklaus approved the PT-2f captures 2026-11-24 22:22 ET; DESIGN.md §6 "Move types in a sheet",
  §9). Structure in paper_build.py (both looks; `KH` = `--mv-w` defined); the theme's part is theme.css block "Paper Trail sheet,
  move types" (after `--swap-fill`) and theme.js item 4's `['.pts .ptkr',700,1]`:
  - type step S2 (`--ptf*` on `.pts`), tiles only on waiver claims (WAIVER, `--mv-w #daac0f`) and free-agent adds (FREE AGENT,
    `--mv-a #87ac96`): the look's solid chip, Martian 700 11px caps, tracking 0, black ink, 17px, 2px corner, no shadow, one width
    `--ptkw` 66px, `.667px` padding-top (ink rode 1/3px high); waiver rows one line with the bid "$N" 8px of ink left of the tile.
  - counts line dots (PT-2g, translator review 2026-11-24: the dot sat 4.3-5.2px nearer the item before it, because the body's
    -.22em word spacing shortens only the space before the box): `--ptsep` stays 1.05em (items per line unchanged); the dot moves
    inside its box by `text-indent: calc(.05em + 1.46px + (var(--kd) - var(--ke)) * .4375em)`, `--kd` / `--ke` = the next item's
    first glyph's left bearing / the previous item's last glyph's right bearing (Martian Mono wght 400 wdth 75 outlines; markup
    `data-d` / `data-e`). From the outlines the constant is 1.54px; 1.46px centres the two engines (WebKitGTK's whole-pixel advances
    sit ~.17px off Chromium). Ink gaps before / after, 402P, sheets 5012 / 4943 / 1426 / 10444: Chromium 9.44-9.73 / 9.54-9.84px
    (after - before -0.06..+0.21; was 6.91-7.45 / 11.75-12.10, +4.29..+5.18), WebKitGTK 3x 9.69-9.92 / 9.60-9.77px (-0.23..-0.04;
    was 7.19-7.58 / 11.87-12.12, +4.29..+4.91). Every line starts with no dot (first ink 0.98-1.33px right of the box), none ends with one.
  - measured (WebKitGTK 3x, 402P layout): tiles 17.000px on the device grid, tile centre - line 1 cap centre -0.65 device px, ink
    FREE AGENT 5.25 / 5.26 / 4.47 / 4.54px (L / R / T / B), WAIVER 15.23 / 15.37 / 4.64 / 4.67, one left edge; bid baseline = line 1
    baseline (0.000), bid -> tile ink 8.08-8.14px (Chromium 1440 8.01-8.09). darkink (Paper Trail, + 7 move-type sheets) 0 FAIL
    0 low (Chromium 360P / 402P / 440P / 1440, WebKitGTK 473); tilechk_r 0.


## Decisions (2026-11-26, Paper Trail Picks: player headline)

Briefs PS-1 .. PS-3c; Nicklaus chose variant A 2026-11-26 17:32 ET ("team name and player name are aligned vs offset"). Structure in
paper_build.py (identical in both repos; DESIGN.md §6 "Paper Trail"). Retro parts:
- theme.css: `html.retro .ptv-k{--ptg1:10px}` (player baseline -> team cap top; Martian Mono's tightest row keeps 3.58px of ink
  between line 1, descenders and the NFL logo's box, and line 2; Classic's value is 10px too); `html.retro .ptv-k .ptvt{word-spacing:
  -2.455px}` (the Drafts via line's spacing); `.ptv-k .pthx i` keeps `transform:none` (the heads are right-aligned by paper_build.py's
  `ptxFit` from Martian's outlines `SGMC`: glyph ink on the 16px inset, the 1px shadow beyond, as the via). Removed: the `.ptvl` / `.pthv`
  / `.ptvc` selectors and the slot's `--nx` translate (the VIA picture column and the slot's right-aligned form are gone).
- theme.js item 6: only the TIMES TRADED tile width `--ptcw` from Martian's digit ink and the tiles' left edges re-snapped; the
  `--ptca` / `--ptva` / `--ptcm` / `--ptvm` columns, `cbox()` and `--nx` removed; item 4 lists `.pane-pt .pthx i` only.
- Measured (Chromium device emulation, real fonts; WebKitGTK 3x at the 402P layout): rows 64.56px at 402P (64.62 at 360P / 440P, 65.00 at
  1440), was 68.09; heads' and via's last glyph ink on the inset 0.00px; "NFL" ink centre over the slot's ink span 0.00px (1/3px
  quantum); tile shadow -> via ink >= 4.44px (Chromium phones), >= 4.78px (WebKitGTK); player 8.16 / 10.52:1, slot / via 4.80 / 6.19:1
  on `--blue` / `--blue-2`. Full tables: the PS-3c result report.
- 2026-11-27 (briefs PS-3d .. PS-3f, rule B): the NFL slot sits on the player's line (form D) wherever every drafted row of every
  year fits at 17px (full name, suffix dropped or `LUA` form, >= 12px of ink before the slot); otherwise the layout above (form S).
  Structure only (paper_build.py `slotPick`); theme.css and theme.js unchanged: the slot keeps Martian 600 11px `--peri-lt`, its
  box still ends on the name column's edge, so the `--pthnr` "NFL" label, `--ptg1` 10px and every row height are unchanged.
  Retro is form D from 400pt portrait (402P, 440P, 874L, 956L, 1440), S at 360P and the plain 360 / 402 / 440 widths.
  Measured (Chromium device emulation, real fonts; WebKitGTK 2.52.6 at 3x, 473 CSS px): 402P / 440P rows 64.563 / 64.625px;
  slot baseline on the player's 0.000 / -0.016px (markers), -0.23 .. +0.11px from pixels (Chromium; one row -0.92px, Israel
  Abanikanda "I"), -0.19 .. +0.09px (WebKitGTK); RD x spread 0.000px from pixels; "NFL" ink centre over the slot's ink span
  -0.129px (Chromium pixels), +0.204px (WebKitGTK); logo / name -> slot >= 13.992px (402P); line 1 -> line 2 ink >= 4.288px;
  slot 4.80 / 6.19:1 on `--blue` / `--blue-2`. Form S is box-identical to the 2026-11-26 build at 360P (0.000px).

## Tokens

Palette = the loop's (`--purple --orange --blue --yellow --peri --white --black --badge-hi --badge-lo --glow --card`).
New for the tracker (each a mix of two palette colours):

| Token | Value | Job |
|---|---|---|
| `--blue-2` | `#2a3e6a` (`--blue` 80% + black) | darker row / panel |
| `--blue-3` | `#202f4f` (`--blue` 60% + black) | row divider, toggle tracks, empty dots |
| `--peri-lt` | `#b9c4fb` (`--peri` 60% + white) | dim text on blue rows (4.80:1; `--peri` is 3.21:1 there) |
| `--loss-lt` | `#ffb1b1` (loop `--loss` 70% + white) | loss text and tiles (4.73:1; `--loss` is 3.72:1) |
| `--badge` | `linear-gradient(#4d5ff5,#2040fa)` (steps 5 and 7 of `--card`) | selected controls, rank tiles (white text ≥ 4.92:1) |
| `--grain` | generated PNG, black specks alpha 0-16% | printed on the ground and the team rows |

| `--pos-qb` `--pos-rb` `--pos-wr` `--pos-te` `--pos-k` `--pos-def` | `#fbb2c9` `#3ddcc1` `#76cff6` `#fcb674` `#c491ff` `#c98a72` | position palette (Game Day): tile and pill fills with black ink; QB / RB / WR / TE also as label text on the blue rows |
| `--seg-on` | the badge gradient inset 2px on white, as one `background` value | stands in for Classic's `--chalk` inside segmented controls and menus (Game Day, "Segments") |
| `--win-2` `--loss-2` | `#61c188` (`--win` 70% + `--blue-3`), `#bc8a94` (`--loss` 70% + `--blue-3`) | second step of the heat scale (pass 4): 4.76 / 3.61:1 on the panel, black ink 9.49 / 7.20:1 |
| `--res-up` `--res-dn` `--res-lv` | `rgba(125,255,160,.16)`, `rgba(255,143,143,.14)`, `rgba(255,255,111,.16)` | result tints: `--res-up` / `--res-dn` over plain `--blue-2` in the Matchups / Playoffs lineup final cells (rule 1) and all three in PART 5's score cells (`--res-lv` only there since LIVE lost its box in the lineups, 2026-11-19) (were literals there; same computed value). Renamed 2026-11-19 (brief FS-1) from `--well-up` / `--well-dn` / `--well-lv`, same values. Tokens, not `color-mix()` of `--win` / `--loss` / `--yellow`: the loss tint is the loop's `--loss` `#ff8f8f`, while the tracker's `--loss` is `--loss-lt` `#ffb1b1`, so a mix would not paint the approved pixels |
| `--tqf-r2` `--tqf-r3` `--tqf-r4` (Team Hub › Draft only, scoped `.tqfv`) | `--blue` 82% / 63% / 45% + black | rookie round ramp R2 / R3 / R4 (R1 = `--blue`), with `--grain` (brief TD-3 B, approved TD-4 2026-11-20) |
| startup ramp (Team Hub › Draft only, 15 rules, no token) | round n = `--blue` × 100·0.45^((n−1)/14) % + black: 100.00 / 94.46 / 89.22 / 84.27 / 79.60 / 75.19 / 71.02 / 67.08 / 63.36 / 59.85 / 56.53 / 53.40 / 50.44 / 47.64 / 45.00 % (#354e84 … #18233b) | startup draft rows, one equal-ratio step per round, ends = the rookie ramp's ends (brief TD-4b) |
| `--tqf-strip` (Team Hub › Draft only) | `#0d1421` (`--blue` 25% + black) | year strip, darker than the R4 row (1.155:1 from pixels); label `--yellow`, count `--peri-lt` (brief TD-4b) |
| `--tqf-thin` `--tqf-thick` (Team Hub › Draft only) | `--black` (Classic: `--row-divider` / `--pg`) | 1px line between two picks of a round / 6px line between rounds and as desktop column rules, 3px at a strip's foot (briefs TD-4, TD-5; 6px since TD-6c, 2026-11-25) |
| `--swap-fill` (Classic token, retro value; 2026-11-24, brief PT-1e) | `#8da3d1` (`--blue` lightened in HSL to the first value >= 3.2:1 on `--blue`) | trade swap badge fill (Stats › Trades `.txsw`, Paper Trail sheet `.ptswb`): 3.22:1 on `--blue`, 4.16:1 on `--blue-2`; glyph black 8.29:1 |
| `--mv-w` (Classic token name, retro value; 2026-11-25, briefs PT-2 .. PT-2g) | `#daac0f` | Paper Trail sheet WAIVER tile fill: 3.84:1 on `--blue`, 4.96:1 on `--blue-2`; black ink 9.89:1. Outside the loop mixes (PT-2b's search) |
| `--mv-a` (same) | `#87ac96` | Paper Trail sheet FREE AGENT tile fill: 3.25:1 on `--blue`, 4.19:1 on `--blue-2`; black ink 8.37:1; ΔE00 30.3 from `--mv-w` (deuteranopia / protanopia 24.7 / 22.1) |
| ~~`--plate` `--plate-hi` `--lip` `--well` `--well-sh` `--tile-foot` `--slat-sh`~~ | removed 2026-11-19 (brief FS-1) | rule 13 recipe, not in use |

Classic's tokens are re-pointed in `html.retro:root` (38 overrides): `--pg` purple, `--frame` black, `--deck`
`--blue-2`, `--row-lt` `--blue`, `--row-divider` / `--line` `--blue-3`, `--chalk` white, `--label` yellow,
`--text-dim` / `--steel` `--peri-lt`, `--ink` black, `--win` `#7dffa0`, `--loss` `--loss-lt`, `--tier-bye` yellow,
`--tier-po` `--peri-lt`, `--faab` white / `--faab-ink` black, `--sh-hard` `2px 2px 0 0 #000`, `--r-panel` 2px, chart
tokens. Position labels on the cards are Classic's position colours lightened to 4.6:1 on `--blue`.

## Rules

1. **Rows:** lighter row `--blue` > darker row `--blue-2` > divider `--blue-3` > frame black; alternating shades AND
   a divider. Measured with the grain's mean: 1.27:1, 1.17:1, 1.58:1.
   **Matchups / Playoffs lineup rows (2026-11-19, brief NF-4: simple rows)** (`:is(.pane-mu,.pane-po) .cr.lu:not(.psr)`): one shade on
   every row, `--blue-2` + `--grain` at 96px (no alternation, no slot groups, no per-slate shade; `.lgs` stays in Classic's markup, no retro
   rule keys on it). One `::before` per row (inset 0) draws, in this order, the block's 1px `--black` side frame (`inset 1px 0 0 0`,
   `inset -1px 0 0 0`), then `--pt` / `--rt` at its top and `--pb` at its foot: `--rt` = `inset 0 1px 0 0 var(--row-divider)` (`--blue-3`)
   on every row that follows another row of its block (`.cr.lu:not(.psr)+.cr.lu:not(.psr)`), so there is a line between every two
   players; `--pt` / `--pb` = the black frame at the top of a block's first row and the foot of its last (side frame listed first, so the
   frame stays continuous at every join). `0 2px 0 0 var(--black)` under the last row of every block (starters, each Bench / IR / Taxi
   group, each slate). No lip, no bevel, no gap: Classic's spacing. Projection cells: no fill, no side lines. Final cells (`.fs.up` / `.dn`):
   `--res-up` / `--res-dn` over plain `--blue-2`, closed by a full `inset 0 0 0 1px` ring in `--win` / `--loss`, radius 0. LIVE cells (`.fs.lv`): no tint, no ring; white figure, no word (brief LV-2, 2026-11-20: the game line says Live). Bottom line of
   every score cell: the pre-game projection, white (`--chalk`), T1 by the automatic rule, Martian Mono 13px, ink-centred by `--fz`. Centre line (row `::after`): 2px `--blue-3` at
   `left: calc(50% - 1px)`. **Panel** (Matchups `section.mux`, Playoffs `.pox` and its 12px spread ring): `--blue` + grain, one step
   lighter than `--deck` by decision (NF-4): the rows stand off it 1.25:1 instead of sitting in a darker "field". Playoffs › Bracket view (2026-11-21, PB-1c): `.pox` keeps only a header plate
   (title, subtitle, view switch); the bracket stands on the ground and the selected game's panel `.bkx` takes the panel recipe;
   Matchup / Schedule views keep `.pox` whole. The cards on the panel
   (unselected matchup tiles `.mpk label.g4`, result card `.mcard`, bracket cards `label.pbm`, bye cards `.pbyt`) are `--blue-2` (1.29:1
   against `--blue` by token); the selected matchup tile keeps `--blue` + its white ring. Texture level 2: grain also on the strips
   `.msh.lbh`, slate headers, the Points band and the pinned Optimal total, never on dark-ink tiles / chips, the VS chip, the win bar,
   the selected tile or the week menu (rule 8). Measured values under "Decisions (2026-11-19, simple rows + lighter panel)". (History:
   2026-11-18 RL ship framed `--blue-3` bands; PL-1 plates and wells; 2026-11-19 RL-7 slat board; FS-1 flat rows by slot group. All
   retired.)
2. **Type treatment by role, and the dark-ink rule.** T2 (black 2px outline under the fill + 2px hard shadow): header
   title, weeks-left figure, team names, records, group buttons, rank-tile digits (18px and up). T1 (1px hard shadow,
   no outline): every other light text. T0 (nothing): dark text on a light tile, and chip digits and letters (rank
   chips, FK / FL flex chips). The outline is not used under 18px: at 11px neighbouring letters fuse.
   **Dark-ink rule (2026-11-10): the black hard shadow and the black outline are only ever applied to LIGHT ink on a
   darker surface. Dark ink (any text whose colour is darker than its own surface) gets no text-shadow and no
   text-stroke, on every tab, themed or not.** How theme.css holds it:
   - *Layer 1, automatic.* T1 is not a fixed black: its colour is computed from the ink. `--shk` =
     `oklch(from currentColor 0 0 0 / clamp(0,(l - .4)*20,1))`, black whose alpha is 0 while the element's own text
     colour has OKLCH lightness <= .40 and 1 from .45. `text-shadow` inherits as the formula, so each element resolves
     it against its own colour (checked in Chromium 153 and WebKitGTK 2.52). Classic's dark inks (`#0f1218`,
     `#0b0e14`, black, the NFL team inks: all below L .30) get no shadow wherever Classic uses them, including tabs
     that are not themed yet and components added later; light inks on the blue and purple surfaces (L >= .60) keep
     it. Engines without relative colours (before Safari 18 / Chrome 131) skip the declaration and show no T1 shadow.
   - *Layer 2, by name.* Light ink on a LIGHT surface cannot be seen by the formula: those surfaces switch the shadow
     off themselves (block "dark-ink rule, layer 2" in theme.css; none today: the dropdown menus `.ddm` were the one case
     until they became blue panels, 2026-11-11).
   - The outline (T2) is never a default: it is set on the named roles above only, all of which the theme colours
     white or yellow. Do not add a fixed `text-shadow: ... var(--black)` to a selector whose ink Classic decides.
   - Check: `darkink` audit under "Checks before shipping" = 0.
3. **Contrast, computed against the plain (lightest) surface:** ≥ 4.5:1 small text, ≥ 3:1 large text and graphics.
   Text that sits straight on the ground: >= 4.5:1 against the lightest ground pixel under it at every test width (>= 3:1 large text
   and graphics); measured, not assumed from the zone. The Playoffs bracket key sits at page-y 1249-1301px (6.90:1).
4. **Selected = the badge** (`--badge` fill, white 2px inner ring, white text); unselected = flat blue with yellow
   (level 1) or `--peri-lt` (level 2, toggles) text. Yellow = labels and the bye tier. Never a coloured bar on a
   card edge. **The selected matchup card is the 1px case** (2026-11-18, brief PL-1): its plate keeps the badge's role with a 1px
   white inner ring + `--lip` (Classic's `#id:checked` ring rule painted 1px all along; the theme's dead 2px declaration now says 1px).
   **The selected Playoffs bracket card takes the same 1px case** (2026-11-19, brief NF-4b): `--blue` fill + `inset 0 0 0 1px var(--white)`
   + `--sh-hard`, the declarations of the selected matchup tile's rule (five `#bk-<game>:checked~.prd label[for="bk-<game>"]` pairs).
   Bye cards `.pbyt` are divs, never selected.
5. **Tiles:** as Classic (never taller than the figure's cap height, digits never touch the frame, ink centred,
   stacked tiles one width and one left edge). **Rank chips carry no ring (2026-11-12): rank 1 is a solid `--yellow` tile, last a solid
   `--loss` tile, both with black ink, on every tab (Standings in cleanup job 2, the other tabs in job 3; a seed chip takes the fill for seed 1 only).** The
   streak tile is a solid result colour with black figures; empty rank dots are dark sockets (`--blue-3` core, the black ring
   every filled dot carries; 2026-11-12, was a periwinkle ring).
6. **Rank tiles:** CSS-drawn (42 x 44px on every row, one left edge, `--badge`, white 2px border, 2px hard shadow,
   Martian Mono 800 25px on a cap-trimmed line). Bye = yellow digit, playoff = white digit, chasing = flat `--blue-3`
   with a periwinkle border and `--peri-lt` digit.
7. **Ink centring of the FAAB tile and the rank tile** (theme.js, phones): judged by glyph ink from the font's
   outlines. Across: the whole ink box ("$" to the last digit; a digit alone). Down: the whole ink box too; for
   "$NN" that is also the digits' cap band, because Martian Mono's "$" overshoots it by the same .1em above and
   below. Each tile's text origin and baseline are put on the whole device pixel that leaves the most equal gaps
   against the tile's painted edges: at most 1 device pixel of difference each way by construction. Measured in
   WebKitGTK at 3x (360P / 402P / 440P layouts): FAAB 0.22px top/bottom, ≤ 0.33px left/right; rank tiles ≤ 0.27px
   and ≤ 0.29px. The shadow and the outline are not part of the ink.
8. **No overlay layers, no `filter`.** WebKit does not blend a fixed `mix-blend-mode` layer over this page (it falls
   back to plain alpha and greys everything: white measured 200-230 in WebKitGTK). Grain is a background layer of
   the ground and the rows (darkens only, static).
9. Nothing clipped, wrapped or ellipsised that Classic does not already wrap; no sideways scroll; elements do not
   move between Dumb / Nerd or H2H / Median beyond what the data changes. Never highlight Bill's Block Party.
10. **CSS first.** `retro/theme.js` holds only what CSS cannot do, each item with its reason: (1) re-fit after
    H2H / Median (a Classic bug, DESIGN.md §8; remove when Classic re-fits by itself); (2) rule 7 (CSS cannot see a
    tile's text or where it meets the device-pixel grid): the FAAB figure and the rank tiles (seed `<img alt>`, Shotgun rows `data-n`,
    2026-11-28 SG-3), and it copies the FAAB figure's snapped paddings to the Shotgun tally tile on the same line; it also exposes
    `window.__sgBear` (Martian Mono bearings) for Classic's `sgInk`. It wraps Classic's `tnFit` (runs after it and once more two
    frames later) and never rewrites a Classic fitter; (3) rule 11 for the lineup score cells (CSS cannot see which
    glyphs a figure starts and ends with, or how many it has): sets `--fx` per cell and `fs5` per lineup from the
    text alone, no layout reads, at load and for nodes added later (`MutationObserver`); (4) rule 11 for chips and
    segments (2026-11-11): per element of a selector list, `--ix` = right bearing of the last glyph minus left bearing of
    the first (table of Martian Mono's bearings for ASCII at four weights, from the font files), which theme.css uses as a
    `text-indent`; text only, no layout reads; the same item copies the "Week rank" digit into `data-tx` (CSS cannot copy a
    text node into `content`). In an engine that rounds glyph advances to whole pixels (WebKitGTK; found by one probe) it
    also reads each element's font size (style, not layout) and adds the rounding as `--iw`; (5) Compare > Schedule (2026-11-11): an
    empty comment node in front of each right-hand seed chip and the fitter's inline styles removed, so Classic's tile fitter
    leaves the chip alone (Classic bug, see "Pass 2"; no text or layout reads; remove when Classic's `ref()` skips these chips); (6) Paper Trail > Picks
    (2026-11-11): after every run of Classic's fitter (a change of `.ptv-k`'s style attribute) the tile width `--ptcw`, the column
    widths `--ptca` / `--ptva` and the NFL slot's edge `--nx` are set again from the bearing table (CSS cannot replace a custom
    property written inline on the same element; one layout read for the tiles' left edges; see "Pass 3"). Pass 4 added no item: item 4's
    list gained the chips of Stats and Team Hub, and for rank chips it also writes the character count as `--nc` (text only); where it finds that the engine rounds glyph
    advances it sets `--rnd:1` on `<html>` once (theme.css PART 8 uses it inside `round()`). Pass 5 added no item: item 4's list gained
    four entries (Standings' fitter-sized rank chips and the cards' streak tile with `--nc`, the table's streak and Proj finish tiles), and
    item 1 gained a late check on desktop: 350ms, 900ms and 2s after an H2H / Median press, a streak tile or a table rank chip that is
    still unsized gets Classic's own `window.rrFit()` / `window.tileFit()` (selector matches, no layout read; see "Pass 5"). Cleanup job 1
    (2026-11-12) added no item: item 4's list gained one entry (`.slg b`, the slate header tile). Cleanup job 2 (2026-11-12) added no
    item: item 4's list gained one entry (the season chart's SVG chip digits, `--ix` for a `translate`; text only); (7) the record's dash on the
    Standings cards (job 3, 2026-11-12): wraps each "-" of `.board .r .rr b` in `span.rdash` and writes `--dl` / `--dr` on it (the room the
    digit before and the digit after leave at the dash's height, em; a table of ten digits from the font files). Reason: the record is one
    text node and CSS cannot address one character of it. Text only, no layout read; a `MutationObserver` wraps the record again whenever
    Classic writes it (H2H / Median, sort, live scores). Job 3's vs / at needed no script (`::after`).
11. **Text never touches a frame (2026-11-10).** Inside any framed cell or tile, the visible ink INCLUDING its shadow
    or outline keeps at least 3 CSS px from the inner edge of the frame on the left and right, the left and right
    gaps equal within 0.5px (ink-centred), and at least 2px top and bottom, at every width. Measured from
    screenshots (text switched off and on, the difference is the ink), not from layout boxes.
    Met on Matchups and Playoffs by every framed element (2026-11-11; how, per component, under "Game Day"). The general
    recipe: (a) chips are T0 (no shadow, tracking 0) so nothing but glyph ink is inside the frame; (b) across, `--ix`
    (rule 10, item 4) as a `text-indent`: a centred line moves by half of it, a shrink-to-fit box grows by it on one side,
    both equalise the two gaps; text that keeps the running tracking and the 1px shadow subtracts `.05em` and `1px`;
    (c) down, a cap-trimmed line (`text-box: trim-both cap alphabetic`) and a padding worked out from the glyphs' own
    heights; where the tile cannot give 2px (the "@" in a ringed 17px tile) the ring goes, not the type size.
    Multi-line cells (score cells, slate tiles, position tiles) are centred line by line.
12. **No synthetic italic (2026-11-11).** Martian Mono has no italic face; where Classic sets Barlow Condensed italic
    (seed chips of the Playoffs card) the theme sets `font-style:normal`.
13. **Plates and wells: NOT IN USE since 2026-11-19 (brief FS-1); kept as history.** Matchups and Playoffs (rows, matchup tiles, VS
    chip, win-bar track, Points band, week menu tiers) went back to flat: rows by rule 1, the rest by PART 5's rules. Nothing in the
    theme uses the recipe below any more: its tokens `--plate`, `--plate-hi`, `--lip`, `--well`, `--well-sh`, `--tile-foot` and
    `--slat-sh` were removed; the result tints survive as `--res-up` / `--res-dn` / `--res-lv`. (The "--blue-2 plate" panels of other
    tabs are flat panels drawn with spread shadows, not this recipe.) Text as it stood:
    **Plates and wells (2026-11-18, brief PL-1; retro theme only, Classic and YILM stay flat).** A deliberate exception to Classic's
    flat rule, inside the retro copy only. Raised elements = `--plate` (vertical `--blue-2` to `--blue-3` gradient) + a 1px
    `--plate-hi` highlight directly under the top frame + `--lip` (3px black, no sideways offset). Sunken elements = `--well` + a 2px
    `--well-sh` top shade (result cells add `--well-up` / `--well-dn` / `--well-lv` over the well and keep their 1px result side
    lines). Position tiles carry a 3px `--tile-foot`. Contrast is always computed against the lightest pixel under the text (the
    gradient's top, the highlight, the well over the plate), never the mean. In use: Matchups lineup rows, matchup tiles, VS chip,
    win-bar track and Points band; Playoffs lineup rows (bracket panels and builder). Not yet: Playoffs' own tiles and Points band,
    every other tab. No glow, no blur, no gradient anywhere else.
    **Rows (2026-11-19, brief RL-7, slat board): the block, not each row, carries the frame and the `--lip`.** Bevel recipe between
    two rows of a block: the upper row's `::before` ends in `inset 0 -2px 0 0 var(--slat-sh)` and the lower row's starts with
    `inset 0 1px 0 0 var(--plate-hi)`; roles by `:has()` adjacency (first = no lineup row before it, last = none after it):
    first `inset 1px 0 0 0 black, inset -1px 0 0 0 black, inset 0 1px 0 0 black, inset 0 -2px 0 0 --slat-sh, inset 0 2px 0 0
    --plate-hi`; middle `sides, inset 0 -2px 0 0 --slat-sh, inset 0 1px 0 0 --plate-hi`; last `sides, inset 0 -1px 0 0 black, inset
    0 1px 0 0 --plate-hi` + `--lip`; single = the full ring + 2px highlight + `--lip` (unchanged). The shade never sits under a glyph
    (rule 11 counts the shade and the highlight as the row's frame edges). This is the retro row recipe: other tabs that take plates
    inherit it.

14. **Design rules are defaults, not walls (2026-11-25, Nicklaus; DESIGN.md §2 rule 18).** When following a rule would give a worse
    result on screen, break it on purpose: say which rule, why, and what the rule-following version would have looked like, and show
    both if it is close. Never break: contrast minimums, the 11px text floor, "nothing clipped or wrapped", never highlighting Bill's
    Block Party, and the push / ship rules.

## Wordmark (header title, 2026-11-10)

Option C, "stepped 90s title" (Nicklaus's pick of three): `retro/wordmark.svg`, put into the copy by patch 8. Classic keeps
its script art; past-season pages are Classic's.

- **Letterforms:** the theme's own drawn alphabet (T H E L A G U only), not Martian Mono and not a font: squared forms with
  rounded corners, flat-topped A, short-spur G, built from rectangles and arcs so every counter stays open under the
  outline and the steps (Martian Mono's A has a pinhole counter and the face is not condensed). No bitmap, no opaque black
  fill areas. Pair gaps, cap = 100: L-E 8, E-A 10, flat-sided pairs 12, T-H 6.
- **Lockup:** OFFICIAL stays the label above (`.eyebrow`, unchanged). THE (yellow, half the cap height) and LEAGUE (white)
  share one baseline. Units inside the svg: 1 = 1 CSS px at the 360P layout (viewBox 272.1 x 81.2).
- **Layers, bottom to top:** LEAGUE step 2 `--peri` at (5, 5); LEAGUE step 1 `--orange` at (2.5, 2.5); THE step `--orange`
  at (2, 2); black outline (fill + 2.5 stroke: 1.25 outside the letter, the same weight on the step copies); fills
  `--white` (LEAGUE) and `--yellow` (THE). Each layer is a copy of one path (`<use>`), so no text-stroke or paint-order
  is involved and both engines draw the same thing. Tokens: `--white --yellow --orange --peri --black`, nothing new.
  Contrast on `--purple`: white 13.0:1, yellow 12.25:1, orange 4.62:1, periwinkle 5.12:1.
- **Box rule:** the svg keeps Classic's class `.lgs`, so Classic's own rules size it: 1.4em / 1.65em (from 430px) / 1.85em
  (from 1100px) of the 58px h1 = 81.2 / 95.7 / 107.3px (1.38em of 50px = 69px at 380px and under); the width follows the
  viewBox. The header's rows therefore stay exactly where Classic's art put them. If Classic changes those heights or
  breakpoints, re-check the wordmark (and `--wmy` below). LEAGUE cap height 58 / 68.4 / 76.6px, lockup width
  272.1 / 320.7 / 359.6px. The svg is never wider than 278px at the 81.2px row, which keeps it inside the title column
  down to a plain 430px viewport.
- **Position:** outermost ink (the outline) on the content left edge; the white fill starts 1.25px in. Down: `--wmy` (a
  translate inside the svg, in svg units: 5.55 / 4.58 from 430px / 3.97 from 1100px) puts the ink's centre halfway
  between OFFICIAL's baseline and the cap top of the chart's values, 5.4px under the row's centre. Ink including the
  steps stays inside the row: 2.0px spare at the bottom at 360P, 3.3 to 3.5px at 402P / 440P, 4.9px on desktop. If a
  change leaves under 1px, move `--wmy`, do not shrink the lockup.
- **Accessible name:** the h1 holds the text "The League" in `.wm-tx` (visually hidden); the svg is `aria-hidden`.
- **Smallest counter opening** (ground visible between outline / steps, from screenshots): 3.9px at 360P (the small H of
  THE; its step is 2px, not 2.5px, for that reason), 4.7px at 402P / 440P, 5.0px on desktop.
- **Small sizes:** fine at half size; at about a third (row 32px) the small THE goes muddy (its counters fall to about
  1.3px). For compact uses (favicon, loop header, share image) use a stacked or THE-less variant, not this lockup scaled.
- **`retro/wordmark_gen.py` is a development tool** (not run by the build or the workflow; the build reads the committed
  svg): `python3 retro/wordmark_gen.py C > retro/wordmark.svg`. It holds the letter construction and all three options.
- **Options A and B are kept**, as patches against e4f7966, outside the repo (`/home/claude/retro-build/shots-theme/wordmark/`
  `wordmark-A.patch`, `wordmark-B.patch`, with comparison sheets), and as `wordmark_gen.py A` / `B` for the svg alone
  (their CSS blocks are in the patches only). A = broadcast title (one line, yellow, black outline and hard shadow).
  B = badge (plate in `--badge-hi` to `--badge-lo`, white 2px border, periwinkle hairline, hard shadow): suits a compact
  mark such as a favicon or the loop page's corner badge.

## Game Day: Matchups and Playoffs (2026-11-11)

theme.css PART 5, theme.js item 4. Phones and desktop. Everything is scoped to `html.retro`; Classic and the chunks are
untouched.

**Surfaces.** Matchups keeps Classic's panel `.mux` (`--deck` = `--blue-2`, black frame, hard shadow) and gains the
board's inner glow. Playoffs has no panel in Classic (it sits on the page): here `.pox` is a `--blue-2` plate drawn with
spread shadows (12px of plate, 2px black frame, 2px hard shadow, the glow), so no box moves and no text sits on the
ground. Since 2026-11-21 (PB-1c) the Bracket view is the exception: header plate (title, subtitle,
switch) + the bracket on the ground + the game panel `.bkx` as a plate; Matchup / Schedule views keep `.pox` whole. The Glossary switch and its text (`.glw`, `.key`), which stand on the orange end of the ground, get the same
kind of plate (8px) on these two tabs. Cards on a panel are `--blue` (lighter, raised): matchup cards `.g4`, the
comparison card `.mcard`, bracket games `.pbm` / `.pbyt`. Wells are `--blue-3`: toggle tracks, the team switch, the
dropdown button, the points band `.ltot.lsb` (periwinkle 1px ring), slate day tiles `.stc`, the "vs" badge.
The bench strip is a `--blue-3` head strip since 2026-11-12 (below, "Bench band" and "Slate header"); Classic's other `--pg` strips stay purple.
**Lineup rows (2026-11-18).** Matchups and Playoffs lineup rows are framed plates (`--plate`, 1px black frame with the `--plate-hi`
highlight under it, 3px `--lip`, 7px gap of panel; rule 1 exception and rule 13, "Decisions (2026-11-18, lineup rows)" and "Decisions
(2026-11-18, plates and wells)"); the slot-group line is gone, the slot groups are carried by the position tile colours.

**Literal Classic colours overridden** (everything else arrives through the tokens):

| Classic | Where | Here |
|---|---|---|
| `var(--ink)` used as a FILL (black after the token override) | `.g4`, `.mcard`, `.msw`, `.dd summary`, `.g4vs`, `.ltot.lsb`, `.stc` | `--blue` / `--blue-3` as above |
| `#1c212b`, border `#3a4254`, blurred shadow | dropdown menu `.ddm` | `--blue-2`, periwinkle 1px ring, 4px hard shadow; rows yellow, their small labels white; selected row = the badge |
| `color-mix(--pc 82%, #0b0e14)`, ink `#0f1218`, edge `rgba(0,0,0,.25)` | position tiles `.pq` | `--pos-*` plain, black ink, 1px black edge line |
| `#8f98ab` / `#6b7385` / `#7d8597` | projected figures `.cv:not(.act)` | `--peri-lt` (5.20:1 on the projection cell) |
| `rgba(63,214,155,.16)` + `.38` lines, `#7fdcb6` | FINAL cell, beat projection | `rgba(125,255,160,.16)`, `--win` lines and delta (5.61:1), white figure and label |
| `rgba(255,93,115,.15)` + `.38` lines, `#ff8a9a` | FINAL cell, fell short | `rgba(255,143,143,.14)`, `--loss` lines and delta (4.94:1) |
| `rgba(232,193,90,.14)` + `.45` lines, `#efd38a` | LIVE cell | `rgba(255,255,111,.16)`, `--yellow` lines and label |
| `rgba(63,214,155,.14)` / `#7fdcb6` / ring | home tiles `.gha.ht.h`, `.hrt-h`, `.hab-h` | solid `--win`, black ink (16.7:1), no ring |
| `rgba(150,160,255,.13)` / `#b9c1ff` / ring | road tiles `.gha.ht.r`, `.hrt-r`, `.hab-r` | solid `--peri`, black ink (8.3:1), no ring |
| `rgba(244,196,81,.24)` / `#f4c451`; `rgba(255,93,115,.22)` / `#ff8a98` | injury tags Q; D / O / IR | solid `--yellow` / `--loss`, black ink |
| `rgba(255,93,115,.22)` / `#ff8a98`; `rgba(238,240,244,.10)` / `#c3cad8` | FL / FK chips | dark chip (45% black), `--loss` / `--peri-lt` ink and 1px ring |
| `#e8c15a`, `rgba(232,193,90,.14)`, `rgba(63,214,155,.12)`, `rgba(255,93,115,.12)`, `#ff8a9a` | card seed chips `.gsd` | the Standings rank chip: 45% black, `--yellow` (1px ring) / `--win` / `--loss` / `--peri-lt` digit |
| `rgba(63,214,155,.12)`, `rgba(255,93,115,.12)` | card streak tiles `.stk` | solid `--win` / `--loss`, black figures (the Standings streak tile) |
| `#ff8a9a` | losing win %, bar | `--loss`; bar track `--blue-3` with a black frame |
| `--win-bg` / `--loss-bg` tints | result tiles `.mres`, WON / LOST `.hres` | solid `--win` / `--loss`, black ink |
| `#cf9a2c` | HI tag `.mt.hi` | `--yellow`, black ink |
| `rgba(127,166,255,.45 / .6)`, `#3a4254` | "N on bye" pill, upcoming-week marker | `--peri` ring, `--peri-lt` text; `--blue-3` ring for later weeks |
| `#5fd3a5` `#e8c15a` `#9aa3b5` `#7fa6ff`, their tints, `#a9c3ff` `#efd38a` | slate view: heading colour `--sc`, state chips `.ss`, day tiles | `--win` (final), `--yellow` (live), `--white` (upcoming), `--peri-lt` (bye); chips 45% black |
| `#5fd3a5` / `#f08a98` | slate deltas `.dlt` | `--win` / `--loss` |
| `#f7739c` `#3ddcc1` `#5ec6f4` `#c491ff` `#c98a72` + tints | Detailed stats category chips `.dxl>u` | `--pos-*` ink on a 45% black chip |
| `#6fc9a4` `#d4af6a` `#e0838f` | schedule: points allowed `.pag` | `--win` / `--yellow` / `--loss` |
| `rgba(238,240,244,.11)`, `rgba(63,214,155,.16)`, `rgba(255,93,115,.18)`, `#7fdcb6` `#ff9aa8` + rings | schedule rank chips `.psk2`, key chips | 45% black, `--peri-lt` / `--win` / `--loss` digit, no ring |
| `opacity:.28` on the other week's column | schedule `.psg.psy` | full strength (it was 1.9:1): the darker cell and `--peri-lt` figures tell it apart |
| `--line-strong` / `--chalk` overridden by Classic's body-wide frame colour | bracket connectors `.pbc` | `--peri`; the projected path `--white` (as its legend swatch) |
| (none: `--ca` / `--cb` are undefined on Playoffs in Classic) | builder keys A / B `.ddk` | `--peri` / `--orange` tiles, black ink |
| `rgba(127,166,255,.5)` | BN tag of the Optimal view | `--peri` ring, `--peri-lt` |

**Segments (rule 4).** Classic paints every selected segment, team-switch side and menu row with
`background:var(--chalk);color:var(--ink)` through one rule per radio id. Inside `.pseg`, `.msw` and `.ddm` the theme
re-points the two tokens (`--chalk: var(--seg-on); --ink: var(--white)`), so the selected state is the badge with its
white 2px ring on every tab that uses these components, with no list of ids. Selected matchup card: white 2px inner
ring (the six `input[id$="-N"]:checked ~ .mpk label[for$="-N"]` pairs); selected bracket game: the same 1px white inner ring on
`--blue` (2026-11-19, NF-4b; Classic's own cue was only its `--deck-2` fill, and its 1px `--chalk` border loses to the frame rule).

**Position tiles.** Fill `--pos-*`, black ink (opacity 1), no shadow, tracking 0, each line ink-centred, the stack centred in
the 33px beside the 1px edge line.

| Position | Fill | Black ink on it | As label text on `--blue` |
|---|---|---|---|
| QB | `#fbb2c9` | 12.31:1 | 4.78:1 |
| RB | `#3ddcc1` | 12.21:1 | 4.74:1 |
| WR | `#76cff6` | 12.03:1 | 4.67:1 |
| TE | `#fcb674` | 12.08:1 | 4.69:1 |
| K | `#c491ff` | 8.84:1 | 3.43:1 (not used as text on blue; on a 45% black chip 6.0:1 or more) |
| DEF | `#c98a72` | 7.36:1 | 2.86:1 (same) |

**Colors: Team.** Classic's team colours and inks. Classic's own fill (82% team colour + `#0b0e14`) leaves DEN 3.43:1,
LAC 3.93:1, JAX 4.34:1, KC 4.41:1. Here: light-ink teams 75% team colour + black (worst LAC 4.65:1, NE 5.08:1); the
four dark-ink teams (CIN, DEN, NO, PIT) the plain colour (worst DEN 4.75:1). The shadow follows the ink (rule 2,
layer 1). Tiles of dark teams are close to the row (NYJ 1.03:1 against `--blue-2`); the black edge line and the ink
carry them, as in Classic. Also applied to Rosters' team mode.

**NFL logos.** Checked against `--blue-2`: Classic's art already carries light keylines (it was drawn for a dark page).
For 30 of 32 logos at least 86% of the outline pixels stand off the row by 1.5:1 or more; LAR's outline is navy but 73%
of its area (the horn) stands off, PIT's ring 64% with 93% of the area. No keyline, disc or filter added.

**Score cells (rule 11).** 44px columns (Classic 38px), figure 18px (Classic 18.375px), a lineup with a five-character
figure 14px (`.fs5`), delta 11px (Classic 10px), label 11px.

| | A: 38px cell (2026-11-10) | B: 44px cell (shipped) |
|---|---|---|
| figure / five-character lineup / delta | 14.5px / 11.5px / 10px | 18px / 14px / 11px |
| "88.8": ink + shadow, each side | 28.7px, 3.6px | 35.4px, 3.3px |
| names at 440P, 402P, 1100 to 1920 | as Classic | as Classic (no size, text or line changes) |
| names at 360P (Classic 13.75 to 15.75px) | 15.5 to 15.75px | 13.75 to 15.75px: most lineups 15.25px, one of nine checked 13.75px |
| new abbreviations / second lines | 0 | 0 |

Names and logos keep their outer edges; only the two cells and the name columns' inner edges move (6px each).
Other tabs' `.cr.lu` rows keep Classic's 38px cell with the 14.5 / 11.5px figures.

**Chips and tiles (rule 11).** vs / at: no tile since 2026-11-12 (below, "vs / at"); until then solid 17px tiles. Injury tags: one baseline for Q / O / D / IR placed for the tail of
"Q". FK / FL: 11px, 3.65px / 4.4px paddings. "N on bye": centred on the ink of "b" and "y", pill height as Classic.
HOME / ROAD in the card: Classic's 0.58px side difference taken out through `--ic`. Schedule chips and tiles (sized in
`cqw`) and the schedule's three week columns are rounded to whole pixels. "Week rank N": Classic's chip keeps its box (the fitter's inline `!important`
styles cannot be overridden) but loses fill and ring; its digit is made transparent and the rank is drawn by `::after`
from `data-tx` at the label's 11.5px, on the label's cap band (Classic's fitter leaves the chip 4.43px above it, in
Classic too: the label is a flex item, where a baseline marker is not on the baseline).

**vs / at (2026-11-12, job 3; was "vs / @ glyphs").** theme.css PART 10. `.cnm .gp .gha.ht.h` / `.r` on Matchups and Playoffs (week
lineups, bracket-game lineups, the builder, the schedule grid: the only places the component occurs). No fill, no ring, `border:0`,
`cursor:inherit`; "vs" `--win`, "at" `--peri-lt`, T1; 15px outside the schedule grid (`--gf`; the schedule keeps Classic's `cqw` size).
The away word: Classic's text node "@" is `font-size:0` and `::after{content:"at"}` draws the word at `--gf` (no script; title and
aria-label are Classic's, "Home" / "Road"). No slot: the box is the word's own text, 15.74px for both (two advances). Lineups: margins
`0 4.302px 0 .205px` (vs) and `0 4.354px 0 .153px` (at) put the ink .7px from the name's box and the logo on one x (5.00px after "at",
5.09px after "vs", whose ink is .09px narrower); the dot's margins `calc(4px - .1934em)` and `calc(5px - .175em)`. Down (GL-1, 2026-11-18): the
lineup game line has one centre: the word's ink centre, the logo box's centre and the kickoff's ink centre (capitals and digits) are
one point, tolerance 0.34px (schedule grid excluded). Word, dot and kickoff are 17px inline-blocks and the logo 21px, all
`vertical-align:middle` with Classic's `top:-1.4px x --rh`, so their tops differ by whole CSS px and the engines snap them together;
inside each box the text has an integer 17px line box, and a translate applied after snapping places the ink (kickoff and dot by a
formula on luFit's `--lgf`, 11 to 13px). **The word (2026-11-19, brief GL-3, candidate D; replaces GL-1's "vs" up 1/3px / "at" down
.38px, which were centred in Chromium and WebKitGTK but read off on the iPhone, where the placement depended on line metrics):** placed
from Martian Mono's glyph geometry (wght 700, wdth 75, size-adjust .875, `--gf` 15px), never the engine's ascent / descent. The 17px box
keeps its width through an invisible `::before` sizer ("vs" / "at", two advances; box `font-size:0`, `line-height:0`, `translate:none`,
`position:relative`); the visible word is an absolute `::after` (`left:0; bottom:4px`, `line-height:1`, `text-box: trim-end text
alphabetic`), so its baseline is 13px below the box top (b = round(8.5 + 15c)), then `translate` puts the x-band centre 8.5px below the
box top: "vs" (x-height band, c = .2690em) -.465px, "at" centred on its "a" (c = .271175em) -.432px. D is GL-3's candidate B mechanism
(the one measured in Safari before GL-3d: 0 of 9 lines outside 0.34px) with the "a"-centred value. Nicklaus's iPhone capture (translator's measurement, 13px line, CSS px, min / median / max; 1 device
px = 0.39): "vs" -0.20 / +0.20 / +0.31, "at" a-centre -0.39 / -0.14 / +0.01 (D and E identical within one device pixel at 13px; D kept).
Open item: the 11px line's "at" reads about 0.3 to 0.7px high on the iPhone. LIVE lines before GL-3: "vs" +0.98 to +1.39. Checked on the built copy: identical, pixel for pixel, to the GL-3 test page's D rules (32 full-page
captures, 402P / 1440); figures under "Decisions (2026-11-19, flat rows)". The test page `retro/gl3.html` is deleted. Known case: the lineups luFit shrinks to an 11px game line at
360P (Week 12 on 2026-11-18 data) read word - kickoff up to 0.42px (rounding phase at 3.4 device px per CSS px). Block "GL-1" in
theme.css (inside `@supports (text-box…)`; replaces PART 10's `--gk` padding and translate for these lines). Schedule: `justify-self:start`, margin = minus the first glyph's bearing, the
logo's negative margin `round(.9704 x size + 5px) - chip column - column gap (--pg)`.
Measured (pixels, glyph fill; min / mean / max). Chromium 402P: word ink minus name ink -0.35 / -0.16 / 0.08 (vs), -0.32 / -0.01 / 0.37
(at) (before 1.40 / 5.18 mean); word ink to logo box 5.15 / 5.12 mean (7.35 / 11.04); with the shadow 4.43 / 4.09; logo box to dot
4.10 / 4.14 / 4.18 (6.19); dot to kickoff 4.96 / 5.34 / 5.64 (6.10), with the dot's shadow 4.00 / 4.36 / 4.69; 360P, 440P and 1440 within
0.1px of these. WebKitGTK, 402P / 440P layouts: -0.31 / -0.12 / 0.20 and -0.44 / -0.09 / 0.50; 5.24 and 5.25; logo box to dot 4.17, dot
to kickoff 5.59; ink centre against the logo's centre -0.03px (vs) and +0.04px (at) on every row (+0.38 / +0.47 with the shadow); at
1440 (2x) -0.33 / -0.25px. The 23.09px logo box is kept: 22 of the 32 logos fill it edge to edge (MIN and NO stand 3.02px in).
The line is 6.58px shorter (word box to kickoff 60.27 -> 53.50px). `luFit` over 22 states x six widths: 0 new abbreviations, 0 new
overflow, 0 row heights changed; game line 12.75 -> 13px (360P Matchups), 11.5 -> 12.75px (360P Playoffs), 11.75 -> 13px (956L); one short
time ("1p") shows "1 PM" again at 360P. Contrast on the built page: lineups "vs" 8.36:1, "at" 6.19:1; schedule cells 7.09 to 10.06 and
5.25 to 7.45:1. Limits: the word's ink against the name's ink -0.44 to +0.59px by row (the name's first letter has 0.2 to 1.9px of
bearing; the word keeps one x); the right-hand line is not mirrored (kickoff outermost; its ink against the name's -0.45 to +0.45px
Chromium, +0.01 to +0.24px WebKitGTK); 360P Playoffs lineups: the name line 0.62px higher in the same row. WebKitGTK rounds the advance
(16px word): its gap reads 0.1px more than Safari's will. Not changed: the word tags HOME / ROAD (`.hrt`) and the card's home / road tags.

**The record's dash (2026-11-12, job 3).** theme.css PART 10 + theme.js item 7. `.board .r .rr b` (the Standings cards, phones and
desktop: the only T2 record; the desktop table's W-L cell and Team Hub's records are plain text and are not changed). The wrapped
glyph is switched off and keeps its advance (.475em with the tracking), so the record's box is unchanged (0.03px or less at 360P /
402P / 440P / 874L / 1440, H2H and Median, Dumb and Nerd: no name changes size or line count). `::before` draws the dash at the
glyph's height (.1265em, .243em above the baseline): `--white`, a 1px `--black` outline and the 2px hard shadow (`box-shadow`, T2's
look). `--dg:4px` = white to white on each side, read at the dash's height (the band .21em to .40em: "1" and "7" stand well inside
their box there); length `min(.27em, what is left)`: 9.0 to 9.9px at 35.1px, 5.8 to 9.9px at 29.7px ("10-8" 5.84px, "17-1" 7.9px);
a capped dash is centred between the two inks (gaps up to 7.4px). Measured (`dashm.py`): Chromium 402P gaps 4.05 to 4.71px beside an
uncapped dash, left and right within 0.4px (whole-pixel text: "2-7" 9.00 / 7.23px, and up to 0.78px at 874L); WebKitGTK 402P layout
3.50 to 4.01px (it rounds the advance to 18px; Safari does not) and capped 6.33 to 7.62px, sides within 0.33px. Before: 1.33 / 0.33px
("9-0"). Limit: after the dash a "3" is measured to its bowl tips, which lie just above and below the dash's rows (4px); along the
dash's own rows the 3's ink is 9.6px away ("6-3").

**Bench band (2026-11-12).** theme.css PART 10. `.pane-mu .lbh`, `.pane-po .lbh:not(.psbh)`: `margin-top:18px`, `--blue-3` fill,
`inset 0 2px 0` and `inset 0 -2px 0` black, label `--yellow` (12.52:1), small text `--peri-lt` (7.81:1), inner rule `--blue`. Height
33.5px as Classic. Everything under the band is 18px lower than in Classic's page; nothing else moves.

**Slate header (2026-11-12).** theme.css PART 10, theme.js item 4 (`.slg b` in the list). The day and time are a tile: `--blue-3`,
`inset 0 0 0 1px` ring (`--peri` upcoming, `--win` final, `--yellow` live, `--blue-2` for the bye slate, as `.stc`), `--sh-1`, 2px
corner, 6px side padding, `height:22px` with `margin-block:-2.5px` (the row keeps 24px), a cap-trimmed line with 4.55px above the
capitals: capitals (11.9px) plus the 1px text shadow are centred between the ring lines. Text keeps its state colour, the running
tracking and the 1px shadow; across it uses the segments' `text-indent` formula. Text on the well: white 13.28:1, `--win` 10.55:1,
`--yellow` 12.52:1, `--peri-lt` 7.81:1. Engines without `text-box` get the fill, ring and side padding on Classic's 17px line.

**Comparison card names.** 17px at the 360P layout and in the desktop side column (Classic 21px Barlow Condensed):
"Nuts in the Face" wrapped to two lines there and holds one in Classic. 21px elsewhere.

**Desktop.** Three columns as Classic inside the one panel (cards, lineup, comparison + results); cards and comparison
card share one top edge, the lineup's heading sits on its own line below it as in Classic; the ground shows no orange
behind short columns because the panel spans them; nothing on these tabs stands on the ground.

**Not changed on purpose.** Row heights, the centre line, the bench strip, Classic's fitters, the
sticky points band (its compact state uses 10 / 10.5px labels, Classic's), sizes under 11px that are Classic's own
(units in stat lines 9 to 10px, Detailed stats labels 9 to 10px, card "Final" 10.5px).

## Pass 2: Leaderboards, Players, The Wire, Compare (2026-11-11)

theme.css PART 6, theme.js item 5 and five more entries in item 4's list. Phones and desktop. Scoped to the four panes
(`.lbx`, `.plx`, `.wrx`, `.cmx` and `.pane-*`); the one rule that is not scoped is the bye-week colour (`.by.past`, `.by.now`).

**Surfaces.** Leaderboards `.lbx` and Compare `.cmx` keep Classic's panel (`--blue-2`, black frame, hard shadow) and gain the inner
glow. Players `.plx` and The Wire `.wrx` have no panel in Classic: each is a `--blue-2` plate drawn with spread shadows (12px of
plate, 2px black frame, 2px hard shadow, the glow), so no box moves. The Glossary switch and text get the 8px plate on all four.
The Wire's table `.wrt` is a `--blue` panel on the plate: head strip `--blue-3`, rows `--blue` / `--blue-2` alternating over the
1px `--blue-3` divider (rule 1), counted over the rows the position filter leaves visible (`:nth-child(even of :not([hidden]))`).
Players rows and Compare's player rows are the lineup row of Game Day before 2026-11-18 (`--blue-2`, black 1px frame; Game Day's rows are now dark bands, rule 1), unchanged; since 2026-11-18
Compare's player rows are square (`.cmx .cr` radius 0, as `.cr.lu`) and its IR / Taxi band strip is the Matchups Bench band (§34,
`--blue-3`, 12px above as Classic's position-head gap).

**Pills and controls.** `.lbc label` (Leaderboards stats, Compare sections, Players positions) and `.wpb` (The Wire filter):
`--blue-3`, 4px corner, `--peri-lt` label (7.81:1). Selected = the badge through `--chalk: var(--seg-on); --ink: var(--white)` on
`.lbc` (the Game Day segment mechanism; no list of radio ids). Position pills: label in `--pos-*` on `--blue-3` (QB 7.79, RB 7.72,
WR 7.61, TE 7.64, K 5.59, DEF 4.66:1); selected = the `--pos-*` fill with black ink (7.36 to 12.31:1). The Wire's ALL (yellow
label) and FLX (white) select to the badge. Search field `.wq`: `--blue-3`, 4px corner. Classic's hard shadow on the Players pill
strip (`.lbc.roc.plc`, an L-shaped black line here) is off. Segments (`.pseg`), dropdowns and menus arrive from Game Day.

**Literal Classic colours overridden** (everything else arrives through the tokens):

| Classic | Where | Here |
|---|---|---|
| `var(--ink)` used as a FILL | pills `.lbc label` | `--blue-3` |
| `#f7739c` `#3ddcc1` `#5ec6f4` `#fca95c` `#c491ff` `#c98a72` (rule per pill; inline `--pc` on The Wire) and their 82% mixes | Players pills, The Wire pills and position tiles `.wpt` | `--pos-*`; tile ink black (Classic `#0b0e14`), 1px black edge line as the lineup tiles |
| `#4b5262`; `--sky` | bye week past; this week | `--peri-lt` (6.19:1 on the row); white |
| Classic team colours with light inks (LAC 2.94:1, JAX 3.46:1) | Players, Colors: Team tiles | the Game Day recipe: 75% team colour + black, the four dark-ink teams plain |
| `--accent` (orange, 3.74:1) | The Wire sort arrow | `--yellow` |
| `--ca:#7fa6ff` / `--cb:#f59a52`, and the same two swapped by one rule with 45 id pairs | Compare keys A / B, chart lines and dots, legend | `--peri` / `--orange`; the swapped panels through `@container style(--ca:#f59a52)` (engines without style queries keep Classic's two literals on those panels) |
| `#626b7c` / `#9aa3b5`, `#262c38`, `#0f1218` | Compare weekly chart: axis text, grid lines, dot outline | `--peri-lt`, `--blue-3`, black |
| `#7d8597` | Compare player rows, the lower figure `.cv` | `--peri-lt`; the higher one white |
| `#c9a15a` | next meeting "Week N" | `--yellow` |
| `#ff5d73` | IR mark `.cir` | `--loss` |
| `rgba(127,166,255,.1)` + `--sky` ring and digit; `rgba(63,214,155,.15)` | acquired pick chip `.pk.via`; FAAB chip | `--blue-3`, `--peri` ring, `--peri-lt` digit; `rgba(125,255,160,.16)` |
| `color-mix(--pc 55%, transparent)` line, `--pc` text | Compare Players, position head `.cgh` | `--pc` line; the head is a `--pos-*` chip with black ink |
| NFL team colours (text chips: KC 3.27:1) | Compare team chips `.nfl` | 25% black over the team colour for light-ink teams, the four dark-ink teams plain; **removed 2026-11-18**: Compare shows NFL logos (Classic's logo rule), no text chip left |

**Chips (rule 11).** Compare's pick chips and position heads (team chips until 2026-11-18) and The Wire's position tiles are T0 with tracking 0
(their inner `.ct` too: the body-wide tracking rule reaches it) and are ink-centred by `--ix` (theme.js item 4). "QB" chips in
Compare sit 1px higher and the chips between two figures are 17px tall (Classic 15px; row heights measured unchanged). Compare's
section pills are centred on ink + shadow: `--ix` + Classic's .05em tracking after the last letter - the 1px shadow.

**Classic bug found: Compare > Schedule > Week by week, right-hand seed chip** (in Classic too, every width). `ref()` in
new_tail.js finds no text before that chip and takes the cell before it, "Wk 10", as its figure (the label holds a digit); the
tile fitter then sizes the chip to that label's cap height (14 x 10px with an 8.75px digit) and moves it about 10px up, onto the
row's divider. The left-hand chip has no cell before it and keeps 20 x 17px. Here: theme.js item 5 (rule 10). To report to the
Classic builder.

**Paper Trail sheet, trade step (2026-11-24):** see "Decisions (2026-11-24, Paper Trail trade step)": swap badge in the logo slot, headed team columns, `--ptak` 2px, `--swap-fill`.

**Not changed on purpose.** Row heights and grids, Classic's fitters, the horizontal scroll strip of the Leaderboards pills on
phones (Classic's: "EFF" and later pills are reached by scrolling), sizes under 11px that are
Classic's own (Compare chart axis: 10 svg units, 14.5px on a 440P screen), the Leaderboards rows (dividers only, no alternating
shade: the rows do not run edge to edge).

## Pass 3: Rosters, Drafts, Paper Trail (2026-11-11)

theme.css PART 7, theme.js item 6 and ten more entries in item 4's list. Phones and desktop. Scoped to the three sections (`.rox`,
`.dfs`, `.ptx`), their panes and the Paper Trail sheet (`.pts`).

**Surfaces.** Each section is a `--blue-2` plate drawn with spread shadows (12px of plate, 2px black frame, 2px hard shadow, the
glow), so no box moves; `.rox` has a 2px frame of its own in Classic, which becomes part of the plate. On the plate: raised cards
are `--blue` (Rosters' team picker cells and Team assessment, Drafts' Original order and the desktop board panel), round panels
keep Classic's alternating rows (`--blue` / `--blue-2` over the 1px `--blue-3` divider) under a `--blue-3` head strip, wells are
`--blue-3` (the two inner boxes of Team assessment, an empty board cell, points tiles, the search field). Rosters' player rows are
the lineup row of Game Day before 2026-11-18 (`--blue-2`, black 1px frame; Game Day's rows are now dark bands, rule 1), as on Players. The sheet is Classic's full-screen `--deck` panel
(`--blue-2`); its season strip is `--blue-3`. The Glossary switch and text get the 8px plate on the three panes.

**Controls.** Year buttons (`.dfyb`, `.ptyb`) and the Picks / Players switch (`.ptsw`): `--blue`, 4px corner, yellow label
(7.69:1); selected = the badge through `--chalk: var(--seg-on); --ink: var(--white)` (the segment mechanism, no list of radio ids).
Team picker `.rofb`: `--blue` cells on `--blue-3` grid lines, selected cell = `--badge` with the white 2px inner ring (twelve
`#ro-N` pairs listed, as Classic lists them), other pictures at 50% opacity, no filter.

**Position colours.** Drafts and Paper Trail write Classic's literals inline (`--pc:#f7739c` ...); attribute selectors re-point the
three that differ from the palette (QB, WR, TE). Pick tiles (`.dfn`, `.ptn`), the sheet's position pill (`.pz`) and the board cells
(`.dfc`) are the `--pos-*` fill with black ink; tiles carry the lineup tile's 1px black edge line and their lines are centred in
the space left of it.

**Literal Classic colours overridden** (everything else arrives through the tokens):

| Classic | Where | Here |
|---|---|---|
| `var(--ink)` used as a FILL | team picker selected cell, Team assessment boxes `.ral` / `.rak span` | the badge; `--blue-3` wells |
| `filter:grayscale(1); opacity:.55` | team picker, other teams' pictures | `opacity:.5`, no filter |
| `#6fc9a4` `#d4af6a` `#e0838f` | average age in the group heads `.ga b` | `--win` / `--yellow` / `--loss` |
| `#9aa3b5`, `#ff5d73` | Taxi squad and Injured reserve heads (`--pc`) | `--peri-lt`, `--loss` (IR was 4.47:1 on the strip) |
| `#3fd69b` `#d4af6a`, `--sky` | outlook tag `.rat` | `--win` / `--yellow` / `--peri-lt` (`--sky` was 4.15:1) |
| `rgba(63,214,155,.16)` + ring, `rgba(255,93,115,.15)` + ring | week result tile `.ralh b` | solid `--win` / `--loss`, black ink (the result tiles of Game Day) |
| `#3fd69b` / `#ff7d8e` | Strengths / Concerns heads and bullets | `--win` / `--loss` ("Concerns" was 4.30:1) |
| `#3a4254` ring | Taxi tag `.txc` | 45% black chip, `--peri-lt`, no ring (a T0 chip as FK / FL) |
| `#0b0e14`, `#0f1218` | pick tile, pill and board cell ink | black |
| `rgba(0,0,0,.12)` ring, `opacity` .70 to .82 on four lines | board cells | 1px black frame, full strength |
| `rgba(238,240,244,.035)` | empty board cell `.dfc0` | `--blue-3` |
| `--via-bar` `#e6cf96` and its three literals | traded-pick banner `.dfct` | white, black line and ink |
| ~~`--via-bg` / `--via-line` gold tints~~ | ~~VIA box of the list `.dfvia` (from 760px)~~ | ~~`--blue-3`, `--yellow` ring~~ (box and tokens removed 2026-11-25, VIA-1) |
| `rgba(0,0,0,.4)` + a blurred `rgba(0,0,0,.25)` shadow | Paper Trail pictures | white 1px ring, black 1px hard shadow (ring ink still 38px wide) |
| `--pg` as a strip fill | sheet season strip `.ptsy` | `--blue-3` |

**Paper Trail > Picks by glyph ink** (the item left by pass 1). Classic's `ptxFit` / `tileSnap` take the TIMES TRADED tile's width
from `BC7` (Barlow Condensed's digit outlines), the TIMES TRADED and VIA column widths, the centring of the two heads and of the
coach names, and the NFL slot's right edge from a canvas; the canvas reports glyph ink in Chromium and the advance box in
WebKitGTK, and knows nothing of the theme's word spacing. Here:
- *Heads and coach names* (CSS): Classic's inline transform is off; each line is centred by its first and last glyph (`--ix`,
  item 4) less the tracking after the last letter and the 1px shadow, the same in every engine.
- *Tile width, column widths* (theme.js item 6): `--ptcw` = widest count's Martian digit ink + 16px on Classic's unit grid
  (2026: "3" = 7.37px, tile 23.5px on a 440P screen, 8.1 to 8.2px each side; Classic's 22.3px left 7.5 to 7.6px); `--ptca` =
  max(tile, TIMES / TRADED ink: 34.19px, Classic's canvas gave 34.41px); `--ptva` = max(38px, widest coach ink, VIA ink). The tiles'
  left edges go back on the unit grid for the new width. Vertical placement and the digits' centring (`--ix`, pass 1) are untouched.
- *NFL slot* (`--nx`, a `translate` beside Classic's transform): + the word spacing the canvas did not see (the body's -.22em
  = 3.08px per space: Classic left "PK 3" 2.4px short of the name column's edge), + the last glyph's right bearing where the
  canvas gave the advance box, - the advance rounding of an engine that lays text out on whole pixels.
- Measured from screenshots (`ptm3.py`; WebKitGTK at 3x, the 440P layout, the default year and 2026; re-measured 2026-11-12): TIMES TRADED
  tiles (24px wide, counts 1 / 2 / 3) left and right gaps within 0.07px of each other, top and bottom within 0.28px, 8.24px or more
  beside the digit; projected and drafted pick tiles within 0.11px left / right; TIMES / TRADED heads within 0.49px of the tile column's
  centre, the VIA head 0.11px and the coach names within 0.16px of the picture's centre; the NFL slot's ink ends 0.81 to 1.14px inside
  the name column's edge.

**Chips and tiles (rule 11).** Pick tiles: tracking 0, each line centred by `--ix`. Points tile `.dftl`, outlook tag `.rat`:
`--ix` - .05em - 1px (light ink with the shadow); the outlook tag keeps its 23px height on a cap-trimmed line (7.125px above and
below). Taxi tag and position pill: T0, tracking 0, `--ix`. ~~VIA box of the Drafts list (from 760px): a T0 chip, 17px tall (Classic 16px, rows
unchanged at 50px), `--ix` from the "V" of VIA to the name's last letter shared between its two side paddings (with the shadow
it had 0.8px under the capitals)~~ (superseded 2026-11-25: one text line, "Decisions (2026-11-25, Drafts via line)").

**Fit.** Original order between 760 and 1099px: "Anderson" (45.6px) may run 1.4px into the 8px gap on each side (Classic's name
box clips at 42.8px). Board between 1100 and 1239px: last names at tracking -.085em, so the fitter keeps "England Patriots" on
one line (11.5px; Classic 12.5px on one line, the theme's default tracking wrapped it). Glossary: a bold term does not break.

**Paper Trail › Picks rows (2026-11-26):** player headline, one right column, no VIA picture column: see "Decisions (2026-11-26, Paper Trail Picks: player headline)".

**Paper Trail sheet, trade step (2026-11-24):** see "Decisions (2026-11-24, Paper Trail trade step)": swap badge in the logo slot, headed team columns, `--ptak` 2px, `--swap-fill`.

**Not changed on purpose.** Row heights and grids, Classic's fitters (`nameFit`, `holdFit`, `slotFit`, `trFit`, the board's name
fitter), the trade rows' text forms (a pick shows its full form where that fits: "2026 R2 (Reverse Apache Master)" on a 440P
screen), the plate standing flush under the navigation band and against the Glossary plate (as Players), the 3px black divider
before the GM column, sizes under 11px that are Classic's own (the Taxi tag, 10.5px).

## Pass 4: Stats, Team Hub (2026-11-11)

theme.css PART 8 and fourteen more entries in theme.js item 4's list (no new item). Phones and desktop. Scoped to the two panes
(`.pane-sx`; `.pane-th` / `.thx2`). Nothing here reaches the ten tabs shipped before.

**Surfaces.** Stats keeps Classic's panels (`.sxc`, `.posx`: `--blue-2`, black frame, hard shadow) and gains the inner glow. Team
Hub has no panel in Classic (title, picker and every block stood on the ground): `.thx2` is a `--blue-2` plate drawn with spread
shadows (12px of plate, 2px black frame, 2px hard shadow, the glow), so no box moves. On the panel / plate: raised cards are `--blue`
(Team Hub's hero, figure cards, home / road card, dropped-points cards, the Trends week card; Stats' lineup-call cards), wells are
`--blue-3` (the hero's three odds boxes, the Trends chart cards and the frame round the week card, Stats' "Tap a cell" readout and
Record by lineup lean cards, level matrix cells). Table rows keep Classic's alternating shades (`--blue` / `--blue-2` over the 1px
`--blue-3` divider); the Trades head strip is `--blue-3` through the token. The Glossary switch and text get the 8px plate.

**Controls.** Section strip `.lbc.sxnav`: the pill of pass 2 (`--blue-3` well, 4px corner, `--peri-lt` label, selected = the badge
through `--chalk: var(--seg-on); --ink: var(--white)`). Player sim / Team average (`.odsw`): a segment track. Team Hub's picker
`.tqpk.rofb`: Rosters' recipe (`--blue` cells on `--blue-3` grid lines, selected = `--badge` with the white 2px inner ring, twelve
`#thx-N` pairs listed as Classic lists them, other pictures at 50% opacity, no filter). Trends week strip `.tqwk`: raised `--blue`
buttons with a yellow label, selected = the badge; its sticky band is `--blue-2` (Classic: the page colour).

**Matrices, heat, bars** (the requirement: better / worse must stay distinguishable, 3:1 or more against the row).

| Component | Classic | Here | Against the panel `--blue-2` |
|---|---|---|---|
| Schedule swap, Every-week cells `.mx` | better 20% green tint + `#7fdcb6`, worse 17% red tint + `#f29aa6` (4.3:1), level `--ink` | `--win` / `--loss`, black ink; level `--blue-3`, white ink; own cell white | 8.36 / 6.10:1; ink 16.7 / 12.2:1 |
| selected cell `.mx.on` | 2px inner ring `--chalk` | white 2px outline outside the cell | 10.5:1 |
| Ranks, weekly score rank `.hm` | 30 / 16% green, 12 / 24% red tints; gold / red 1.5px ring on 1 and 10 | r1-2 `--win`, r3 `--win-2`, r4-7 the well, r8 `--loss-2`, r9-10 `--loss`; black 2px inner ring on 1 and 10 | 8.36, 4.76, -, 3.61, 6.10:1 |
| Bye exposure `.bx` | 12 / 26% gold tints, 30% orange tint | b1 the well + yellow ring and digit, b2 yellow, b3 orange, black ink | ring 9.91, 9.91, 3.74:1 |
| bar tracks (`.dvb .hbr .hx-bar .tqbar .tqmini`, the rest of `.obar .sbar`) | `--ink`, `--line`, 5% white | black | 2.00:1 (2.57:1 on `--blue`) |
| bar fills | `#3fd69b` `#ff6b7f` `#e8c15a` `#7fa6ff` `#6fc9a4` `#d4af6a` `#e0838f` `#4a5263`, 70 to 78% opacity on two | `--win`, `--loss`, `--yellow`, `--peri` (odds: #1 seed / bye / playoffs = yellow / `--win` / `--peri`; age: `--win` / yellow / `--loss` / `--peri`; home / road `--win` / `--peri`; form `--yellow` to `--orange`), full strength, black 1px inner line | each 3.21:1 or more on `--blue`, 4.15:1 or more on `--blue-2`; all on a black track |
| Consistency band `.cbd` | 8% white + 22% white ring | `--blue-3`, `--peri` ring | ring 4.15:1 |

**Literal Classic colours overridden** (everything else arrives through the tokens):

| Classic | Where | Here |
|---|---|---|
| `var(--ink)` used as a FILL | section pills, level cells, `.ewb`, `.hx-card`, hero odds boxes, picker's selected cell, week strip | `--blue-3` wells; the badge |
| `var(--pg)` as a fill | Trends sticky band `.tqsk` | `--blue-2` |
| `filter:grayscale(1); opacity:.55` | picker, other teams' pictures | `opacity:.5`, no filter |
| `#e8c15a` `#f4c451`; `#5fd3a5` `#7fdcb6` `#6fc9a4`; `#f08a98` `#ff8a9a` `#e0838f` `#e58f9c`; `#93b4ff` `#a9c3ff` `#b9c1ff` | figures and heads (`.c1 .c2 .c3`, `.up .dn`, `.tqr`, `.hx-d`, age shares, winners' scores) | `--yellow`; `--win`; `--loss`; `--peri-lt` |
| 14 to 20% tints with tinted text (some with a 35 to 50% ring) | W / L tiles `.wl`, home / road tags `.hx-t`, "cost the win" `.dtag`, "WON" `.txw`, streak `.stk`, close / blowout margins `.gmv` | solid `--win` / `--loss` / `--peri` / yellow, black ink, no ring (the result and home / road tiles of Game Day) |
| `#e8c15a` `#c9d2e3` `#7a8396` `#7fa6ff` | pick round chips `.pkc` | yellow, white, `--peri-lt`, `--peri`; black ink |
| `#0f1218` | position pills and heads `.pz`, `.pp` | black |
| 8% white; gold / green / red tints | opponent rank chips in the bye lists `.bop em`, `.bnt em` | the rank chip (45% black, `--peri-lt` / `--win` / `--loss`; gold with the yellow ring) |
| `#7fa6ff` `#ff8a3d` `#f4c451` `#ff8a9a` `#6fc9a4` `#e8c15a`, Classic's own position hues, `#8ec5ff`, `#efd38a` | Trends lines, dots, bands, readouts, legends, bye marker, week cursor | `--peri` (text `--peri-lt`), `--orange`, `--yellow`, `--loss`, `--win`, `--yellow`, `--pos-*`, `--peri`, `--yellow` |
| `rgba(244,196,81,.16)` + ring, `--win-bg` / `--loss-bg`, orange / blue tints | Trends header tiles `.tqt` | the rank chip; rank 1 solid yellow, last solid `--loss`, result W / L solid `--win` / `--loss`; zone chips yellow (bye) / `--peri-lt` (playoffs) |
| Classic's numeral art | hero seed tile `.tqsd.rnh` | the CSS rank tile (rule 6): 42 x 44px, `--badge`; seeds 1-2 yellow digit, 3-6 white, 7 and lower the flat chasing tile |

**Rank chips the fitter sizes** (`.ch` in Remaining schedule and Consistency, Team Hub's dropped-points chips, `.tqt`). Classic's
tile fitter writes size, both side paddings and a `translateY` inline with `!important`. Here the chip's own fill is off and
`.ct::before` paints the tile: `top:0; bottom:0; width:100%` of the chip (so Classic's fitted size), placed from the text's static
position and moved by `(advance - 100%)/2 - --ix/2`, i.e. centred on the centre of the glyph ink; advance = `--nc` characters of
`.525em` (+ `--iw` in an engine that rounds advances). The tile can sit a fraction of a pixel off the chip's layout box (the
fitter's padding difference); nothing else moves. Measured from pixels (`chipm.py`: text on / text off / tiles off): WebKitGTK at the 440P / 402P layouts and 1440, 312 chips: left and right gaps within 0.37px of each other, 3px or more beside (4.2px beside "10"), 2px or more above and below; one Consistency chip at 1440 could not be read (a neighbour's tile inside its crop). Headless Chromium, 624 chips at six widths: 3.89px or more beside, 2.15px or more above and below, the two side gaps within 0.82px (see Known issues).

**Chips and tiles the theme sizes (rule 11).** T0, tracking 0, `--ix`: W / L tiles, home / road tags (padding 0 5px 1px: Classic's
right padding allowed for its .06em tracking), "All", pick chips, position pills and heads, FAAB tile, "Wk N" and "+N pts lost"
(shadow off), close / blowout margins, "cost the win", "WON", bye-list rank chips, the unfitted rank chips of Points by position.
Hero streak tile: a cap-trimmed line with 3px above and below (Classic 1px / 0).

**Paper Trail sheet, trade step (2026-11-24):** see "Decisions (2026-11-24, Paper Trail trade step)": swap badge in the logo slot, headed team columns, `--ptak` 2px, `--swap-fill`.

**Not changed on purpose.** Row heights and grids, Classic's fitters (`sosFit`, the tile fitter, `pcnFit`), the Trades side headers'
ellipsis (Classic's by design), the horizontal scroll strip of the section pills on phones, SVG axis text sizes (Classic's own: 10
svg units), "BYE" / "PLAYOFFS" zone labels crossing a line in the Standings chart (Classic's layout), the plate standing flush under
the navigation band and against the Glossary plate (as Players).

## Pass 5: Standings on desktop, Standings Glossary (2026-11-12)

theme.css PART 9, four more entries in theme.js item 4's list and a late check in item 1 (no new item). Everything except the Glossary
plate, its switch and the no-break rule for bold terms is inside `@media(min-width:1100px)`: the phone layouts keep PART 4. 956L lays
out at 1124 CSS px and is a desktop layout.

**What changed against the Standings shipped 2026-11-09** (desktop had the token overrides and the CSS rank tiles only):

| Component | Before (tokens only) | Now |
|---|---|---|
| Table panel `.dtp` | 2px hard shadow, no glow | the board's panel: 4px hard shadow, inner glow above the rows |
| Table head (group row "20k simulations" + column heads) | the panel colour (`--blue-2`) | `--blue-3` strip (as The Wire's column heads and the round heads) |
| Row dividers | black 2px (Classic's body-wide frame colour) | `--blue-3` 2px (rule 1); the 4px rule before the simulation columns stays black |
| #1 odds `td.c1` | Classic's literal `#e8c15a` | `--yellow` |
| Streak tile `.dsk` | 16% tint, `--win` / `--loss-lt` text (loss 3.68:1), 4px corner | solid `--win` / `--loss`, black ink, 2px corner, 1px hard shadow, ink centred by `--ix` |
| Proj finish tile `.rkb` | centred by its advance box | centred by its glyph ink (`--ix`) |
| Rank chips in the table and in the cards' stat lines | 45% black chip; gold and worst with a 1px ring; Classic's fitted box (1.75px above / below the digit, 2.25px beside "10") | tile drawn round the digit by `.ct::before`, 1px wider each side, 1.5px taller above and below; rank 1 solid yellow, last solid `--loss`, black ink, no ring |
| Cards' streak tile `.sk` | Classic's fitted tile, centred by the fitter's canvas (2px between the side gaps on 5 of 10 tiles in WebKitGTK) | drawn round the glyph ink (`.ct::before`), .5px taller above and below |
| Divider before the Nerd column (`.r::after`) | `--line-strong` (white here) | `--blue-3` |
| Last column, 1100 to 1239px | 3px to the panel's frame (ink + shadow 2px) | 9px (7.5px measured); TEAM gives up the 6px |
| Glossary (every width) | switch and text on the orange end of the ground; selected segment white with black text | 8px `--blue-2` plate (12 / 10px outside the boxes, as the other tabs); selected = the badge; a bold term does not break |
| After H2H / Median on desktop | theme.js item 1's `__fitAll()` makes Classic draw the table and cards again after its fitters ran: in WebKitGTK about 1 press in 3 left the table's rank chips unsized and 1 in 10 the cards' streak tiles (Classic alone: 0 of 20) | late check in theme.js item 1 (Classic's own `rrFit()` / `tileFit()`, only when a tile is unsized): 0 of 40 presses |

**Not changed on purpose.** Cutoff strips (`--pg` purple with the tier-coloured rule), the Median second line (`--peri-lt`, 11px), the
shotgun tally, column widths other than TEAM and the last column at 1100 to 1239px, `simGap()`'s 16px rule, row heights, the season
chart (its SVG chips keep their rings, as on phones), the grain (cards only; the table's rows are plain, as every other table), the
desktop rank tiles' centring (CSS default, see cleanup), Classic's fitters.

**Fitter-sized digits are nominally smaller than Classic's.** Classic's tile fitter sizes a chip's digit from the digits' ink height
on a canvas. Martian Mono's digits are taller in the em than Barlow Condensed's (.733em against about .70em with `size-adjust`), so
the same tile gets a 10px digit where Classic has 10.25px (8.75px in both at 1100px in the table). The ink is the same height; the
overflow audit counts these 24 text nodes per desktop state as "smaller than Classic's" (144 over the 54 state x width pairs). The
phone layouts have the same chips and the same 0.25px.

**Measured (2026-11-12).** WebKitGTK at 2x, 1440 and 1100: 280 fitter-sized chips, left and right gaps within 0.46px of each other,
3.55px or more beside the digit, 2.0px or more above and below (smallest reading 1.99px). Headless Chromium at 956L / 1100 / 1240 / 1440 / 1920, 850 chips: 3.19px or more
beside, 2.64px or more above and below; 132 read 0.55 to 0.92px between their side gaps (the engine's whole-pixel text placement,
see cleanup). Rank tiles (table 26 x 24px, cards 42 x 44px zoomed 1.1): ink including outline and shadow 4.2px or more from the
border beside, 4.5px or more above and below (120 tiles, both engines).

## Cleanup job 2: one rank-chip style on Standings (2026-11-12)

theme.css PART 8 (the shared drawn tile) and PART 9 (block "Standings, EVERY layout"); one more entry in theme.js item 4's list.

| Element (Standings) | Before | Now |
|---|---|---|
| Fitter-sized stat-line chips, below 1100px | Classic's fitted box, 45% black; gold and worst with a 1px ring | the desktop's drawn tile (`.ct::before`, `--ce:1px`, `--cv:1.5px`): rank 1 solid `--yellow`, last solid `--loss`, black ink, no ring |
| Streak tile, below 1100px | Classic's fitted tile, centred by the fitter's canvas | drawn round the glyph ink at Classic's height (`--cv:0`; desktop `.5px` unchanged) |
| Dropped-points chips (never fitter-sized), week-strip chips, any unsized chip; every layout | 45% black box; gold and worst ringed | same box; rank 1 solid `--yellow`, last solid `--loss`, black ink, no ring; dropped-points and week-strip digits ink-centred (`--ix`, advance rounding from `--rnd` / `--cz`) |
| Proj finish tile of the desktop table (`.rkb`) | gold and worst ringed | the same two fills, no ring |
| Season chart SVG chips (RANK / OPP) | 45% black; gold, worst and ranks 2-3 ringed; digits with the 1px shadow, centred by their advance box | rank 1 solid `--yellow`, last solid `--loss`, black digits; no ring on any chip; all digits T0 and ink-centred (`translate` by half of `--ix`); boxes unchanged |
| Drawn-tile recipe | three copies (PART 8, PART 9 x 2) | one rule set (PART 8) |

Contrast, computed: black ink on `--yellow` 19.79:1, on `--loss` 12.18:1, on `--win` 16.68:1; tile against the lighter / darker row:
`--yellow` 7.69 / 9.91, `--loss` 4.73 / 6.10, `--win` 6.48 / 8.36.

**Measured (2026-11-12; ink to tile edge from pixels, `chipph.py` / `svgm.py`; minimum left / right / above / below, CSS px).**
Chromium at 360P, 402P, 440P, 874L, 956L, 1100, 1440 (Nerd H2H and Dumb Median, week strips open): fitted chips 3.14 / 3.18 / 2.64 /
2.65; dropped-points chips 3.65 / 3.94 / 2.63 / 2.65; week-strip chips 4.61 / 4.88 / 3.33 / 3.62; streak tiles 3.78 / 4.04 / 2.46 /
2.94; Proj finish tiles 6.06 / 6.02 / 4.11 / 4.74; SVG chips rank 1 and last 3.98 or more beside and 2.26 or more above and below
(smallest chart, 1100px: 14.9 x 10.2px chips). No gap under rule 11's minimums on a solid chip. Left / right balance in Chromium: up
to about 1px (whole-pixel text placement, Known issues 44). WebKitGTK at the 402P / 440P layouts (3x): fitted chips 3.46 / 3.46 /
2.99 / 2.98, sides within 0.19px; dropped-points 4.15 / 4.23 / 3.18 / 3.18, within 0.18px (0.67px on 7 of 40 before); week strip
4.77 / 4.76 / 3.83 / 4.18, within 0.38px; streak 4.22 / 4.04 / 2.87 / 3.67, within 0.25px (1.59px on 5 of 10 before); SVG rank 1 and
last 5.45 or more beside, 3.00 or more above and below, within 0.22px. WebKitGTK at 1440 (2x): fitted 3.56 / 3.55 / 2.29 / 1.98 (as
before the job), dropped-points 4.10 / 4.16 / 3.62 / 3.32 within 0.32px, week strip 5.44 / 5.42 / 4.26 / 4.34 (7 of 180 at 0.51 to
0.63px), Proj finish 6.25 / 6.50 / 4.28 / 5.78 within 0.44px, SVG rank 1 and last within 0.37px. The drawn tile stands 1.57px
(Chromium) / 2.00px (WebKitGTK) or more from the ink of the line above (Luck line pair at 360P / 402P) and 1.17 / 1.67px from the
figure on its left.

**Limits found.** (a) Dumb + Median with a week strip open, WebKitGTK at the 402P / 440P layouts: rows that start on a fraction of
a pixel show the drawn tile snapped apart from its digit: 10 to 12 of 50 fitted chips read 0.51 to 0.76px between their side gaps and
1 or 2 read 2.90px beside (rule 11: 3px); Nerd + H2H with strips open and Dumb + Median with no strip open: none; the build before
the job read up to 1.39px on 15 of 50 chips in the same state. (b) Mid-rank SVG chips (untouched boxes) read 1.76 to
1.93px above or below the digit in Chromium where the chart is smallest: 12 chips at 1100px, 2 at 956L; rank 1 and last hold 2.26px.
(c) SVG chips were not read in WebKitGTK at 1100px (the run returned nothing); 402P / 440P layouts and 1440 were.

## Known issues / cleanup (consolidated 2026-11-12, passes 1 to 5)

Open items, most visible first. Each names where it was found.

**A. Standings**

1. **Closed 2026-11-12 (cleanup job 2): one rank-chip style on Standings, every layout.** Fitter-sized chips = the drawn tile; chips
   the fitter does not size (dropped points, week strip, Proj finish tile, the season chart's SVG chips) = the same two fills on
   their own box. Figures under "Cleanup job 2". The other tabs followed in job 3 (item 41, closed).
2. **Desktop rank tiles are centred by CSS only (pass 5).** theme.js item 2 (rule 7, the device-pixel snap) runs below 1100px. On
   desktop `rkm5.py` reads the digit about 0.5 to 1px above the tile's centre in both engines (the reading is good to about 0.5px:
   the outline's and shadow's share of the ink is estimated). Gaps are far above rule 11's minimums.
3. **Closed 2026-11-12 (cleanup job 2): phone streak tile drawn round the glyph ink** (WebKitGTK: 1.59px between the side gaps on 5
   of 10 tiles before, 0.25px or less now). Safari unverified.
4. **Shotgun tally (2026-11-09):** `SGD` / `SGR` are Barlow Condensed / IBM Plex Sans bearings; the mug-to-count and label-to-mug gaps
   are off by a fraction of a pixel in Martian Mono.
5. **Season chart chips (SVG): solid recipe since 2026-11-12 (cleanup job 2)**, measured against rule 11 ("Cleanup job 2"); they keep
   Classic's 3px corners (the HTML chips have 2px). One mid-rank chip ("6") reads 0.64px between its side gaps in WebKitGTK at 1440.
6. **Rank chips' digits 10px against Classic's 10.25px nominal** (same ink height; "Pass 5").

**B. Rule 11 limits on the other tabs**

7. **Four elements in WebKitGTK (pass 4):** three pick-round chips in Stats > Trades at the 402P layout ("2nd" / "3rd": 0.67 to 1.00px
   between the side gaps) and one dropped-points rank chip in Team Hub at the 440P layout (0.67px): they start on a fraction of a pixel
   and the engine snaps glyphs and tile separately. All gaps above the minimum.
8. **One of 45 rank chips ("20") in the Playoffs schedule at 440P (Game Day)** reads 0.67px in WebKitGTK.
9. **Fitter-sized rank chips outside the drawn-tile recipe (Game Day):** chips Classic's fitter sizes on Matchups / Playoffs follow
   Classic's 1.75 to 3.5px window. The one under 2px ("Week rank") became a figure.
10. **Score cells:** a figure of six characters or more would not keep 3px (cannot occur); without `theme.js` the figure uses a mean
    bearing (up to 0.65px off centre); the cell's own position on the device-pixel grid is not corrected (up to 0.33px at 3x).
11. **Engines without `text-box`** (before Safari 18.2 / Chrome 133) keep Classic's paddings for vs / @, injury tags, FK / FL and
    "N on bye"; engines without relative colours (before Safari 18 / Chrome 131) show no T1 shadow; engines without style queries keep
    Classic's two literals on Compare's swapped panels.
12. **Paper Trail:** `slotFit`'s 12px test and `nameFit` still measure through Classic's canvas (a slot is judged up to 3px wider than
    it is; none of the 2026 picks is affected at 360P / 402P / 440P); vertical placement relies on the digits' flat height being
    .70em (holds with `size-adjust`).
13. **Original order names between 760 and 1099px (pass 3):** "Anderson" may run 1.4px into the 8px gap on each side.

**C. Layout and surfaces**

14. **Plates meet (passes 2 to 5).** The section plate ends 2px into the Glossary plate's frame and stands flush under the navigation
    band on Players, The Wire, Rosters, Drafts, Paper Trail, Team Hub (Classic leaves 16px / 24px; the plates need 16px / 26px). The
    Glossary switch's plate and the text's plate overlap by 4px on every tab (one shared frame line). Standings is clear of the board
    (10px).
15. **Short pages / orange ground:** every tab's Glossary now stands on a plate; any free-standing text added later below the first
    1100px would again sit on the orange end (2.8:1 against white).
16. **Past-season buttons** open Classic's (unthemed) archive pages (2021-24, and 2025 until FR-3); their 2026 button returns to
    the root, which is the themed tracker since 2026-11-24.
17. **Closed 2026-11-24 (FR-1):** the themed tracker is the site root; the loop's link reads "Tracker" (was "Classic", same `../`).
18. **Favicon:** the 16px point is closed (2026-11-12: TL, hand-hinted 16px drawing). Still open: desktop Safari's pinned-tab
    `mask-icon` is not provided; the pages link PNG icons only, so sizes above 32px (other than the 180px touch icon) scale the 32px PNG.

**D. Measurement and engines (not page defects)**

19. **Headless Chromium** places text on whole CSS px. With the phones' 0.85 page scale its FAAB and rank-tile gaps differ by up to
    0.8 / 1.5px (rule 7 is met in WebKit only); "@" tiles read 1.6 to 4.3px above and 2.3 to 4.3px below by row; 106 of 624
    fitter-sized chips on Stats / Team Hub and 132 of 850 on desktop Standings read 0.55 to 0.92px between their side gaps; one gold
    dropped-points chip on desktop Standings reads 1.0px. Minimum gaps hold in every case. WebKitGTK: 0.
20. **WebKitGTK rounds glyph advances to whole pixels** (Safari does not); `theme.js` measures the advance once and compensates
    (`--rnd`, `--iw`, `--fx*`).
21. **Phones' page scale 0.85:** rule 7's grid is 1 / devicePixelRatio CSS px; the scale is applied to the raster afterwards. Not
    measurable in the sandbox. Real iPhone Safari is checked by Nicklaus.
22. One Consistency chip at 1440 could not be read by `chipm.py` (a neighbour's tile inside its crop; pass 4). `chipm5.py` switches off
    only the chips' own digits for that reason.

**E. Classic bugs found here, to report to the Classic builder (worked round in the copy)**

23. Pressing H2H / Median does not re-run `s2Fit` (2026-11-09; theme.js item 1; DESIGN.md §8).
24. Compare > Schedule > Week by week: `ref()` takes "Wk 10" as the right-hand seed chip's figure (pass 2; theme.js item 5).
25. "Week rank" chip sits 4.43px above its label's cap band (the label is a flex item; Game Day).
26. Desktop table outer columns 3 to 9px from the panel edge (DESIGN.md §8; the copy sets the last column to 9px at 1100 to 1239px).

38. Classic's Standings row rule `.r{... border-top:1px solid var(--line); padding:12px 0; cursor:pointer; position:relative}` also
    matches the road tile `<span class="gha ht r">` on Matchups and Playoffs (the tile's own rules reset display and padding, not the
    border): every "@" tile carries a 1px top border, black through Classic's body-wide border-colour rule, and the pointer cursor.
    In Classic it hides against the dark tile; on the copy's solid periwinkle tile it was a black cap (request 33). Worked round in
    the copy since 2026-11-12 (`border:0; cursor:inherit` on the glyph); Classic still has it.

**F. Code cleanup**

27. theme.js item 1 can go when Classic re-fits after H2H / Median by itself; item 5 when `ref()` skips those chips. The late check
    added in pass 5 exists because `__fitAll()` makes Classic draw the desktop table and cards again: it goes with item 1. It runs on
    desktop only. Phones, checked 2026-11-12 (cleanup job 2): WebKitGTK, 96 presses at the 402P / 440P layouts, no tile left unsized
    (0 at 2.6s; unsized for a moment on 80 presses at 0.45s, 27 at 1.1s, 1 at 1.7s; Chromium 0 of 96 at every sample), so the late
    check was not extended. An unsized chip shows the same fills on Classic's box, so no ring appears in that moment.
28. **Closed 2026-11-12 (cleanup job 2):** the drawn-tile recipe is one rule set (PART 8; members set `--ce`, `--cv`, `--cz`).
29. `dtPanels` and Classic rules for `tr.dtb` are unused. PART 4's ringed `.ch.gold` / `.ch.last` rules: **gone 2026-11-12 (job 3)**, the
    base rule is the solid recipe; the scoped copies in PART 8 / PART 9 now repeat it and can be folded into it.
30. `retro/favicon.html` and the marked blocks of `template.html` are generated copies (`wordmark_gen.py apply`): after editing the
    generator, run it, or the two pages' icons drift apart.
31. A page left open across a deploy uses `p/` at the root, as Classic did; old chunks are published as far as `DT_CHUNKS` keeps them.
    A page left open at the old `/retro/tracker/` asks for `/retro/tracker/p/...` (gone since FR-1): the 404 reloads it once, onto
    the redirect, which opens the root.
32. Wordmark options A and B are kept outside the repo only (`shots-theme/wordmark/` patches).

**H. Found 2026-11-12 (cleanup job 2), not fixed there**

39. **Closed 2026-11-13 (job 3, item 2).** Remaining schedule: the picture's black shadow met the rank tile (0px at 1440; under the chip
    in the two-line cell). Now (theme.css PART 8): lighter ring on `.pane-sx .sox` pictures (paint 2px past the box, was 4px) and
    `column-gap:4px` on `:is(.pane-sx,.thx2) .sox` from 450px to 1099px of layout width. Row showing (min / mean / max): Chromium 360P
    0.00 / 1.17 / 1.96, 402P 0.78 / 2.11 / 2.74, 440P 0.78 / 2.01 / 2.74 (whole-pixel boxes at the page scale), 1440 1.00 / 1.40 / 2.00;
    WebKitGTK 402P layout 1.67 / 2.20 / 2.67, 440P 1.67 / 2.15 / 2.67, 1440 1.50 / 1.95 / 2.00; Team Hub 402P 2.58 (WebKitGTK 2.67),
    440P 2.58, 360P 1.57 and 1440 1.70 (unchanged: its pictures already painted about 1.6px past the box). Cell overflow 0, the AVG
    figure does not move, picture 0.5px left and chip 0.5px right at 402P / 440P, nothing moves at 360P and 1440.
    **Limit:** 360P keeps 1.17px: the 44.6px cell has 0.64px to spare with a two-digit chip, no room for a fourth pixel.
    Seen, not changed: in the Stats one-line cell (>= 1100px) the chips of one column do not share a left edge (up to 3.6px: picture,
    chip and figure are centred as a group and the chip is one or two digits wide), as in Classic.
40. **Closed 2026-11-12 (job 3):** the record's dash is drawn shorter, 4px white to white on each side, the record's width unchanged
    ("The record's dash").
41. **Closed 2026-11-12 (job 3):** no gold or worst ring left on any tab. Ringed before: Compare `.ch.gold`; Leaderboards `.lbr .ch.gold`
    / `.ch.b.last`; Matchups `.mus .ch.gold`, `.mop .ch.b.last`, card seed `.g4 .gsd.gold`; Playoffs `.mus .ch.gold`, bracket `.pbsd.gold`.
    Players, The Wire, Rosters, Drafts, Paper Trail had none; the Playoffs schedule chips `.psk2` have no rank 1 / last state. The "Week
    rank" figure (`.hrk .ch`) is a figure, not a tile, and keeps its digit colour. `.gsd.b.last` stays a plain `--loss` digit.
46. vs / at (job 3): `ovf.py` skips the zero-size "@" node; engines without `text-box` show "at" with Classic's padding (item 11).
42. **Closed 2026-11-14 (Classic's Range overflow fix, DESIGN.md §7); confirmed on Nicklaus's iPhone 956L 2026-11-14.** Classic bug seen through the copy: in Safari's wide layout (>= 1100px) the per-week text of PF / PA / TOT EFF is missing and the
    dots stand where the full line would end (Classic too; Nicklaus's screenshots 2026-11-12; not reproducible in Chromium).
43. Classic bug seen through the copy: Team Hub > Trends header tiles overflow their 260px cards at viewport widths 760 to about
    900px (24.1px past the card in the copy, 103px in Classic).
44. Standings in headless Chromium only (whole-pixel text placement, as item 19): the Dumb / Nerd switch label reads 1.57px and the
    H2H button 0.78px between their side gaps at 360P (7.05px or more to the frame; the same before the job; WebKitGTK 0); drawn
    chips, dropped-points, week-strip and SVG chips read up to about 1px between their side gaps. Minimum gaps hold.
45. Desktop, WebKitGTK at 1440: two fitted "10" chips read 0.61px between their side gaps and 7 of 180 week-strip chips 0.51 to
    0.63px (102 of 180 up to 1.11px before the job); the same two fitted chips read 0.61px on the build before the job.

47. **For the Fable audit (2026-11-14):** Classic's page column is now 712px (680px of content) from 760 to 1099px (was 560 / 528px). Three rules in
  `retro/theme.css` were written for the 530px column and may no longer be needed or may now be wrong in that band: lines 548-551 (Compare
  section pills: 11px, tracking 0, 3px gaps for eight pills across 530px), 672 (Drafts Original order: "Anderson" allowed 1.4px into the gap
  with ten 42.8px slots) and 921 (Stats / Team Hub schedule cell column gap 4px at 450-1099px). Not changed (retro/ untouched).
48. **Closed 2026-11-24 (FR-2):** the four Team Hub game lists now share one 99px Score track and one 77px third-column track in
  the copy ("Decisions (2026-11-24, Team Hub score columns)"); 0 cells past their box at 360P, 402P, 440P and 1440. **For retro job 4 (found 2026-11-16, Season highs faced + Median splits):** in the copy, Team Hub's Games lists in the Season highs
  faced and Median splits blocks run the Score figures ("109.92–147.32") up to 6.81px past their 92px column (Martian Mono is wider than
  Classic's Barlow; 360P, 402P, 440P and 1440 alike; Classic 0px). Not changed (retro/ untouched).
49. **Found 2026-11-24 (FR-2), not changed:** Team Hub › Close games' Margin is white and unsigned ("3.98"), while the other game
  lists' third column is yellow and signed ("+3.98", "−10.46").
50. **Found 2026-11-24 (FR-2), not changed:** Team Hub game-list rows alternate 38 / 39px in height.
51. **Found 2026-11-24 (FR-2), not changed:** Stats › Median splits, the "Opp above" record line runs 0.44px past its 36px cell.

**G. Requests parked by Nicklaus on 2026-11-11 (rechecked against the build of pass 5 on 2026-11-12, cleanup job 1; all five closed)**

33. Matchups vs / @ tiles: **closed 2026-11-12: tiles removed, coloured glyphs (Nicklaus 2026-11-12).** The old black top band on
    "@" was the 1px top border of item 38; `border:0` on the glyph takes it off in the copy.
34. Bench band: **closed 2026-11-12** (gap 0 -> 18px, purple -> `--blue-3` head strip with black lines, label yellow; "Bench band").
35. Standings rank dots: **closed 2026-11-12** (empty dot's ring `--peri` -> black; "Decisions, cleanup job 1").
36. Slate header in a framed tile: **closed 2026-11-12** ("Slate header").
37. Slate view surfaces: **already fixed by Game Day (pass 1)**: the Playoffs lineups gained the `.pox` plate; `--blue-2` measured behind
    every slate header and total line on Matchups and Playoffs. No change in cleanup job 1.


## Decisions (2026-12-11, pre-game sim figures)

Briefs WP-3 .. WP-3c (DESIGN.md §6 "Pre-game sim figures in Matchups"). No theme.css / theme.js change: every value is Classic's
component carried by this theme's own rules.
- **Sim figures leave on start** (picker Sim chip, card Sim pts / Sim win; playoff weeks Best lineup / Win chance): the started tile
  is the finished tile (402P: "vs" 11.50px down, `g4vs` top 51.75px in the 130.5px tile, the same as a finished week's tile); the
  card loses two 35.391px rows (−70.781px). `.g4sim small` computes to 11px (Classic's 10.5px declaration is overridden by
  readability.css 11px).
- **"· Live" in the card header** ("WEEK 14 · LIVE"): the card header's own text and style (`.mch>span`), as "· Final"; no colour.
- **SIM SUB row**: label = this theme's row label (Martian Mono 13.5px, `--peri-lt`); line 1 = the on-bye list's player line,
  Martian Mono 14px / 400 `--yellow` `#ffff6f` (kept for now, Nicklaus 2026-12-11 15:04 ET; revisit with the on-bye list), line 2
  Martian Mono 12.5px `--peri-lt` `#b9c4fb`; on the card `--blue-2` `#2a3e6a`: 9.91:1 / 6.19:1 (lightest grain pixel 8.12 / 5.07).
  Rows 46.797px (1 fill a side) / 86.594px (2 on a side) beside 35.391px rows. Fit (value-to-label gap, smallest card): 360P
  64.25px, 402P 88.75, 440P 111.25, 874L 208.75, 1440 53.14; 956L two cards in the `LUA` form at 13px (12.52) and 12px (12.41).
- Checks: light ink on the card's own surface (no dark ink, rule 3); `tilechk_r.py r` 360P .. 1440: 0.

## Decisions (2026-12-09, Matchups playoff weeks)

Briefs MU-15 .. MU-15c (DESIGN.md §6 "Matchups in the playoff weeks"). Retro rules added, theme.css end of file:
- **Round strips in the game picker** (block "2026-12-09 MU-15b: Matchups playoff-week round strips"): the strip is Classic's
  `.msh.lbh` (Bench band) inside `.mpk`, so it takes this theme's Bench band as is (rule 1: `--blue-3` fill, 2px black inset lines
  top and bottom, label `--yellow` 13.27:1 sampled, note `--peri-lt` 8.28:1, inner rule `--blue`, grain, 33.5px). One value is
  the theme's own: `html.retro .pane-mu .mpk>.msh.lbh.mpg{margin-bottom:3.5px}`, so the label baseline -> the lower black line
  (11.5px) equals that line -> the next tile (3.5px + the 8px grid gap); Classic uses 4.5px (its rule is the strip's edge). 18px above
  a strip (the Bench band's `margin-top`). Bye note (Week 15): the note slot, 11px, full names (Bill's Block Party gets nothing extra).
- **Playoffs lineups inside the panel** (block "2026-12-09 MU-15 C: Playoffs panels' slate cards / Bench blocks span the panel"):
  `html.retro .pane-po :is(.bkx,.ppx,.ppn) :is(.lus-a,.lus-o,.lsv){--slm:0px}` (was −7px from this theme's own rule): slate cards
  and Bench / IR / Taxi blocks span the panel, as the rows (Classic `.pane-po … .cr.lu{margin-inline:0}`).
- Picker tiles of the playoff weeks are the regular tiles (rule 4 selected 1px case, PART 5): no theme change; the finished card's
  "Seed" tile uses this theme's `.hrk .ch` figure as the Playoffs finished card does.
- Checks: dark-ink audit (light ink only on the new strips and note: yellow / `--peri-lt` on `--blue-3`); text never touches a frame
  (rule 11) on the strips: label ink 11px clear of the top line, 11.5px of the bottom line. MU-15c (2025 fixtures F1 / F2, Matchups,
  `darkink.py` 402P / 1440, 84 states): 0 FAIL, 0 low; strip labels 13.15-13.22:1, bye note 8.25:1 (sampled). `gapf.py` 360P / 402P /
  440P / 1440: 0 violations.

## Decisions (2026-11-28, Shotgun mode)

- Block "Shotgun mode" at the end of theme.css (structure in pipeline/readability.css "SHOTGUN MODE"). Rank tile: one neutral recipe for every ranked team (`--badge`, white frame, white digit; no yellow, yellow = the bye tier). Week chips `.sgk`: `rgba(0,0,0,.45)`, `--peri-lt`, 2px radius, no shadow, weight 700. Player names / values `--white`; position pills `--black` on `--pos-*`, 2px radius. Foot strip label `--peri-lt`. Selected Shotgun button: `--badge` fill, white ink, 2px white inset ring. Caret and mug colour come from Classic's `--text-dim` mapping.
- Rank digit (SG-3): `content:attr(data-n)` on `.sgr .rkn::before` (Shotgun rows hold no `<img>`, so the seed rules `:has(>img[alt=N])` never reached them) + per-rank `--dx` / `--dy` (`.sgr .rkn[data-n=N]`, the seed rules' values); theme.js item 2 snaps them like the seed tiles (text from `data-n`). Zero teams (`.sg0`) show their shared competition rank in the chasing tile (`.r.tier-out .rkn::before`: `--blue-3`, `--peri` frame, `--peri-lt` digit); the "–" tile is gone.
- Closed-row week chips: right padding per last digit (`.sgw .sgk[data-d]`, 4.21-4.79px) from Martian Mono ink, so the W's ink and the last digit's ink sit equally far from the chip edges (WebKitGTK within 0.25px on all 20 chips).
- Card tally (SG-3, Nicklaus 2026-11-28 22:18 ET "go recs. approved", variant A): the FAAB tile's recipe, `--faab` fill, `--faab-ink` count and mug, `--sh-hard`, 3px corner, the FAAB tile's height and edges (stretch in `.fbl`), count without the T2 shadow at the FAAB figure's 14px; theme.js item 2 copies the FAAB figure's snapped paddings so both figures share one baseline (WebKitGTK 473: count ink vs the FAAB digits ≤ 0.23px). Right padding per last digit (`--sgpr` 1 5.31, 2 5.10, 3 5.15, 4 5.53, 5 5.00px). The dark plate `rgba(0,0,0,.45)` (T1) and the B / B2 mock variants are gone.
- Names: `#list.board .r .nm .tn{overflow:visible}` (readability.css): the base `overflow:hidden` cut the T2 outline / shadow off the right end of every Standings and Shotgun name (names are fitted by ink, so nothing else crosses the box).
- Foot strip: padding 11.5 / 10.5px so its cap ink (with the 1px shadow) is centred (WebKitGTK 12.10 / 11.54px).
- The rank-chip literal `rgba(0,0,0,.45)` (17 uses in theme.css) is not tokenised; Shotgun chips reuse it.

## Decisions (2026-12-01, Records + TD reliance)

- Briefs NS-1 .. NS-1c (Nicklaus approved the NS-1b mock 2026-11-30 21:49 ET, "looks good only thing i'd change is the numbers are
  all white here"; shipped by NS-1c). One theme.css rule, block "Records + TD reliance" at the end: the Stats › Records pace strip
  (`.sxt.rcch>.sxr.sxhd`) = `--blue-3` + the grain every retro head strip carries (List pattern B's `--row-divider` strip, which is
  `--blue-3` here). Everything else (tables, rows, pictures, game rows, Team Hub tiles, the TD weekly strip, the TD % headline in
  `--label` = yellow, per-week lines `--text-dim` = `--peri-lt`) comes from Pass 4's rules unchanged.

## Decisions (2026-12-02, 2025 page in retro)

- Briefs FR-3a .. FR-3ad (Nicklaus approved 2026-12-02 16:59 ET, "go with recs").
- `theme_build.py` themes `site/2025/index.html` when it exists (`past_pages()`, after the root is written): the root's patches 1-4,
  7-9, the font block's URLs pointing one folder up (`../fonts/`: Martian Mono from the root's `site/fonts/`, no Google request).
  A page already carrying `class="retro"` is left alone. A failure prints one line on stderr, leaves the Classic page and exits 0
  (the root's own failure policy is unchanged). Year-button hrefs need no patch (`../2021/` .. `../2025/`, `../`).
- Playoffs › Final placings (structure in `po_build.py`, DESIGN.md §6): in Bracket view the panel takes `.bkx`'s spread-ring recipe
  (12px ring in the panel's own fill `--deck`, 14px black, hard shadow `2px 2px 0 14px`, radius 0, glow 12px out, padding 0), so
  its painted edges are `.bkx`'s and its content sits on the LINEUPS head's x; margin 46px 0 18px = 16px of clear ground under
  `.bkx`'s paint and over the Glossary's ring. Block "Playoffs › Final placings" at the end of theme.css.
- Bracket losers: `.pbt.pbl` at opacity 1 (name / score `--peri-lt` 6.19:1 on `--blue-2`, 4.80:1 on the selected card; were 3.41 /
  2.86 at Classic's .62), the loser's picture alone at .62 (`.pbt.pbl .pbav>.pba`); the seed chip unchanged (option A). Classic
  keeps `.pbl{opacity:.62}` on the whole row.
- 2026-12-03 (BL-1c): Classic's loser rule now matches this treatment (`.pbl .pbav>.pba{opacity:.62}` in `po_cols.py`, row at
  full strength); the themed pages are pixel-identical (the retro `.pbt.pbl{opacity:1}` rule is now redundant, kept).
- Bracket connector lines leave from the bottom team row's centre (`po_cols.py`, both looks; DESIGN.md §6). Superseded 2026-12-03 (BK-1): the advancing team's row, see "Decisions (2026-12-03, bracket lines)".

## Decisions (2026-12-03, finished-season facts)

- Briefs SIM-1 .. SIM-1d (Nicklaus approved 2026-12-03 00:27 ET). Structure only, in `pipeline/` (DESIGN.md §6 "Finished-season
  facts"); **no theme rule was needed or added**, theme.css / theme.js unchanged.
- The new markup rides on existing theme rules: the hero's two tiles on l.828 `html.retro .thx2 .tqod>div` (fill `--blue-3`,
  radius 4px; `.tqo2` only changes the grid columns); the card's "Final" block on the Season sim block's `.dpc.so` cells (Martian
  Mono 12px 700 labels, `--peri-lt` computed rgb(185,196,251); 15.5px 600 values), with "Missed" on `.z`; the table's last
  column (Playoffs) on l.1095's `:last-child` padding-right 9px, so the right inset is main's (11px of ink).
- Measured in retro (Chromium): hero height 164.17px = main; "Semi-final" 104.57px of ink in a 166.5px tile at 360P; card
  rows Δ 0.00; "Missed" 6.19:1 / 4.80:1 on the plain / zebra row. tilechk (Classic 2025, nine widths) 0.
- 2026-12-03 (SIM-2c): the seeded state (Weeks 15-17, "Seeded" block, hero Seed / Playoffs tiles) rides the same theme rules; no theme change.

## Decisions (2026-12-03, bracket lines)

- Briefs BK-1 .. BK-1c (Nicklaus approved 2026-12-03 22:01 ET, "go with recs"). Structure in `po_cols.py` (shared, DESIGN.md §6
  "Playoffs › Bracket and Final placings"); **no theme rule changed**, theme.css / theme.js untouched.
- What changed on the themed pages (root and 2025) with the shared geometry: a game card's line leaves from the advancing team's row
  (was always the bottom row), a Wild Card won by its top-row team sends a straight stub across the column gap into the Semi Final
  card's side (`.pbc.hz`; behind retro's 2px hard shadow less of it shows than in Classic), lit = the champion's path only (2025:
  Block Party's bye and Semi Final lines; root, projected: Ram Rod's), stroke and key swatch declared 2px (Chromium painted 2px before).
- Retro's own line rules still win (`html.retro .pbc:not(#_)` 1,2,1 / `.pbc.on` 1,3,1 over the Classic rules' 1,2,0 / 1,3,0): unlit
  `--peri` rgb(139,157,248) 4.82-5.46:1, lit `--white` 12.22-13.86:1 on the ground (the 2026-11-21 sampled ground range), lit vs unlit
  2.54:1, unchanged. Classic's selected-card border rule is `:root:not(.retro)`, so retro's selected card (white inner ring, black
  border) is unchanged; retro's 4px card corner still beats Classic's new 10px bye corner.
- Measured (Chromium, Playoffs, full page, main vs new, threshold 2/255): root 402P 13,605 px / 1440 2,923 px, 2025 402P 17,619 px /
  1440 4,029 px differ, 0 of them outside the old and new connector / key boxes. Every other tab identical apart from raster noise (≤ 1/255, and
  the root's Standings Nerd 1440 capture's 143 px, which two runs of main also show).

## Decisions (2026-12-03, slate slabs)

- 2026-12-03 · Matchups and Playoffs lineups, Slate order: one framed slab per slate (briefs SL-1 .. SL-1c; Nicklaus 2026-12-03 16:33 ET
  with a screenshot: "not enough of a visual break between the slates, it's one big running blue background"; variant A approved
  22:01 ET, with the status chip text to 11px). theme.css block "Slate slabs" at the end. Markup unchanged: `mu_build.py` already wraps
  every slate in `.slx`, which is the slab. No new colour, no new token; Classic / YILM unchanged (DESIGN.md §8).
- What main looked like (402P, pixel means, text hidden): the slate header `.slg` was the panel with a second grain layer (1.096:1 against
  the ground), the SLATE line the panel itself (1.018:1), Running total / Needs a grained stripe (~1.09:1); the only edge was the rows'
  black frame and foot; 22px of layout (20px visible) between slates and 18px above Bench. The eye read one blue field from rows to rows.
- Recipe (every selector `html.retro :is(.pane-mu,.pane-po) .lsv>.slx…`):
  - slab `.slx`: `margin: 26px var(--slm) 0` (`--slm` = the rows' own side margin: -10.5px; 0px for desktop Matchups >= 1100px, where
    Classic's rows sit at 0); `box-shadow: 0 2px 0 0 var(--black)` (the rows' foot); `.slx::after` inset 0, `inset 0 0 0 1px var(--black)`,
    z-index 3, pointer-events none (four edges; the rows' own frame lines paint the same pixels); rows inside `margin-inline: 0` (boxes
    unchanged).
  - band `.slg`: `--blue-3` + the existing `--grain`; padding 9.5px 16px 8.5px (6px of band above and below the 22px day tile, inside
    the 1px frame and the 1px `--black` foot line, Classic's border kept); band 36px tall in layout (was 24px).
  - stat lines `.slh` / `.slc`: `--blue-2` + `--grain` 96px (the rows' shade), padding-inline 16px; the Running total / Needs line stays
    Classic's 1px `--black`.
  - 24px of visible ground from a foot shadow to the next slab (26px layout); `.lsv{margin-bottom:26px}` collapses with the Bench strip's
    18px, so the Bench strip after the last slab also gets 24px (Slate order only: `.lsv` is display:none in Position order).
  - content 16px from the slab frame (the Bench strip's label inset): day tile, stat figures and BENCH share one left edge
    (402P: frame 19.5, content 35.5; 874L 177.5 / 193.5; 1440 Matchups 452 / 468). Header and stat text sit 5.5px further in than
    before on phones and Playoffs, 16px on desktop Matchups; the rows do not move.
  - day tile on the band: fill = band (`--blue-3`, 1.00:1 by token, 1.06:1 from pixels with grain), carried by its ring and 1px shadow,
    as the slate picker tiles; the bye slate's ring `--blue-2` (1.26:1 on the band) -> `--peri` (5.23:1), its label stays `--peri-lt`.
  - stat labels `.slh em` / `.slc em` 10.5 -> 11px (line heights unchanged: 35.19 / 22.59 / 30.59px); status chip `.ss` 10.5 -> 11px,
    padding 3px 6px 2px -> 2.5px 6px 2px (chip height 15.50px kept, band unchanged). Chip ink gaps (Chromium, device px read back to CSS
    px), before -> after: 402P FINAL T 4.00 / B 4.33 -> 3.67 / 4.33, UPCOMING 3.33 / 4.00 -> 3.00 / 4.00, L / R 6.33-7.00 both;
    1440 |T - B| <= 1.00 both (whole-pixel snapping; 2.75 / 1.75px padding flipped the bias per chip and was not kept).
- Measured (Chromium; tokens are the lightest surface, grain only darkens): band vs ground 1.56:1 (was 1.10), stat lines vs ground 1.23
  (was 1.02), band vs stat lines 1.27, rows vs ground 1.27 (unchanged), stat lines vs rows 1.03 (same shade on purpose, split by the
  rows' black top frame). Lines inside the slab: band foot black vs band 1.58 / vs stat lines 2.00; Running total / Needs line 2.00;
  stats -> rows frame 2.00; slab frame vs ground 2.57. Text on the slab: lowest 6.10:1 (loss delta 13px on `--blue-2`), labels 11px
  `--peri-lt` 6.19, starters count 7.81, day tile labels 7.81-13.28; chip (rgba(0,0,0,.45) over the band = #121a2b, 1.31:1 darker than
  the band) text 10.22 / 13.81 / 16.37 (`--peri-lt` / win / yellow); day-tile rings vs band: peri 5.23, win 10.55, yellow 12.52.
  Smallest text on the slab 11px. Height at 402P: +16px a slate (band +12, gap +4) and +8px above Bench: Playoffs Optimal (4 slates)
  +72px (0.07 screens of 1,028px), 5 slates +88px. Rows' boxes identical to the parent (360P / 402P / 1440; Playoffs Optimal / Actual,
  Matchups current / past); Position order pixel-identical; outside the slate view only the containers grow; the pinned Points band /
  Optimal total / nav are never covered (elementFromPoint, 0 of 435-555 samples); clipped / wrapped / outside 0; console errors 0.
  Not measured: WebKit. Not changed: the rows' player-to-player line `--blue-3` on `--blue-2` 1.26:1 (rule 1).

## Decisions (2026-12-04, raised slate cards)

- 2026-12-04 · Matchups and Playoffs lineups, Slate order: every slate and every Bench / IR / Taxi block is one raised card (briefs SL-2c ..
  SL-2e; Nicklaus 2026-12-04 09:14 ET with a screenshot of the YILM card: "this one is best, this is what all the trackers slate option
  should look like, the elevated button look just like this"; 13:09 ET "go with recs and ship": the 2px corner, R2). theme.css block
  "Slate cards (SL-2)" after "Slate slabs" and the token `--sh-slab` in `html.retro:root`. Markup unchanged. DESIGN.md §6 "Slate cards" holds
  the shared structure and both sites' figures.
- What changed from SL-1 (402P, CSS px): the slab's 1px inset `--black` frame + 2px foot line become a solid 2px `--black` ring drawn as
  one `outline` (offset -1px: 1px outside the box, 1px over the rows' own side frame) + `--sh-slab` 2px 2px 0 1px `--black` (retro
  `--sh-hard` taken from the ring): +1px of black on every edge, 3px of black right of the ring and under the card (SL-1: none on the
  right, 2px under); corner `--r-panel` 2px outside the ring (1px inside), overflow clipped. Gaps: 24px of visible ground kept, layout
  26px -> 28px between slabs (24 + 1 ring + 3 shadow), `.lsv` margin-bottom 26px -> 28px. `--slm` -10.5px -> -7px (set on `.lus-a/.lus-o`
  and `.lsv`; Matchups from 1100px still 0): the ring sits 4px off the panel frame on both sides in Matchups (`.mux`) and Playoffs (`.bkx`
  plate), where SL-1's slab was 1.5px from it; rows inside cards 7px narrower. Status chip 15.5px -> 16px (padding 2.5px 6px 2px -> 3px 6px
  2px; band height unchanged): ink top / bottom within 0.34px at 402P (UPCOMING 4.00 / 3.67, LIVE 4.33 / 4.00, FINAL 4.34 / 4.00, BYE
  4.32 / 3.98); 1440 UPCOMING 4 / 3 (round-letter overshoot at DPR 1), accepted.
- Bench / IR / Taxi (Slate order only, keyed on the `#lv-s` / `#blv-s` / `#plv-s` radios): the same card. Strip `.msh.lbh` 33.5px -> 36px
  (= the band; padding 12.25px), its 2px inset black lines replaced by the card's ring; middle rows `-1px 0` / `3px 0` black pieces; the
  block's last row: side + bottom pieces + `2px 2px 0 1px`, bottom corners 1px inside; 28px layout before each card. Labels and tiles on
  the slab's text / tile edges (402P Matchups 39 / 433 and 24 / 448 CSS px; spread 0.00 at 360P-1440).
- The glow: `.mux::after` / `.pox::after` (inset 8px 3px `--glow`, z-index 1) painted over the outer half of the ring, which read as a
  two-tone side (`#2B2B2B` + black). Cards, strips and rows in Slate order now take z-index 2 and sit above it; consequence: rows inside
  cards no longer take the glow's tint near the panel edge (accepted).
- Why 2px and not 6px (R6, mocked alongside): with a 6px corner the outline and the offset shadow leave a seam at every bottom corner
  (7-10 device px per corner, luminance 10-28 on black; extra spread layers did not remove it); the last row's position tile loses 3.43 px²
  per corner, 1.66px deep on the diagonal (R2: 0); and it would be the only 6px corner on the retro screen (panels 2px, buttons 3-4px).
- Measured (Chromium, 402P): ring solid `#000` (6 device px left, 12 right with the shadow, 12 under); text unchanged from SL-1 (lowest
  6.51:1, `.slc` figures); rows' boxes: x +3.5px, width -7px inside cards, heights 0.00 except 360P (two rows -0.50 / -0.23px from the
  name fit); fit changes at 360P / 402P only (Matchups 3,139 / 800 name sizes, 10 game times "1p" at 360P; Playoffs 1,728 / 186 sizes);
  Position order pixel-identical; pinned bands never covered; tilechk 0. Not measured: WebKit.

## Decisions (2026-12-04, slate figures)

- 2026-12-04 · Matchups and Playoffs lineups, Slate order: the slate figures run change, projection, points from the edge in, points against
  the centre label on both sides (briefs SO-1 .. SO-1c; Nicklaus 2026-12-04 23:18 ET, option B: both scores in one glance). Structure, slots
  and fallback are shared (DESIGN.md §6 "Slate view figures"); this theme adds, in theme.css block "Slate figures (SO-1)" after "Slate cards":
  - Lower Slate score `--peri-lt`. Classic's `.slh>span` is `--label`, which this theme points at `--yellow`, so the LOWER score (and both
    sides of a slate not started, and a tie) was the loudest colour on the card: yellow vs white luminance 1.06:1, more saturated than the
    leader. A span without `.up` now takes `--peri-lt` (the theme's dim text, as the Running total figures); `.up` stays `--white` (white vs
    `--peri-lt` 1.70:1). Contrast from pixels on the grained `--blue-2` row: 6.66:1 (fill `#B9C4FB`, row mean rgb(38.9, 57.4, 98.1));
    6.19:1 on the flat token, the lightest pixel. Projection and change keep their colours; type treatment unchanged (T1 on every figure).
  - Label spacer from this look's Points band: tighter side 29.30px (21.39px at ≤ 440px) minus the widest label's ink inset (.47px), so
    `--sl-gap` 28.83 / 20.92px; `--sl-gap-min` 11.53px (12px of ink). Label `padding-right:.05em` cancels its -.05em trailing letter-spacing.
  - Martian Mono side bearings (wght 700 / 600 / 500 parentheses, wdth 75, size-adjust 87.5%; canvas at 1000px in the built page) for the
    ink offsets; the slots' hidden copies restate `letter-spacing:-.05em` (a pseudo-element inherits the parent's px value).
  - Fallback (b) (word space between projection and change) is cancelled here: the widest figures fit at 360P with (a) alone (synthetic
    `199.9 (188.8) −88.8` both sides: 13.10px of ink to the label).
- 2027-01-01 · SO-2 · Entering-slate targets & inline net-over-proj pills (Candidate D Pass 2 approved `"go recs"`; `retro/theme.css` block `"Slate figures (SO-1)"` / `"SO-2"`): `html.retro .slp` uses `border-radius: 2px` (matching Retro's crisp chip corners vs Classic `3px`), `padding-block: 2.35px 2.65px`, `min-width: 50px` (`44px` at `<= 410px`), and `color: var(--loss)` on `.slp.dn` (`.slp.up` `--win`, `.slp.ev` `--steel`; no new colour tokens). Measured on Retro grained `--blue-2` (PIL pixel sampling): `.slp.dn` `5.38:1` (med `5.79:1`), `.slp.up` `6.55:1` (med `6.96:1`), `.slp.ev` `5.51:1` (med `5.69:1`). WebKit `473@3×` vertical ink centering inside `.slp` `+0.319px` (Chromium `402P` `-0.496px`); `darkink.py` `0 FAIL` (`402P`, Matchups + Playoffs); `tools/tilechk.py` `0` violations across all 9 widths (`360P–1440`, Retro & Classic); `0` clips/wraps across `360P–1440` incl. Week 16 `hw16-3` triple-digit `360P` (`minEdge 17.22px` / `minGap 14.03px`) and synthetic `199.99 [−99.99]` (`minEdge 28.55px` `402P` / `17.22px` `360P`).

## Checks before shipping a change to the theme

- `tools/tilechk.py`'s check against the copy at 360P 402P 440P, Dumb and Nerd, H2H and Median: 0 violations
  (Chromium and WebKitGTK).
- Clip / wrap / ellipsis / sideways-scroll scan against Classic at the same widths; no element moves against the
  previous build except what the change is about; computed contrast scan: 0 under the limits.
- Tile ink centring from screenshots: WebKitGTK with `GDK_SCALE=3` at the phone layout widths (424 / 473 / 518 CSS
  px), tile edges read from the pixels; Chromium at device scale 3 for comparison.
- **Dark-ink audit (rule 2):** on the built copy, every tab and every state a radio or button reaches (100 states), at
  402P, 440P and 1440, Chromium and WebKitGTK: for each visible text node the ink colour, the surface under it (sampled
  from a screenshot taken with all text switched off), and the computed `text-shadow` / `-webkit-text-stroke`. Fail =
  ink darker than its surface with a dark shadow or a dark stroke. Must be 0.
- **Frame gaps (rule 11):** score cells of a full lineup (starters and bench, both teams; FINAL, LIVE, PROJ; worst cases
  "88.8", "100.0", "-1.2", "+11.8", "−11.8") at 360P, 402P, 440P, 1440, 1920, Chromium and WebKitGTK (3x phones, 2x
  desktop): ink including shadow = the pixels that change when text is switched off, edges weighted by coverage.
  Left and right >= 3px and within 0.5px of each other, top and bottom >= 2px. Boxes outside the cells: none moved.
- **Game Day (Matchups, Playoffs), 2026-11-11:** dark-ink audit and contrast 0 over the states listed in `darkink` (every
  week type, Lineup / Optimal, Slate, Detailed, Colors, a simulated LIVE lineup, week / team menus open, bracket games,
  builder, schedule, Glossary); frame gaps for EVERY framed element holding text (not only the score cells), same
  limits, with sticky elements unstuck and elements under an open menu left out; score cells line by line; clip / wrap /
  ellipsis / sideways scroll and text under 11px against Classic; box comparison against Classic for rows, cells,
  tiles and cards (intended differences: the 44px cells); 360P, 402P, 440P, 1440, 1920, Chromium and WebKitGTK.
- **Pass 2 (Leaderboards, Players, The Wire, Compare), 2026-11-11:** same audits, states in `darkink2.py` / `gapf2.py` / `ovf2.py`
  (every stat, position and filter, Position / Team, Pts / per game, the eight Compare sections, a reversed team pair, menu open,
  Glossary). Chromium at 360P, 402P, 440P, 874L, 956L, 1440; WebKitGTK at the 402P / 440P layouts and 1440. Result: dark-ink 0
  (all twelve tabs at 440P and 1440), contrast 0, frame gaps 0, clip / ellipsis / extra lines / sideways scroll / text smaller
  than Classic's 0; Standings (360P / 402P / 440P / 1440), Matchups and Playoffs (440P / 1440) boxes identical to the build before
  the pass; tile check 0.
- **Pass 3 (Rosters, Drafts, Paper Trail), 2026-11-11:** same audits, states in `darkink3.py` / `gapf3.py` / `ovf3.py` (every
  team, colour mode, order and sort; every draft year, list and board; Picks of every year, Players, a pick sheet with trade
  steps, a drafted pick's sheet, a player sheet; Glossary) and `ptm3.py` (Paper Trail ink). Chromium at 360P, 402P, 440P, 874L,
  956L, 1440; WebKitGTK at the 402P / 440P layouts and 1440. Result: dark-ink 0 (all twelve tabs at 440P and 1440 in Chromium, 123 states each; the three tabs at every other width and in WebKitGTK), contrast 0, frame gaps 0 (the VIA box at the 874L layout was fixed late and re-run in both engines), clip / ellipsis / extra lines / sideways scroll / text smaller than Classic's 0; the seven shipped tabs' boxes identical to the build before the pass (76 states: Standings 360P / 402P / 440P / 1440, the other six at 440P / 1440); tile check 0 (36 runs).
- **Pass 4 (Stats, Team Hub), 2026-11-11:** same audits, states in `darkink4.py` / `gapf4.py` / `ovf4.py` (all 17 Stats sections,
  Per start / Per week / Total, Player sim / Team average, a selected Every-week cell, Glossary; Team Hub: five teams opened one after
  another, Data and Trends, two weeks, Glossary) and `chipm.py` (rank chips whose tile is a pseudo-element, which the frame audit
  cannot see). Chromium at 360P, 402P, 440P, 874L, 956L, 1440; WebKitGTK at the 402P / 440P layouts and 1440. Result: dark-ink 0 (all twelve tabs at 440P and 1440 in Chromium, 131 states each; the two tabs at every other width and in WebKitGTK, 31 states each); contrast 0 on both tabs at every width in both engines (Standings 44, Glossary only: pass 5); frame gaps, Chromium 0 at all six widths (26 states, 1,265 to 1,460 framed elements a width); WebKitGTK 1,440: 0, 402P layout: 3, 440P layout: 1 (the four elements under Known issues); fitter-sized rank chips: WebKitGTK 0 of 312, Chromium 106 of 624 on the left / right balance only (Known issues); clip / new ellipsis / extra lines / sideways scroll / text smaller than Classic's 0 (186 state x width pairs; the Trades side headers found on 360P and 402P screens were fixed and re-run); the ten shipped tabs' boxes identical to the build before the pass (90 states: Standings 360P / 402P / 440P / 1440, the other nine at 440P / 1440); tile check 0 (36 runs); Classic byte-identical (53 files outside `site/retro/`); 8 patches apply.

- **Pass 5 (Standings on desktop, Glossary), 2026-11-12:** audits in `retro/qa/` (README there): `darkink.py`, `gapf5.py`, `chipm5.py`,
  `rkm5.py`, `ovf5.py`, `boxes.py`, `tilechk_r.py`, `loop.py`. Standings states: Dumb / Nerd x H2H / Median, Glossary open in Dumb and
  Nerd, the refresh pill. Chromium at 360P, 402P, 440P, 874L, 956L, 1100, 1240, 1440, 1920; WebKitGTK at the 402P / 440P layouts,
  1100 and 1440. Result: dark-ink 0 and contrast 0 on all twelve tabs (Chromium at 440P and 1440, 133 states each) and on Standings at every other width (Chromium 9 widths, 63 states; WebKitGTK 3 widths, 21 states), Glossary open included (was 44 at 440P, 46 at 1440). Frame gaps on desktop Standings: WebKitGTK 0 at 1440 and 1100 (5 states; the two Median states at 1440 were read again with a 4.5s settle: the late re-fit moved the page during the first capture), 0 of 170 drawn chips at 1440 (0 of 280 with 1100), 0 of 20 rank tiles; Chromium at 956L / 1100 / 1240 / 1440 / 1920: no gap under the minimums (850 chips, 100 rank tiles, every framed element), left / right balance over 0.5px on 132 of 850 chips (0.55 to 0.92px) and on one gold dropped-points chip (1.0px, 3 Nerd states a width): the engine's whole-pixel text placement (Known issues, D 19). Clip / new ellipsis / extra lines / sideways scroll 0 (54 state x width pairs; "W / L chip" in the Glossary, found on a 402P screen and at 1100px, was fixed and re-run); text nominally smaller than Classic's: the fitter-sized chip digits only ("Pass 5"). Boxes identical to a copy built from the commit before the pass: the eleven other tabs at 440P / 1440 (84 states) and Standings at 360P / 402P / 440P / 874L (16 states), the phone Standings dumps repeated after each late fix. Tile check 0 (48 runs: 12 widths, H2H / Median, Dumb / Nerd). Classic byte-identical (52 files outside `site/retro/`); 9 patches apply. Loop page: six screens at 402 x 874 and 1280 x 800, no page errors, no sideways scroll, badge box unchanged, `data.json` swapped with 0 navigations.

- **Cleanup job 1 (requests 33 to 37, TL favicon and badge), 2026-11-12:** audits in `retro/qa/` against a copy built from the commit
  of pass 5. Chromium: dark-ink 0 and contrast 0 on all twelve tabs at 440P and 1440 (133 states each) and on Standings, Matchups and
  Playoffs at 402P (42 states); frame gaps (`gapf.py`, Matchups and Playoffs) 0 at 360P, 402P, 440P and 1440; clip / ellipsis / extra
  lines / sideways scroll 0 on Matchups, Playoffs and Standings at 360P, 402P, 440P, 874L, 956L and 1440, text smaller than Classic's
  109 and 96 nodes, the same nodes as before the job (none new); tile check 0 (36 runs). WebKitGTK at the 402P / 440P layouts and 1440:
  dark-ink 0 and contrast 0 on the three tabs (42 states a width); frame gaps (`gapf.py`) 0 at the 402P layout and at 1440, 1 at the 440P layout (the "20" rank chip of the Playoffs schedule, Known issues 8, not touched). The slate header tile (12 a width, Matchups and
  Playoffs): ink including shadow 3.13 to 4.00px beside (left and right within 0.40px in Chromium at 360P / 402P / 440P, 0.50px at 1440
  in both engines, 0.33px in WebKitGTK at the phone layouts) and 2.35 to 3.52px above and below (WebKitGTK 3.00 / 3.33px). vs / @
  glyphs: figures under "vs / @ glyphs". Boxes against the pass 5 build: Standings (360P / 402P / 440P / 874L / 956L / 1440, four
  states each) and the nine other tabs (440P / 1440) 0 changed; Matchups and Playoffs (the same six widths, 132 states) only what the
  job is about: everything under the bench band 18px lower and its containers 18px taller, the slate header tile (2.5px higher, 5px
  taller, 9.3 to 10.3px wider) with the starters count 9.3 to 10.3px to its right, and the vs / @ glyph's own box 0.9px up (its
  `translate`; the slot's layout box is unchanged). Loop page: six screens at 402 x 874 and 1280 x 800, no errors, no sideways
  scroll, badge box unchanged, data swap with 0 navigations; the same three icon links on both pages; all 9 patches apply; Classic
  byte-identical.
- **Cleanup job 2 (one rank-chip style on Standings), 2026-11-12:** against a copy built from origin/main before the commit (71f68eb).
  Chromium: `chipph.py` and `svgm.py` at 360P, 402P, 440P, 874L, 956L, 1100, 1440 (figures under "Cleanup job 2"): no gap under the
  minimums on any solid chip; tile check 0 (36 runs); dark-ink 0 and contrast 0 on Standings at 360P, 402P, 440P, 874L, 956L, 1440 (7
  states each); clip / ellipsis / extra lines / sideways scroll 0 at the same six widths (36 state x width pairs), text smaller than
  Classic's: the same nodes as before; boxes on Standings (six widths, 24 states): nothing moved except what the job is about, in the
  Nerd states: 13 dropped-points digit spans (`.ct`, 0.44px or less narrower, the ink centring) and 36 to 54 SVG chip digits (0.30px
  or less, the `translate`); the eleven other tabs: full-page captures at 440P and 1440 pixel-identical (22 captures) and boxes
  identical (84 states); no gold or worst ring left on Standings at 402P, 874L, 1100, 1440 (H2H and Median, strips open). The fold of
  the drawn-tile recipe: computed geometry and paint of every drawn tile identical before and after on Stats (17 sections), Team Hub
  (4 teams, Data and Trends) and desktop Standings, Chromium 440P / 1440 and WebKitGTK 440P layout / 1440. WebKitGTK: `chipph.py`
  at the 402P / 440P layouts and 1440, `svgm.py` at the 402P / 440P layouts and 1440, frame gaps (`gapf5.py`) and dark-ink /
  contrast on Standings (402P / 440P layouts and 1440, 7 states each): frame gaps 0, dark-ink 0, contrast 0; chips as under "Cleanup job 2" (its limits (a) and (c)). theme.js item 2's inline values (FAAB and seed tiles) identical before and after (phase 1 build). All
  9 patches apply; Classic identical apart from the build stamp.
- **Job 3 (vs / at, the record's dash, solid chips on every tab), 2026-11-12:** run on the build of the commit. Chromium: `tilechk` 0
  (360P / 402P / 440P / 874L / 956L, four states each); dark-ink 0 and contrast 0 on Matchups, Playoffs, Stats, Team Hub (440P, 66
  states), Matchups, Playoffs, Leaderboards, Compare (440P, 54 states, after the chips), Standings (440P and 1440, 7 states each),
  Matchups, Leaderboards, Compare (1440, 40 states), Playoffs, Stats, Team Hub (1440, 45 states, before the chips); frame gaps 0:
  Matchups current-week states (`gapf.py`, 360P / 402P / 440P / 1440) and pass 2's tabs (`gapf2.py`: all at 360P / 440P / 1440,
  Leaderboards at 402P); `ovf.py` against Classic (360P / 402P / 440P / 1440; 402P again with the zero-size "@" skip): clipped 0,
  ellipsis 0, extra lines 0, sideways scroll 0; boxes against the build before the job (`boxes.py`: Matchups 12 states and Playoffs 10
  at 360P / 402P / 440P / 1440; Leaderboards and Compare at 402P; Stats and Team Hub at 402P and 1440): only the game line's own boxes
  and its shrink-to-fit ancestors (`.gp`, `small`, `.cnm`, its `b`: width only), tags the fitter had moved onto the line, the schedule's
  logo and star, and at 360P the Playoffs name line (0.62px up); 0 boxes for the chips; Standings: record boxes within 0.03px and 0
  names changed (`tn` comparison, 360P / 402P / 440P / 874L / 1440, four states), not `boxes.py` (the wrapped dash adds ten elements);
  no gold or worst ring left on any tab (402P, the states of `boxes.py`); `luFit` as under "vs / at". WebKitGTK: dark-ink 0 and
  contrast 0 on Matchups, Playoffs, Leaderboards, Compare, Standings at the 402P and 440P layouts and 1440 (61 states each); frame
  gaps 0 (Matchups current-week states and Leaderboards, 402P layout and 1440); `vsat.py` at the 402P / 440P layouts and 1440;
  `dashm.py` at the 402P / 440P layouts and 1440 (one Median reading at the 440P layout was taken during the redraw and is void).
  All patches of `theme_build.py` apply (it stops if one does not). Not run: WebKitGTK at the 360P layout (`vsat.py` reads no rows
  there); frame gaps for Compare and Playoffs chips in WebKitGTK; the full-state frame-gap run of Matchups / Playoffs beyond the
  current-week states; Stats / Team Hub after the chips' base rule (their chips were already solid by the scoped rules, which are unchanged).
- **Job 3, item 2 (Remaining schedule), 2026-11-13:** only what the two rules can reach, Stats > Schedules and Team Hub. `soxm.py`
  Chromium 360P / 402P / 440P / 1440 (Stats 50 cells, Team Hub 5) and WebKitGTK 402P / 440P layouts and 1440 (Stats), 402P (Team Hub):
  figures under Known issues 39, overflow 0. Boxes against the build of c29edd9 (Stats 3 states, Team Hub 2, at 360P / 402P / 440P /
  1440): only `.sox` pictures (0.5px left) and chips with their digits (0.5px right) at 402P / 440P; 0 at 360P and 1440. Chromium:
  dark-ink 0 and contrast 0 on Stats and Team Hub (440P and 1440, 62 states); frame gaps 0 (`gapf4.py`, Schedules, 360P / 402P /
  440P / 1440); `chipm.py` at 1440: 104 drawn chips, minimum gaps hold, 2 Team Hub schedule chips read 0.68 / 0.71px between their
  side gaps (headless Chromium's whole-pixel text, Known issues 19; nothing of this change applies to Team Hub at 1440); `tilechk` 0
  (360P / 402P / 440P). All patches apply. Not run: dark-ink and frame gaps in WebKitGTK (colours and chips unchanged), every other tab.
- Real iPhone Safari is checked by Nicklaus.
- Classic's page (`site-classic/index.html`) byte-identical to `pipeline/`'s build, before / after `retro/build.py` +
  `retro/theme_build.py`; `git status` shows only `retro/` (plus the documented one-liners). The themed page is served from
  `site/`, Classic from `site-classic/` (`retro/qa/README.md`).

## Decisions (2026-12-04, PD-2: loop page in the playoffs)

- `retro/build.py` (the /retro/ loop page): screens 2-3 (current week) are skipped when no team has a FUT row for week G+1, i.e. the
  regular season is over (mu_build's `FIN` rule), as when `wk<G+1>.json` is missing. Before, the daily run's `wk15.json` made it fail
  with "FUT[...]: no single week 15 row" from G = 14, which removed the loop page in Weeks 15-17. In the playoffs the loop shows
  standings, Week 14's results, the almanac and the champions. Today's output (G = 12) is byte-identical. The bracket's in-progress
  states (played / projected / undecided cards) are po_build.py / po_cols.py markup; retro styles them with its existing bracket rules
  (no theme.css change).

## Decisions (2026-12-15, Bets tab; briefs BT-1 .. BT-1d)

- **Block:** theme.css "Bets" (scoped `html.retro .btx`; structure and Classic in `pipeline/bets_build.py`). Overrides only: the section =
  the Paper Trail plate (`.ptx` recipe: `--blue-2` + 12px plate `0 0 0 12px var(--blue-2)`, 2px black frame `0 0 0 14px`, 2px hard
  offset `2px 2px 0 14px`, the glow `::after` inset -12px `inset 0 0 8px 3px var(--glow)`); the bets panel `.btp` frame black; rows
  `.btr` + `--grain` at 96px; strip `.bth` `--blue-3` + grain, kind label `--yellow`; WON chip `.btw` = the Paper Trail sheet's
  move-type tile (17px, `.667px 5px 0` padding, Martian 700 11px, tracking 0, T0, 2px corner) on `--win` with black ink; position
  pill `.pz` = `.pts .pz` (black ink, 2px corner, tracking 0); figures' side bearings = the Slate-figure Martian 700 table (`--bl` /
  `--br`) with `--bsx:1px` (the T1 shadow) and `--bfx:.25px` on the left figure; the right-hand status words (strip, rider)
  `margin-right:1.1px` so their ink, shadow included, ends on the 16px inset; body padding constants `--btpt 17.6px`, `--btpb 11.9px`,
  `--btpd 14.3px`, `--btpv 15.2px`, `--btpw 13.4px`, `--btpr 19.5px`, `--btpl 13.8px`, `--btprd 19.1px`, `--brxp 12.8px`, pill nudge `--bzy .5px`
  (measured from pixels, Chromium 360P / 402P / 440P).
- **theme.js item 4:** two entries, `['.btx .pz',700,0]` and `['.btx .btw',700,1]` (`--ix`, ink-centred across).
- **Division bets (BT-1f .. BT-1i, 2026-12-15):** no place figures since BT-1g (the BT-1f ordinal bearing entries are removed). The division table `.bdv` takes the Classic structure (DESIGN.md §6 Bets) with four retro values in theme.css "Bets": `--bdvt` 15px (picks' lowest ink to the head's cap 16.0-18.0px), records' `margin-right` 1px and the head's "W-L" +1.1px (ink incl. the 1px shadow on the 16px inset), and the zebra rows' `--grain` on `.bdr::before` (BT-1h; shades `--blue` / `--blue-2`, the Standings rows', 1px `--blue-3` dividers). Rows `--white` (picks) / `--peri-lt` (others, logos at .5): 8.16 / 10.52:1 and 4.80 / 6.19:1 on the two shades. darkink 0 FAIL / 0 low-contrast at 402P / 440P / 1440 (stub data); clip scan 0.
- **Checks run** (Chromium; WebKitGTK not installed in the sandbox): `darkink.py` (new `bets` state) 402P / 440P / 1440: 0 FAIL,
  0 low-contrast; frame gaps from pixels: chip ink >= 5px left / right (balanced within 0.4 device px), >= 3.9px top / bottom, pill
  6.3 / >= 3.6px; clip / ellipsis / wrap / under-11px / sideways scan, retro and Classic, 360P .. 1440: 0; `tilechk.py` 0 on both
  trackers. Known: label ink top / bottom balance in the pill and chip varies up to 3.8 device px in headless Chromium.

## Decisions (2026-12-15, Bets balance; briefs BT-2 .. BT-2c)

- **Strip:** kind label `.bth>b` white (was `--yellow`; the selector is narrowed so chips keep black ink), 16px, strip 32px; coverage
  `.bst` `margin-right:1.13px` (8px of ink to the chip, its 1px shadow included). Status chips (`.btw .bsc`, the WON chip component:
  17px, `.667px 5px 0`, Martian 700 11px, tracking 0, 2px corner, black ink): `.bsc-open` `--label` (yellow), `.bsc-void` `--loss`
  (`--loss-lt`), `.bsc-settled` `--win`, `.bsc-triggered` `--faab` (white) with `--faab-ink`; the same chips carry rider states.
- **Chip label centring:** `--bwph:0` (the box on a whole CSS px; Classic .667), label `translateY(.333px)`, `--bwx` 0 except WON
  -.333px (`--ix` from theme.js item 4 does the rest): label ink 16 / 16, 13 / 13 device px at 402P (3x), WON 17 / 17, 13 / 14.
- **Constants** (`.btr`, measured from pixels, 3x raster, page-aligned clip, 360P / 402P / 440P): `--btpt 16.9 --btpb 14.24 --btpd 15.03
  --btpr 19.8 --btprd 16.5 --brxp 12.8 --bzy .5 --brrg .67 --bful 2.66 --bfur 1 --btgt 14.84 --btgtd 17.17 --brlt 10 --brlb 3 --brlbp 4
  --brlbn 4.8 --bfgt 14 --bfgp 9.66 --bskt 14.33 --bsktf 15.5 --bskp 13.66 --brxt 16.33 --bthy 0` (px); `--bdvt` 13.67px; `--btpv`,
  `--btpw`, `--btpl`, `--bsktp` (retro) removed (`--bsktp` falls back to Classic's 12.66px).
- **Void bets:** body `--peri-lt`, pictures at .5, the position pill's fill `--peri-lt` with black ink (12.35:1).
- **Checks:** `darkink.py` bets 402P / 440P / 1440: 0 FAIL, 0 low-contrast (real data 175 text nodes; states fixture 208); scan (clip,
  ellipsis, under 11px, sideways, unallowed wraps) 0 at 360P .. 1440 and plain 360 / 402 / 440; `tilechk.py` 0 both trackers.

## Decisions (2026-12-15, side game; briefs SG-1 .. SG-1c)

- **No theme rule added.** The side game (Matchups, live playoff week, BBP only; DESIGN.md §6 "Side game") is built from shared components and its CSS lives in mu_build.py; the retro look comes from rules already here: `.av` ring + offset (the tile's three pictures), the `.mcr` card rows, the lineup rows, and the game line's `.gwhen` inline-block offset, which the owner line reuses (it is built as a second game line), so its ink lands as the kickoff time's does.
- **Checks** (retro, from pixels): tile 130.5px = a real tile; points figure ink 5.3 / 4.81 / 4.81 / 3.81px under the last line's ink at 360P / 402P / 440P / 1440 = the real rows; slate cards at `--slm` −7px (0 from 1100px) as the real lineups.

## Decisions (2026-12-16, player sheet; briefs PS-4 .. PS-4d)

- **Where:** retro/theme.css blocks "Player sheet (PS-4 mock ...)", "Player sheet framing (PS-4c)" and "Player sheet ship pass (PS-4d)"; structure in
  pipeline/paper_build.py / psheet.js (DESIGN.md §6 "Player sheet"). No theme.js change.
- **Panels and strips** (the Bets look): black frame via `--frame`, strip `--blue-3` + `--grain` 96px from 0 0, label white, `--plhy` 0,
  right-hand words `--plqr` 1.1px (Martian tracking + the 1px shadow on the 16px inset). **Wells** `--blue-3` (`--row-divider`), one step darker
  than the panel; chips unchanged (rgba(0,0,0,.45)).
- **Head band:** one surface: the first head cell's `::after`, sized to the band by stFit, `--row-divider` + `--grain` 96px from 0 0, so the
  grain runs on across cells and both rows (per-cell grain showed seams at every cell edge); padding `--plbt` 9.667px / `--plbb` 10.333px.
  Sticky with both rows as one block.
- **Rows:** `--grain` 96px per row (the Bets / Standings rows). Figures' last glyph ink on the cell edge: Martian Mono wdth 75 wght 600 / 700 right
  side bearings x .875 (`td>b[data-e]`). vs / at on the figures' baseline, logo on their cap centre: `.gp` top 2.4px, `.gha.ht.h` -.68px,
  `.gha.ht.r` -1.52px. Kickoff time `--label` (the lineup game line's yellow).

## Decisions (2026-12-17, game card framing; briefs FR-2 .. FR-2d)

- **Where:** retro/theme.css block "Game card framing (FR-2 .. FR-2c)" (end of file) and retro/theme.js item 8; structure in pipeline/mu_build.py
  (`_mft`, `_hmar`, `_rkrow`, `card`, `hcard`, `pcard`) and pipeline/po_build.py (`card`, `fcard`) (DESIGN.md §6 "Game card framing").
- **Tokens / values:** `--gcrc` 126px (card rail), `--gcrp` 157px (Compare rail), a `@container (max-width:299.98px)` plain zebra form for a card list under 300px (no rail: `1fr auto 1fr`, the label cell without fill or rules, 12px padding; FR-2d), `--gcrh` 38px (row), `--gcg` = `--grain` 96px from 0 0; strip
  `--blue-3` + grain, white 700 16px caps, -.05em; rows `--blue` (first) / `--blue-2` + grain, divider `--blue-3`; rail `--blue-3` + grain with
  2px black rules (inset shadows); foot `--blue-3` + grain; controls body `--blue-2` + grain; frames black 2px.
- **Ink offsets** (measured from pixels, Chromium at 3x, 360P / 402P / 440P): figures `translate` `--gcfy` 1.333px (first row 1px); rail labels
  by padding, never a translate of the cell (a moved cell showed the row through a 1px seam): `--gclt` 1.667px (first row .667px); HOME · ROAD
  tiles `--gcty` .5px (first row .167px; FR-2d: tile boxes on the band centre, 0.00px; 2px left them 1.5px low). Result: |ink centre - band centre| <= 0.35px for every label and figure.
- **theme.js item 8:** `--fx` (16px ink edge from item 4's bearing table, exposed as `window.__gcB` / `__gcC`), `--fvs` (VS on the names' cap
  centre, baseline markers), `--gcsn` (each card list and Compare block on a whole CSS px), `--gcrs` (the rail's left edge on the device-pixel grid).
  Item 4's `.hrk .ch` entry and the old "Week rank N" chip rules are removed (the chip became a stat row).
- **FR-2d additions** (same block): Results / Remaining (`.msch>.msh` strip, `.msch>.mrow` 54px rows, zebra by `nth-child(odd of ...)`, last row of
  each list framed and rounded; narrow form by `@container` on `.msch`: `38px 1fr auto`, `.mmid{display:contents}`); Best player body `.cbpc` +
  `.cbpw`; Players heads `.cgh` = the `.lbh.cxb` strip (33.594px: +.094px keeps the rows on main's pixel phase); Overview tile foot `.mtf`; Scoring caption row (`--blue-2` + grain, 1px
  `--blue-3` under it); bye rows `line-height:15px` (rows = the 15px tile), `.mprev+.mbys` padding-top 12px; from 1100px `.lus` / its strip
  margin-top 0 (Lineups frame level with the card). theme.js item 8 also snaps `.msch>.msh` (--gcsn) and sets `--fx` on its label.
- **FR-2f** (2026-12-17, third blind critique): every piece of a framed Compare block casts `2px 2px` black (the Weekly scores chart and
  the Best player switch row cast `2px 0`, which left a 2x2px notch in the right shadow at each joint); Results / Remaining strip and
  rows cast the card's `2px 2px` black; the stretched Next meeting tile centres its content (`justify-content:center`); the Week rank /
  Seed row figures carry main's tones (`.gold` `--yellow`, `.g` `--win`, `.b` `--loss-lt`, !important over `.up`).
- **FR-2g:** `--eml` on rail labels (theme.js item 8, left padding `calc(14px + var(--eml))`: ink centred within 0.17px); Best player's last
  row without its 5px margin (12px = 12px); one card-name form and size per card (shared `fcfit`).

## Decisions (2026-12-17, Compare head; briefs FR-3 .. FR-3c; Nicklaus approved the FR-3b mock, "go with recs")

- **Where:** retro/theme.css block "Compare head (FR-3, 2026-12-17)" (end of file); theme.js item 8 calls `window.__cmHd` (new_tail.js)
  first, before its `--gcsn` pass. Structure (16px gaps, `--cmk` key columns, whole-px helper) in pipeline/cmp_build.py + new_tail.js
  (DESIGN.md §6 "Game card framing", Compare head).
- **Meeting tiles** `.cmx .mtg` = the team tile's recipe: `--blue`, 2px `--black`, 4px corner, `--sh-hard` (was `--blue-2` = the
  panel, 1px). Foot band `.mtf` unchanged. Beside a footed Last tile the Next tile is top-aligned (`justify-content:flex-start`, over
  FR-2f's centring).
- **View keys** `.cmx .lbc.csub` = the team pickers' recipe (`--blue-3`, 1px black, 4px) + `--sh-hard`, selected badge + the same
  shadow; gutters 9px (overrides the 760-1099px 3px rule; columns snapped by `__cmHd`); text-indent `--ix + --it + --iw` (the old
  -1px dropped). Gaps: 14px of clear ground beyond every 2px shadow down the head.
- **Contrast** on the tile: yellow 7.69, white 8.16, `--peri-lt` 4.80 (dim score, caption).

## Decisions (2026-12-17, raised keys; briefs FR-4 .. FR-4d; Nicklaus approved the FR-4c mock, "approved, go")

- **Where:** retro/theme.css block "Raised keys (FR-4, 2026-12-17)" (end of file): the FR-3 `.cmx` shadow / text-indent rules became
  ONE selector list `:is(.cmx .lbc.csub,.pane-lb .lbc,.pane-sx .lbc.sxnav,.plx .lbc.plc,.thx2 .tqwk) label` (`--sh-hard`); theme.js
  item 4 has one entry for the `.lbc` key rows + `['.thx2 .tqwk label',700,0]`. A new key row joins the list, never a copy.
- **Ink:** `--ix + --it + --iw`, `--it` -.05em outside Compare (the keys' tracking), week keys `-.05em - 1px` (ink + text shadow,
  rule 11); Leaderboards / Stats (auto-width scroller keys) move the ink by `padding-left/right: 12px ± --ik`, width unchanged.
- **Players** gap 6 -> 8px. **Week keys** fill `--blue` -> `--blue-3` (the recipe's; yellow 12.52:1); below 760px two rows of 7,
  36px keys, 9px both ways, WEEK beside (11px); from 760px one row, 32px keys, gaps 8px; values `--wkk:25px --wkgx --wkrg --wkh
  --wkli:22px --wkph` on `html.retro .thx2 .tqwk` (grid in th_build.py, `keySnap` in new_tail.js).

## Decisions (2026-12-17, Bets cards; briefs BT-3 .. BT-3e; Nicklaus approved the BT-3d mock, "approved, go with recs")

- **Where:** retro/theme.css block "Bets" (rewritten); structure, Classic and the fitter in pipeline/bets_build.py (DESIGN.md §6 "Bets"). No theme.js change: the cards are game cards, so theme.js item 8 gives the stat list's `--fx`, `--gcsn`, `--gcrs` and `--eml`; item 4's `.btx .pz` / `.btx .btw` entries stay.
- **Kept:** the section plate (`.ptx` recipe), the chips (Paper Trail move-type tile: 17px, Martian 700 11px, tracking 0, 2px corner, black ink; OPEN `--label`, VOID `--loss`, SETTLED / WON `--win`, TRIGGERED `--faab`), the pill (`.pts .pz`), the division table's record / head right margins and row grain.
- **Removed:** the panel frame on `.btp` (now `background:none; border:0; box-shadow:none`), the row grain and strip rules (the card's own), the coverage-in-strip rule, the BT-2 padding constants and the figure side-bearing table.
- **Added:** stake tile `.bstk` 3px corner (the retro FAAB corner), no text shadow, tracking 0, `--bwph:0`; quiet tile `.bstq` inherits it (fill `--peri-lt`, black ink, no shadow: 12.35:1, fill v strip 7.81:1); coverage `.btcv` tracking -.05em, `margin-right:.44px` (glyph ink on the 16px inset, the 1px shadow outside); caption row `.bdh::before` grain.
- **Constants** (`html.retro .btx`, measured from pixels, Chromium 3x, 360P / 402P / 440P): `--btpt 17.33px --btpb 17.7px --bost 9.22px --bosb 11.2px --bpkt 12px --bpkb 10.16px --bpkbt 15.66px --brlb 4.33px --brlbp 5.33px --brlbn 4.33px --brlbt 10.33px --bzy .5px --brrg .67px --bsky 0px --bskx -.25px --bwy .333px`. Results: strip -> title ink 16.67px, last baseline -> rule 17.69px on every card; tile ink L / R 6.23 / 6.40, T / B 2.67 / 2.67; WON chip centre on the PICK cap centre ±0.33px; figures on the insets (right figure's 1px shadow past it, as the game card).

## Decisions (2026-12-18, The Wire filter; briefs WF-1 .. WF-1d; Nicklaus approved the WF-1c mock, "go recs")

- **Where:** retro/theme.css: `.wrx .wpf>.wpb` joins the "Raised keys (FR-4)" lists (shadow, text-indent, `--it:-.05em`), `.wrx .wpf` the 8px gap
  rule; theme.js item 4's `.lbc` entry gains `.wrx .wpf>.wpb`. A new key row joins the lists, never a copy.
- **Hook:** item 4 writes `--ix` inline on every key, so "not a position key" is `:not([style*="--pc"])` (was `:not([style])`, which then matched
  nothing and lost the ALL / FLX badge); same specificity, three rules (unselected yellow, selected badge, ring).
- **ALL / FLX ring:** `html.retro .wrx .wpf>.wpb.on:not([style*="--pc"]):not(#_):not(#_)` sets `inset 0 0 0 2px var(--white), var(--sh-hard)`
  over the shared shadow rule.
- **Label shadow:** `html.retro .wrx .wpf>.wpb:not(.on){text-shadow:inherit}`: a `<button>` resets text-shadow in the UA sheet; the keys take
  body's T1 shadow as Players' labels do (selected position keys keep `none`).
- **Values:** gap 8px, frame 1px black, `--blue-3` fill, 4px corner, key height 32.89px (Players'), equal whole-px keys (wire_build.py `kfit()`).

## Decisions (2026-12-18, injury tiles; briefs IJ-1 .. IJ-1d; Nicklaus approved the IJ-1c mock, "approved, go with recs")

- **Sized by the shared fitter, not the theme.** `injFit` (new_tail.js; DESIGN.md §6 "Injury tags beside a lineup name") writes the
  tag's height, width, padding, font size, corner, `top` and `text-indent` inline (`!important`) on every lineup tag with a host line, so
  for those tags theme.css l.483 (`height:1.435em; padding:.277em .3em 0`) and theme.js item 4's `['.cnm b .inj',700,0]` (`--ix`) are
  overridden. Not removed: the rules still apply where the fitter finds no host line, and the ship build was not proven pixel-identical
  without them. Colours (`--yellow` / `--loss` fill, black letter) and the 2px corner (≤ 25% of H at every size) are the theme's.
- **Checks** (retro): H 14.09-15.66px beside 15.75 / 11px names (C 11.03 / 7.70, L 21), letter 11.25-12.6px; overhang above − below
  ≤ 0.57 device px in layout, ±1 device px in WebKitGTK pixels (±2 on C / G / J capitals), ±3 in headless Chromium (text baseline snapped
  to whole CSS px); Q tail 0.66-0.90px on phones, 1.07px at 1440.

## Decisions (2026-12-18, The Wire search box; briefs WQ-1 .. WQ-1c; Nicklaus chose A2 without the focus highlight)

- **Where:** shared readability.css (`.wq` out of the 2px list, `.ptq` in it; `.wrx .wq{padding:0 13px 3px;align-self:stretch}`);
  theme.css after `html.retro .wq{…}`: `html.retro .wrx .wq:not(#_){padding-bottom:2px}` (Martian Mono ink centred in WebKitGTK).
- **Values:** 1px black frame (the keys'), 4px corner, `--blue-3` fill, `--sh-hard` (2px 2px black) kept; outer edges = the RANK switch
  track's (34.375px, 0.00 device px); no focus indicator (a focused box = an unfocused one).
- **Not chosen:** variant C (the switch's well, no shadow), a `--peri` 2px focus ring, variant B (`--blue-2` fill = the panel, 1.00:1).
- **Known:** typed text −1.47 device px off centre at 440 / 1440 in WebKitGTK (placeholder −0.87); the text moves in whole device px.

## Decisions (2026-12-19, raised keys measured-ink pass; briefs KI-1 / KI-1b; Nicklaus approved both mocks, "go with recs")

- **Where:** `retro/theme.css` block "Raised keys (FR-4, 2026-12-17; KI-1)" (end of file): removed the `.thx2 .tqwk label` `--it:calc(-.05em - 1px)` override so Team Hub week keys inherit `--it:-.05em` (glyph ink alone, matching all five other raised-key rows); set `--wkph:0` at both breakpoints; updated scrolling rows (Leaderboards, Stats) side padding to `calc(var(--kp,12px) ± var(--ik))` so `keySnap()`'s `Math.round` whole-px widths stay centred without overflow. `theme.js` item 4 is untouched.
- **Shared structure:** `pipeline/th_build.py` sets `column-gap:var(--wkgx,8px)` on `.thx2 .tqwk` and `display:block;text-align:center;align-content:center;line-height:1;text-box:trim-both cap alphabetic` on `.tqwk label` (`text-box-trim` does not apply on `display:flex`/`grid`). `pipeline/new_tail.js` `keySnap()` owns centre-out whole-CSS-px tracks + `justify-content:start` + exact 1/64px `--ksx` on all 4 grid rows (Compare, Players, Team Hub weeks, The Wire), `Math.round` widths + `--kp:11px` + `text-align:center` + `--ksx` on both scrolling rows (Leaderboards, Stats), exact 1/64px `--ksy` on the 5 non-Compare rows (Compare `y` stays on `__cmHd`), and `load`/`hashchange`/`click` triggers with rAF guard.
- **Checks (retro, 360P / 402P / 440P / 874L / 956L / 1440):** `fx=0.000, fy=0.000` on every row in both engines; **WebKit** worst `|dLR| ≤ 0.39` dev px across all 6 rows (Team Hub weeks `-4.33..-2.81 → -0.06..+0.22` phones, `-2.75..-1.25 → -0.28..+0.35` 1440); **WebKit `cap dTB`**: Leaderboards / Stats / Players `±0.07` phones (`+1.00..+1.08` 1440), Team Hub weeks `-4.98..-3.01 → -0.99..+0.99` phones (`1`: `0.00` at 402P; 1440 `+0.54..+1.45` confirmed 2× device-px parity + curved-digit overshoot: flat `1`/`4`/`7`/`11` `box_h=64`, `glyph_h=21`, `T/B=22/21`, `+1.00`), Compare `+1.00..+1.03` phones / `0.00..+0.06` 1440 (parity-bound), Wire `-1.00..-0.94` (parity-bound); **Chromium** worst `|dLR| ≤ 1.37` dev px (down from `-5.19` on Team Hub weeks). Leaderboards 402P 7-key span `416px` (`-0.16px` vs main, `-3px` vs Pass 1); hash-nav matches fresh load (`0.00` dev px); resize round-trip `402P → 360P → 402P` drift `0.000000`; 0 clip / wrap / under-11px issues across all 6 widths.

## Decisions (2026-12-19, Paper Trail search box; briefs PTQ-1 / PTQ-1b; Nicklaus approved Pass 2 mock, "go recs")

- **Where:** shared `pipeline/readability.css` (`.ptq` out of the 2px frame list, Classic `10px` corner generalized to `.wq`, shared `.wq{padding:0 13px 3px}`, `.wrx .wq{align-self:stretch}`, `.ptq{height:34px}`); `retro/theme.css` keeps `html.retro .wrx .wq:not(#_){padding-bottom:2px}` untouched and adds `html.retro .ptq:not(#_){padding-bottom:1.25px}`.
- **WebKit vertical centring sweep (`34.000px` box, `424 / 473 / 518 @ 3×` and `1440 @ 2×`):** at `2px` (Pass 1) Martian Mono full ink sat high (`-1.65` PH / `-2.51` typed at 3×, `-1.00` at 2×); sweeping `2px → 0px` proved `1.25px` the unique global optimum: identical **`+0.35` PH (`25.80 / 25.45`) / `-0.51` typed (`25.17 / 25.69`)** across all three 3× phone widths (`424 / 473 / 518`), and **`-1.00`** (`17.55 / 18.55` PH, `17.65 / 18.65` typed; exact 2× device-px parity limit) at `1440 @ 2×`.
- **Checks (retro):** rendered borders `3px` top / `3px` left / `9px` bottom+shadow (`96px` interior) at 3× and `2 / 2 / 6px` (`64px` interior) at 2×; `4px` corner, `--blue-3` fill, `--sh-hard` (`2px 2px #000`), no focus indicator (`0` style / pixel diff); contrast typed `--white` `13.28:1`, placeholder `--peri-lt` `7.81:1`, empty state `"No player found."` (`--peri-lt` on `--blue-2`) `6.19:1`; dark-ink `384` nodes `0` FAIL / `0` under 4.5:1 (`min 4.80:1`); `0` moved boxes and `0` pixel diff on The Wire (`941 / 945` boxes) and Paper Trail › Picks (`378` boxes) at `402P` and `1440`.

## Decisions (2026-12-21, quiet pre-game projections; brief LV-3; Nicklaus approved Pass 2 mock)

- **Where:** `retro/theme.css` (`html.retro:root` new single-job token `--fpj-up:#c8d1fc`; line 226 multiplier `13px → 12px` + `html.retro .cr.lu .cv .fs small .fpj{letter-spacing:0!important}`), `retro/theme.js` item 3 (`L4`/`R4` wght 400 bearings from `B[400]`, `off4`, `probe()` `'--fxj','400 12px'`, `fonts.load('400 12px "Martian Mono"')`), shared `pipeline/readability.css` (`.fpj` `400 12px` `--text-dim`, `.fs.up` / `html:not(.retro) .fs.lv` `--fpj-up`).
- **Why `--fpj-up` and `letter-spacing:0!important`:** `--peri-lt` (`#b9c4fb`) is `6.19:1` on `.fs.pj`/`.fs.lv` (`--blue-2`) and `4.96:1` ceil (`5.02:1` median) on `.fs.dn` (`--res-dn`), but `4.16:1` on `.fs.up` (`--res-up`); `--fpj-up` (`#c8d1fc`) lifts `.fs.up` to `4.69:1` ceil / `4.70:1` median while staying clearly quieter than white actual scores. In Pass 1, `html.retro body *{letter-spacing:-.05em!important}` still hit `.fpj` (`<b>`), shifting ink `+0.30px` right (`WebKit max |L−R| = 0.67–0.78px`, over Rule 11's `0.5px`) and cramping the 12px shadowed digits; adding `letter-spacing:0!important` on `.fpj` aligned it with `probe()`'s 0-tracking `--fxj`.
- **Checks (Pass 2):** Playwright WebKit `402P_473` (3×) `max |L−R| ≤ 0.33px` (`0.00px` on `.fs.pj` and `–`), `1440` (2×) `0.22–0.28px`; Chromium `360P`/`402P`/`440P`/`1440` `0.22–0.33px`; frame clearance `min L ≥ 8.39px`, `min R ≥ 8.50px`, `min B ≥ 4.70px`, `big→.fpj` `4.00–5.67px`; `darkink.py` `72/72` states (`402P` & `1440`) `0` FAIL / `0` low; `tilechk` `0` across `2,220` tiles; box diff vs `main` `0.0000px` across `3,381` structural/cell boxes; clip/wrap/under-11px/sideways `0`.

## Decisions (2026-12-21, search box desktop cap, clear "×", and Wire gaps; brief WQ-2; Nicklaus approved Retro Pass 2 & YILM Classic mocks)

- **Where:** `pipeline/wire_build.py` (`.wqw`/`.wqx` SVG `"×"` wrapper, `syncQ()` + clear click handler, `capW()` + double-rAF `goCap()` locking `--wqw` to `RB` right edge, `.wrc` `gap: 10px → 14px`), `pipeline/paper_build.py` (`.wqw.ptqw`/`.wqx` wrapper, `syncQ()` + clear click handler, `.ptqw{display:flex;width:100%;margin:0 0 14px}`, `.ptq{margin:0}`), shared `pipeline/readability.css` (global `.wqw`/`.wqx`/`::-webkit-search-cancel-button` rules, `@media(min-width:1100px)` `--wqw` cap + `calc()` fallback, `html:not(.retro) .wrx .wrc{--wpfg:7px}`, `.wq:not(#_){padding:0 38px 3px 13px}`), and `retro/theme.css` (`html.retro .wqx path{stroke-linecap:square}`).
- **Why Pass 2 changed Pass 1:** Pass 1's fixed `480px` desktop cap stopped `10px` left of the `RB` position key's right edge (`490px`) at `1440` (flagged independently by translator and blind critic #6); replacing it with `capW()` + CSS `calc()` fallback locked `.wqw.right` `0.00px` to `RB.right` across `956L`–`1920`. Shifting `.wqx` `right: 1px → 3px` and `.wq` `padding-right: 36px → 38px` balanced the `"×"` right-edge ink gap (`13.00–13.33px`) against the `13.50–14.00px` left text inset (`≤ 0.67px` asymmetry).
- **Checks (Retro Pass 2):** `|.wqw.right − RB.right| = 0.00px` at `956L` (`386px`), `1100` (`377px`), `1240` (`430px`), `1440` (`490px`, `37.12%`), `1920` (`490px`) in WebKit & Chromium (plus `1440 → 1100 → 1440` resize and tab round-trip); uncapped `< 1100px` with `14.00px` gap to `RANK`. `.wrc` `14.00px` layout across all 4 seams (`12.00px` clear ground past 2px Retro shadows). `"×"` contrast `7.81:1` resting (`#b9c4fb` on `#202f4f`) / `13.28:1` hover (`#fff`), `dTB = 0` in WebKit (`35/35` Wire, `34/34` PT @ 3×; `22/22` @ 2×), overflow clearance `14.87–15.33 CSS px`, native cancel diff `0` px. `360P` empty placeholder clears right padding by `69.71px`. `WQ-1`/`PTQ-1` vertical centring preserved; `.wrx .wq` vs `.wrkc .pseg` delta `0.000px`; Paper Trail › Picks `0 / 378` moved; `tilechk` `0 / 1,110`; `darkink` `14/14` states `0` FAIL / `0` low; clip/wrap/under-11px/sideways `0`.

## Decisions (2026-12-22, Game Day 2-decimal points & score cells; brief SC-1; Nicklaus approved Pass 2 mock)

- **Where:** `retro/theme.css` (Game Day score cells: kept `44px` columns, main figure `18 → 14px` with `--fxi`, `.fs5 → .fs6` at `11.5px` with `--fxe`, moved `text-indent` from `.cr.lu .cv .fs` onto `.cr.lu .cv .fs .fsv` for both base and Game Day rules, added `.fs6` `.fpj` `12 → 11px` with `--fxk` indent, added `html.retro .mcr.ltot.lsb>em{padding:0 calc(8px + .05em) 0 8px}`, and added `@container (max-width:460px)` / `(max-width:410px)` slate header overrides beating `[data-sw]` and `padding-inline:16px!important`), `retro/theme.js` (item 3: `fig()` reads `.fsv` first with text-node fallback, `length > 4` / `fs5` → `length > 5` / `fs6`, added `['--fxk','400 11px']` to `probe()`), `retro/template.html` (`.mu .row` score track `3.5 → 3.8em` on both phone and desktop, moved `font-size:.78em` from `.hd` onto `.hd>span` so header grid tracks match `.rowt`, Scoreboard / Forecast / Ticker `f1 → f2`), plus shared `pipeline/` 2-decimal conversion (`mu_build.py` `_r2` + `<b class="fsv">` + `_lus()`, `live.js` `r2`/`f2` + `<b class="fsv">` + `.fs6` toggle, `po_build.py`, `po_cols.py`, `psheet.js`, `bets_build.py`, `new_tail.js` line 52, `readability.css` container queries & `≥1100px` picker `.g4`).
- **Why Pass 2 changed Pass 1:**
  1. Wrapping the main score text in `<b class="fsv">` (`display:block`) made `text-indent` apply to a real flex item instead of `.fs`'s bare anonymous text node, eliminating the `1.00px` right shadow shift (Rule 11 `≤ 0.5px`).
  2. Under `.fs6` (`11.5px` primary score), `.fpj` stayed `12px` in Pass 1 (taller than the primary figure); stepping `.fs6` `.fpj` to `11px` (`--fxk`) restored hierarchy on the 11px floor.
  3. Container queries on `.lus{container-type:inline-size}` fixed Pass 1 `956L` Points band overflow (`−19.78px`) and `360P` Slate `Running total` clipping (`−1.61px`) / `Needs over proj` tight gap (`11.89px`), with sticky `.ltot.stk` verified pinning cleanly in both Chromium and WebKit.
  4. Desktop `≥ 1100px` `.g4` tightening lifted narrow left-rail picker `minAvGap` from `8.00px` to `13.48px` (including Side Game triple-avatar).
  5. Moving `.hd`'s `font-size:.78em` onto `.hd>span` in `retro/template.html` aligned `PTS`/`WIN`/`W-L`/`PF` headers `0.00px` with row data (previously `em` grid tracks scaled by `0.78×`).
- **Checks (Retro Pass 2, Chromium 402P@3× & WebKit 472px@3×, real fonts):**
  - **Score cells (`44px`, 42px inner width):**
    - Normal 5-char (`14px`, W14): Chromium `.fdf` `L/R 4.00/4.00 (asym 0.00)`, main `.fsv` `4.33–4.67 / 4.33–4.67 (maxAsym 0.00)`, `.fpj` (`12px`) `5.67–6.00 (maxAsym 0.33)`, `T/B 5.67/8.00`; WebKit `.fdf` `4.67/4.67 (maxAsym 0.33)`, main `.fsv` `4.00 / 4.00–4.33 (maxAsym 0.33)`, `.fpj` `5.33 / 5.33–5.67 (maxAsym 0.33)`, `T/B 6.00/7.67`.
    - Rare 6-char `.fs6` (`100.00` / `-10.40` @ `11.5px`, `.fpj` @ `11px`, auto-triggered via `MutationObserver`): Chromium `100.00` `4.00/4.33 (asym 0.33)`, `-10.40` `4.00/4.00 (asym 0.00)`, `.fpj` `6.00/6.33 (asym 0.33)`; WebKit `100.00` `4.33/4.33 (asym 0.00)`, `-10.40` `4.00/4.00 (asym 0.00)`, `.fdf` `4.67/4.67 (0.00)`, `.fpj` `6.67/6.67 (0.00)`.
  - **Points band & Slate headers:** `956L` Points band `edgeL/R 46.56/34.77px`, `emOff −0.30px`; `402P` `48.41/34.81px`; `360P` `40.38/28.58px`; sticky `.stk` `ov=false`, `edgeL/R ≥ 53.53px` (Chromium & WebKit). Slate `360P` `0` overflows, `minEdge +17.22px` (`+11.97px` on synthetic worst-case `199.99 (199.99) +39.99` both sides), `Needs over proj` `12.91px`.
  - **DynastyCast loop (`360/402/440/1280`):** Scoreboard `PTS`/`WIN` and Standings `W-L`/`PF` header-to-row right-edge diff **`0.00px`** at all 4 sizes; `.mu .row 3.8em` `0` overflows (`min nmToSc 26.42px` @ `360`); settled ticker `Ram Rod 148.75 · Homer's 132.40` unclipped (`223.08 / 282.64px` @ `402`); report-only `s.pf` `1999.99` @ `4.2em` fits `360` (`57.97 / 60.47px`, `wlToPf 10.41px`).
  - **Regression checks:** `tilechk` `0` across all 9 widths; `needs-check` `0 off` (Matchups 510, Playoffs 737); `live-panel check` `0 off`; `0` stray 1-dec Game Day figures; `0px` doc overflow; `luFit` `0` changes vs `main`.

## Decisions (2026-12-22, Front Office & Lab 2-decimal fantasy points; brief SC-2; Nicklaus approved Pass 2 mock)

- **Where:** `retro/template.html` (DynastyCast Standings `s.pf` and Almanac `A.pf[0]` / `A.pa[0]` `f1 → f2`; removed unused `f1`; existing `4.2em` phone / `4.6em` desktop PF track kept unchanged after verifying `1999.99` worst-case fit), plus shared `pipeline/` 2-decimal conversion and column/spacing rules (`new_tail.js`, `ro_build.py`, `pl_build.py`, `wire_build.py`, `lb_build.py`, `pos/build_pos.py`, `cmp_build.py`, `sx_build.py`, `th_build.py`, `assess.py`, `statline.py`, `po_sched.py`, `draft_build.py`, `readability.css`). No `retro/theme.css` or `retro/theme.js` changes were required.
- **Why Pass 2 changed Pass 1 (Retro & shared):**
  1. Compare › Players `.pane-cm .cr:not(.cbp)` `46 → 50px` (`≤400px`: `44 → 46px`) with `6px` center padding (`4px ≤400px`) eliminated Pass 1's `1px` Martian Mono overflow on `.cv.b` (`295.04`, `sw=47/cw=46`) and opened the center glyph gap from `9.8px` to `15.0px` (`0` overflow on synthetic `388.88`, normal & swapped A/B).
  2. Stats › TD reliance removed thousands commas (`:,.2f → :.2f`, matching Standings/Team Hub/DynastyCast `1936.12`) and widened `TD pts`/`Non-TD` `60/60 → 64/66px`, lifting the `552.00 → 1384.12` glyph gap from `8.4px` to `21.6px`.
  3. Standings `Dropped pts /wk` `.dps .dpd .dpg` `column-gap:9 → 14px` (`12px ≤430px`, `8px ≤400px`) improved 2-decimal scan separation without wrapping `.dso` under Settled or simulated 4-col `SIM` (`44.4px` Ch / `38.2px` WK gap at `360P`, `87.4px` / `81.2px` at `402P`).
  4. The Wire `.wv.wpj small` `margin-left:2 → 4px` and phone `wpj` `62 → 64px` (`≤380`: `60 → 62px`) opened the `17.59 → PTS` unit gap (`2.0 → 4.0px`; `18.2px` to `FPTS`).
  5. Team Hub Remaining Schedule `.sosm.tqgrid .hav` `38 → 44px` lifted Martian Mono synthetic `138.99` slack from `+0.2px` to `+6.2px` (`37.8px` in `44px`, matching Stats `.sosm`).
  6. Playoffs › Schedule `.psa` `clamp(17px,24cqw,27px) → clamp(15px,21cqw,25px)` (`≤380`: `14.5px`) + `.psg.cnm` `column-gap:7 → 5px` / `padding-left:9 → 7px` eliminated Pass 1's `360P` synthetic `+12.88` overflow (`−1.9px → +7.5px` at `360P`; `+1.8 → +11.2px` at `402P`, `15.12–17.43px` well above `11px` floor).
  7. Desktop `dtab` `1100–1239px` `th[data-k="ef"]{padding-left:7px!important}` lifted `LUCK → TOT EFF` header separation under simulated 4-col `SIM` from `7.7/6.0px` to `11.6/10.0px` (Chromium) and `11.5/10.0px` (WebKit) with `dtOvf = 0`, `docOvf = 0`.
- **Checks (Retro Pass 2, real fonts, Chromium + WebKit):**
  - **Built HTML `.1f` audit:** `0` missed fantasy-point figures across `site/index.html`, all 50 `site/p/*.html` chunks, `new_tail.js`, and `site/retro/index.html` (all kept-unchanged exceptions preserved).
  - **Regression gates:** `tilechk` `0` violations across `360P`/`402P`/`440P`/`874L`/`956L`/`360`/`402`/`440`/`1440` (Retro & Classic, Dumb & Nerd); `sbFit` `0` new `.sbx` flips vs `main` (`360P=10`, `402P/440P/874L=0`, Chromium & WebKit); `dtab` `dtOvf = 0` & `docOvf = 0` at `1100`/`1120`/`1240`/`1440` (Settled & 4-col `SIM`, Chromium & WebKit); Players `.pst` `0.0px` right-edge alignment; Rosters `.rcol`/`.rr2` `0.0px` alignment; `0` clips / `0` wraps / `0` doc overflow across all 34 Retro views.
  - **DynastyCast (`360/402/440/1280`, Chromium & WebKit):** worst-case synthetic `1999.99` fits `4.2em` phone (`360`: `58.0 / 60.5px` Ch, `55.4 / 60.5px` WK, `wlToPf 10.4–13.0px`; `402`: `64.4 / 67.5px` Ch, `61.9 / 67.5px` WK, `wlToPf 12.0–14.5px`) and `4.6em` desktop (`1280`: `108.9 / 132.5px`, `slack +23.5px`), `maxNmOvf = 0`; Almanac `1936.12` / `1642.00` `0` overflow.

## Decisions (2026-12-22, Player Sheet Weeks 1–17, RK column & unified DVP; brief PS-6; Nicklaus approved Pass 2 mock)

- **Where:** `retro/theme.css` Player sheet block (added `html.retro .plgx .plgg th>span{box-shadow:inset 0 -1px 0 var(--blue)}` reusing Retro's documented `--blue` inner rule on `--blue-3` strips; removed redundant `html.retro .plgx .plgt{color:var(--label)}` now owned by shared `paper_build.py`; zero `.plgrk` overrides needed — Retro inherits PART 4 `.ch` `rgba(0,0,0,.45)` fill, `--win`/`--peri-lt`/`--loss` ink, `2px` radius, and `theme.js` item 4 `--ix` optical centring), plus shared `pipeline/` changes (`nflx.py` unified `scoring()`/`fpts()`/`dvp()`, `po_sched.py`, `psheet_build.py` `v: 3` through Week 17, `psheet.js` `RK` column + `stFit()` dynamic `data-s`/`data-last`/super-header alignment/capped `PTS` slack/`360P` `DROP`, `paper_build.py`).
- **Why Pass 2 changed Pass 1 (Retro & shared):**
  1. `GAME LOG` strip gained `RK · 1 EASIEST · 32 TOUGHEST` legend (`.plq`, `165.25px` gap at `360P`, `214.25px` at `402P`) and a `2px --frame` bottom border (`.plpg>.plh{position:relative;z-index:3;height:34px}`) matching `SEASON`, anchoring the head band's vertical `--frame` separators.
  2. Sticky `thead` gained `1px --frame` bottom rule (`.plgh th`) and a `1px` top overhang on `thead tr:first-child>th:first-child::after` (`top:-1px; height:calc(var(--plbz) + 1px)`) sealing the subpixel hairline bleed of scrolled rows above pinned `thead` at 3× (`topOff = 0.000px`, `seam = 0.000px` in Chromium & WebKit).
  3. Vertical column-group separators now break across `.ps-b` `BYE` rows as well as `.plgm` (`DNP`/upcoming) rows (`sepInBye = 0`, `sepInPlgm = 0`).
  4. Super-header `.plgg th>span` padding aligns flush to the first visible column's leftmost ink (`0.00px` bleed past the separator; `cOff = −0.27..−0.39px` Retro) with `html.retro .plgx .plgg th>span{box-shadow:inset 0 -1px 0 var(--blue)}` restoring the visible underline on `--blue-3` (where `--line` equals `--blue-3`).
  5. Capping `PTS` extra slack at `4px` closed the `~55px` `RK → PTS` chasm on `K` (and `DEF`/`WR`), bringing every position to `12.38–14.38px` (`12.00–14.00px` to `DNP`/kickoff) at `402P`/`1440`.
  6. Checking `m[2] > box` below `760px` with dynamic `syncS(k)` (`data-s`, `data-last` `16px` right margin, `.plgg` colspans, and 1-col survivor collapse promoting solo QB `rush_yd` to `"Rush Yd"`) gave `360P` RB (`drop = 1`, `ATT→YD 10.83px`, `sep ≥ 13.83px`) and QB (`drop = 1`, `C-A YD TD INT | RUSH YD`, `sep ≥ 12.64px`) clean breathing room while keeping `drop = 0` at `402P / 440P / 922 / 1440`.
  7. Added `2px --frame` row boundary above the first upcoming week (`.ps-fut`, `w > wl`) and unified `.plgt` on `--label` (`8.46:1` odd / `10.71:1` even Retro).
- **Checks (Retro Pass 2, real fonts, Chromium `360P / 402P / 440P / 922 / 1440` & WebKit `472@3×`):**
  - **`.plgrk` chip contrast & centring (3× element crops):** `.g` `11.79:1` odd / `13.04:1` even; neutral `8.73:1` / `9.66:1`; `.b` `8.60:1` / `9.52:1`; WebKit `472@3×` `dLR = 0..+1` dev px (`5.33–8.67px` L/R), `dTB = +1..+2` dev px (`4.67–5.33px` T/B), `TH 'RK'` `dX = −0.13 CSS px` (`−0.4 dev px`), row `chipBoxY − ptsInkY = −0.33px` WK / `+0.33px` Ch; `0` `[data-oh]`.
  - **Layout & parity:** `0` overflow / clip / wrap / under-11px across all 6 positions × 5 widths; `drop = 0` at `≥ 402P` (`min 407.70 ≤ 424.00` RB at `1440`); `sep ≥ 12.64px` everywhere; Playoffs › Schedule vs Player Sheet Wks 15–17 `450 / 450` (`0` mismatches); `SEASON` strip `0 / 805` diffs; `tilechk` `0` violations across all 9 widths.

## Decisions (2026-12-22, Playoffs › Schedule; brief PO-S1; Nicklaus approved Option 1 — Soft Outlined Tiles + Side-by-Side Desktop)

- **Where:** `pipeline/po_sched.py` (shared 1-for-1 across BBP & YILM) + `retro/theme.css` PO-S1 block (`html.retro .pane-po ...`; zero changes to `.cr.lu:not(.psr)` Matchups / Playoffs lineups / Compare, zero changes to `readability.css`).
- **What changed (old → new):**
  1. **Framed `STARTERS` & `BENCH` cards (`.psblk`):** Replaced flat unframed schedule rows with framed Retro panels (`2px solid var(--black)`, `--r-panel`, `--sh-hard`, dark `--blue-3` recessed tray), each headed by a `34px` `--blue-3` + grain title strip (`STARTERS` / `BENCH` + `{n} players` / `{n} players · Wk 15 bye` on both cards) and a `26px` cool `GAME LOG`-style column bar (`.psr.psh`, `--peri-lt` `7.81:1` on `--blue-3`, `RK | PLAYER` split `0.00px` aligned to `.pq` center / name left edge, `WK 15–17` `0.00px` aligned to inner tile ink, solid `BYE` pill `--black` on `--peri-lt` `12.35:1`).
  2. **Raised Zebra Scoreboard Tiles + Option 1 Soft Optimal Outline (no star):** Retired `<svg class="pst8">` stars. Active playable weeks render as raised zebra-matched tiles (`--blue` odd / `--blue-2` even + `--gcg`, `1px solid var(--black)`, `2px` radius, symmetric `--sh-1` shadow in `3px` clear `--blue-3` tray channels) containing 3 opponent-first rows: (1) optically centered `vs`/`at` (`-0.25/-0.04px` Chromium, `+0.26/+0.09px` WebKit) + wider opponent logo (`21×17` `360P` / `23×18` `402P` / `24×19` desktop); (2) dark DVP rank chip (`rgba(0,0,0,.45)`, `--win`/`--peri-lt`/`--loss`) + semantic `±X.XX` delta (`11.5px` `360P`, `12.5px` `402P+`); (3) `11px` (`11.5px` desktop) kickoff. Optimal starters (`.psg.psopt:not(.psy)`) carry a calm `1px` inner outline (`inset 0 0 0 1px var(--peri-lt), var(--sh-1)` — `4.80:1` on `--blue`, `6.19:1` on `--blue-2`).
  3. **3-State Week 15 BYE (`.psg.psy`):** Top-2 seed Week 15 BYE cells sit flat/recessed directly on the `--blue-3` tray (`border: 0`, `box-shadow: none`), with full-contrast monochrome `--peri-lt` text (`7.81:1` / chip `10.23:1`, `opacity: 1`) and logo-only muting (`.psg.psy .nfl.opp { opacity: .42 }`).
  4. **Player rail, dropdown & unboxed legend:** Removed player ages (keeping wider NFL mark + `Q`/`O` badge; `.pq .pqi` `gap: 5px` clears `Q`'s descender tail inside `.psblk` only); hid empty `.dd-s summary .ddk:empty` + `padding-left: 12px` (`13px` dropdown indent); unboxed `.pskey` directly on `.pox` (`--blue`), pairing `[1] Easiest [32] Toughest` with a `16×12px` `.pssw` outlined tile swatch (`Optimal starter`) and keeping `±pts/gm vs pos avg · Wks 1–15` grouped with middot.
  5. **Compact Desktop (`STARTERS | BENCH` Side-by-Side):** Eliminated stretched 350px desktop cells — intermediate widths (`700–1099px`) cap at `560px` centered; wide desktop (`≥ 1100px`) caps at `1040px` centered with a 2-column side-by-side `STARTERS | BENCH` grid (`511 | 18 | 511px`, `154px` player + `3 × 113px` compact 3-line tiles), cohesive `20px`-gap toolbar (dropdown `320px` + `RANK [Pts | / Gm]`), and single-row legend.
- **Why four passes shaped the final design:** Pass 1 tested Framed Matrix (A) vs Matchup Tiles (B); blind critique + Pass 2 refined headers, `vs`/`at` optical centering, zebra BYE, and raised tiles; Nicklaus picked Variant B, requested non-stretched side-by-side desktop and a non-star optimal highlight; Pass 3 compared 3-Tier Elevation Split vs All-Raised + White Ring; Pass 3 blind critique rejected 3-tier elevation (broken zebra rhythm) and led to Pass 4's calm `--peri-lt` inner frame, 3-state muted-logo BYE, and compact `1040px` desktop workspace, which Nicklaus approved over the yellow star baseline.
- **Checks (BBP Retro + YILM Classic, real fonts, Chromium + WebKit `472@3×`):**
  - **All-team sweeps (`10` BBP + `12` YILM teams across `360P / 402P / 440P / 900 / 1100 / 1440` + WebKit):** `minFs = 11.0px`, `0` overflows / wraps / clips, `wkEqual = true`, `starDomCount = 0`, `rkCenterDiff = 0.00px`, `playerLeftDiff = 0.00px`, `wkHeadLeftDiffs = [0, 0, 0]`, `360P` kickoff slack `18.2px` content / `22.2px` border (BBP) & `9.0px` / `13.0px` (YILM).
  - **WCAG contrast (`0` fails):** BBP Retro `26 / 26` pass (`min 4.73:1`, solid `BYE` `12.35:1`, BYE text `7.81:1` / chip `10.23:1`); YILM Classic `25 / 25` pass (`min 4.73:1`, quiet outlined `BYE` `8.95:1`, BYE text `8.95:1` on `--pg` / chip `9.98:1`, `--label` outline `6.79/8.78:1`).
  - **Regression & functional:** `tools/tilechk.py` `TOTAL 0 violations (tolerance 0.05px)` across all 9 widths on both BBP & YILM (`2,386` tiles); `.cr.lu:not(.psr)` box-diff `0` moved boxes (`maxDeltaPx = 0.000`) across Matchups / Playoffs Bracket / Playoffs Matchup builder on both sites; Rank toggle, dropdown stacking, and `[data-ps]` player sheet all pass.

## Decisions (2026-12-22, Playoffs › Schedule IR & Taxi; brief PO-S2; Nicklaus approved Retro Pass 2 & YILM Classic Pass 2)

- **Where:** `pipeline/po_sched.py` & `pipeline/po_build.py` (shared 1-for-1 across BBP & YILM) + `retro/theme.css` PO-S2 additions (zero `readability.css` edits, zero new tokens).
- **What changed (old → new):**
  1. **Injured reserve & Taxi squad cards (`.psblk.psheld`):** Sourced via `fut_lu.held(t, w, 'IR'|'TX')` with `MB._xg()` schedule fallback so every held player shows real Weeks 15–17 NFL matchups (`0` `TBD`, `0` repeated Week 15 opponents). Empty groups are omitted; IR and Taxi rows never receive `.psopt` optimal-starter outlines (`allow_opt=False`); top-2 seed Week 15 BYE styling (`.psy` header pill, recessed tray, muted logos) applies identically.
  2. **Held-vs-active hierarchy (Pass 2 after blind critiques):** Held card titles step down from `--white` (`13.28:1`) to `--peri-lt` (`7.81:1` on `--blue-3`; Classic `--text-dim` `7.68:1` on `--row-divider`); right-side meta reads `{n} player(s) · Not eligible` (dropping redundant `· Wk 15 bye` since `WK 15 [BYE]` sits directly below); a wider playable-to-held break (`24px` phones / `26px` desktop vs `16px` / `18px` between `INJURED RESERVE` and `TAXI SQUAD`) separates active Bench from held cards.
  3. **Right-column desktop stack (`.pscol`) & `360P` badge clearance:** Wrapped `Bench` → `Injured reserve` → `Taxi squad` inside `.pscol` so they stack under `Starters` on phones (`< 1100px`) and in the right `511px` desktop column (`≥ 1100px`) beside `Starters`. Bumped Retro `@media(max-width:440px)` `.cn` right padding `4px → 6px` (matching Classic PO-S1 Pass 2) so long names with `Q`/`IR` tags (`Stribling IR`, `Claiborne IR`, `Hockenson Q`) hold `≥ 6.05px` inner clearance to the Week 15 rail at `360P`.
- **Checks (BBP Retro + YILM Classic, real fonts, Chromium + WebKit `472@3×`):** All 10 BBP teams (`22` IR, `28` Taxi = `150` week cells) & 12 YILM teams (`8` IR, `0` Taxi) verified across `360P / 402P / 440P / 900 / 1100 / 1440` + WebKit `472@3×`: `minFs = 11.0px`, `0` overflows/wraps/clips, `0` `.psopt` on held cards, `rkCenterDiff = 0.000px`, `0` contrast fails (`min 4.73:1` Retro, `4.52:1` YILM; held title `7.81:1` Retro / `7.68:1` Classic), `tilechk` `0` violations across all 9 widths on both trackers, `.cr.lu:not(.psr)` `0` moved boxes (`maxDeltaPx = 0.000`).

## Decisions (2026-12-23, Playoffs › Schedule Optimal Starter Full-Tile Shade; brief PO-S3; Nicklaus approved Option E1 — Deep Broadcast Teal & YILM Classic Pass 2)

- **Where:** `pipeline/po_sched.py` (shared 1-for-1 across BBP & YILM) + `retro/theme.css` (`html.retro:root` & `html.retro .pane-po :is(.pskey,.psblk)` new single-job tokens `--opt-bg:#155161` / `--opt-bd:#72e6ec`, `.pskey .pssw` `18×13px` filled swatch, `.psblk>.cr.lu.psr:not(.psh)>.psg.psopt:not(.psy)` full-tile fill + `--gcg`, and crisp opaque `--blue-3` + `1px rgba(0,0,0,.55)` rim on `.psg.psopt:not(.psy) .psv .psk2`). Zero `readability.css` edits.
- **What changed (old → new):**
  1. **Full-tile Deep Broadcast Teal optimal starters:** Replaced PO-S1's `--peri-lt` outline-only highlight with uniform Deep Broadcast Teal (`--opt-bg #155161` + `--gcg`) and a crisp `1px` bright aqua inner rim (`--opt-bd #72e6ec`, `5.98:1` on `--opt-bg`) across both odd and even optimal tiles, keeping `--blue`/`--blue-2` zebra shading untouched on non-optimal tiles and Week 15 BYE cells flat/recessed on `--blue-3`.
  2. **Crisp optimal rank pills & filled legend swatch:** Switched `.psk2` rank pills inside optimal tiles from `rgba(0,0,0,.45)` to opaque `var(--blue-3)` with a `1px rgba(0,0,0,.55)` inner edge (`7.70–10.55:1`) so pills read cleanly on teal; enlarged `.pskey .pssw` from `16×12px` to `18×13px` (`14×9px` inner teal core) to match YILM Classic Pass 2.
  3. **Bench `TBD` opponent fix:** Made `p = MB._xg(p)` unconditional in `po_sched.py` so Bench players without Sleeper projections (e.g. BBP Bench TE Johnson) show real Weeks 16–17 opponents instead of `TBD`.
- **Why this shade won:** Explored 3 initial directions (Purple, Royal Blue, Gold), 2 subtle oranges (Sunset, Burnt), and 2 jewel tones (Deep Broadcast Teal E1 vs Calmer Midnight Indigo E2) with full-tier blind critiques on each pass; Nicklaus approved Option E1 — Deep Broadcast Teal (distinct from cobalt rows, crisp next to pastel position badges, and harmonizing with YILM Classic's Deep Ocean Teal `#0e4d4f` / `#62dedc`).
- **Checks (BBP Retro + YILM Classic, real fonts, Chromium + WebKit `472@3×`):** All 10 BBP & 12 YILM teams verified across `360P / 402P / 440P / 900 / 1100 / 1440` + WebKit `472@3×`: `0` contrast fails across `1,006` Retro text nodes (`min 5.11:1` flat / `5.58:1` grain median on `--loss`, `5.19:1` `--peri-lt`, `7.01:1` `--win`, `7.70–10.55:1` opaque `.psk2`) and all YILM nodes (`min 5.00:1` `--loss-txt`, `5.15:1` `--win`, `7.08:1` `--label` `.pst`, `9.92–14.04:1` `.psk2`), `minFs = 11.0px`, `0` overflows/wraps/clips, `0` `.psopt` on IR/Taxi, `0` `TBD`, `tilechk` `0` violations across `2,220` BBP tiles and all YILM widths.

## Decisions (2026-12-23, Playoffs › Schedule Roster | Optimal Toggle & Slot Grid; brief PO-S4; Nicklaus approved Retro Pass 2 & YILM Classic Pass 2)

- **Where:** `pipeline/po_sched.py` & `pipeline/po_build.py` (shared 1-for-1 across BBP & YILM) + `retro/theme.css` PO-S4 block (`.psctl`, `.psoptv`, `.psor`, `.pssl`, `.psot`, `.pschg`, `.pssw-c`, `.pspos`, `560px` desktop Optimal cap). Zero `readability.css` / `new_tail.js` / `theme.js` edits, zero new tokens.
- **What changed (old → new):**
  1. **`View [Roster | Optimal]` toggle (`.psk`):** Added collision-free `name="psmode"` radios (`#psmd-r` / `#psmd-o`) in `.psctl` (`0.00px` toolbar jump across all widths, `Rank` hidden in Optimal, `11px` `.lt` floor), keeping Roster's `1040px` 2-col desktop grid (`.psvr`) untouched while switching to a centered `560px` Optimal card (`.psvo` / `.psblk.psoptv`, `42px` rail + `3 × 169px` equal week cols, dropdown/legend/card edges flush at `0.00px`).
  2. **Optimal slot grid & 2-pass slot locking:** Exact 2-decimal weekly `PROJ` totals (`.pstotv`) above color-coded position rail tiles (`.pssl`, `FLX` lifted from `--blue-3` to `--peri` / `--black` `8.28:1`, `SFLX` `--peri-lt` / `--black` `12.35:1` for parity). 3-row zebra tiles (`.psot.cnm`): own NFL team logo (`18×15px` base, `16×14px` `≤440px`, `19×16px` `≥1100px`) + clickable `data-ps` surname + `.inj`; `vs`/`at` + opponent logo + `tileFit`-guarded `.psk2` + quiet dark-well outlined `.pspos` (`8.05–9.28:1` on odd/even); white projected pts (`8.56–11.17:1`, `–` for `pj <= 0` like IR Stevens Wks 16–17) + kickoff. `WK 15 BYE` column stays flat/recessed on `--blue-3`. `_stabilize()` uses a 2-pass lock (all returning players first, dedicated non-flex slots only fallback) preventing unnecessary `RB2`/`WR2` ↔ `FLX` criss-crosses, paired with PO-S1's soft outlined rim (`.pschg`, `--peri-lt`) and 2-line `DVP rank pts allowed · Wks 1–15` + `New vs prior wk` legend.
- **Checks (BBP Retro + YILM Classic, real fonts, Chromium + WebKit `360P`/`402P`):** All 10 BBP & 12 YILM teams verified across `360P / 402P / 440P / 900 / 1100 / 1440` + WebKit `360P` (`423@3×`) & `402P` (`472@3×`): `minFs = 11.0px`, `0` overflows/wraps/clips/`TBD`/`sumErrors`, `0` `tileFit`-touched `.psk2`, `0.00px` toolbar jump & `1440px` flush axes, Player Sheet click tested, `tilechk` `0` violations across all 9 widths on both trackers.

## Decisions (2026-12-23, Sitewide Desktop Cap-or-Pair — Wave 1; brief DT-W1; Nicklaus approved Retro Pass 2)

- **Where:** `pipeline/mu_build.py`, `pipeline/new_head.html`, `pipeline/readability.css` (`html:not(.retro)` Classic parity), and `retro/theme.css` (`html.retro` Wave 1 + `1100–1199.98px` `.lctl` blocks). Strictly `@media (min-width:1100px)` (`0` changes below `1100px`); zero new tokens, zero `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **Matchups 3-col parity & `1100px` `.lctl` compact rule:** past regular/playoff `.hwp` (incl. `.byem`) and future `.fwp` join the `>= 1100px` `.mup` grid (`350px | 545.22px | 340.78px` at `1440`, `|lus.top - mcard.top| = 0.00px`, plain-zebra container query active at `1100/1240px`); `.mup>.mcard{margin-top:0!important}` drops `:not([class*="hwp"])`. Pass 2 (`1100–1199.98px` only) tightens `.mup .lus>.msh.lsh+.lctl` (`padding-inline:16px -> 10px`, `column-gap:7px -> 5px`, `.pseg label` `padding-inline:8px -> 5px` / `12.5px -> 11.5px`, Classic `.lt` `letter-spacing:.1em -> .06em`) eliminating `+4.6px` Classic overflow and `7.4px` Retro right-padding overshoot while leaving `1200px+`, `< 1100px`, and Playoffs untouched.
  2. **Retro centered desktop caps (header / timeline / nav stay anchored at `1320px` inner):** Leaderboards `.pane-lb` full -> `592px` (`[9, 6]` rows, `row-gap:9px`, Pass 2 `label height:33px` -> `fx=0.000, fy=0.000` in Chr & WK); Players `.pane-pl` full -> `688px` (`6 × 108px + 5 × 8px` equal keys; Pass 2/2b `.plx .own{padding:.22em .22em .22em 0;margin:-.22em -.22em -.22em 0}` fixes bottom descenders + ~1.6px right `'w'` shadow clip on `Murphy's Law`, `0.00px` row-height change); The Wire `.pane-wr` full -> `872px` (`8 × 102px + 7 × 8px`, `|.wqw.right - RB.right| = 0.00px`); Compare `.pane-cm` full -> `860px` (`8` keys `97/98px`, Scoring SVG `840×400.88px`); Paper Trail `.pane-pt` Picks `1040px` (`1020px` at `1100px`) / Players `760px` (Pass 2 grid-row merged 1-row toolbar: `.ptsw` `320px` + `.ptyb` `dTop=0.00px` or `.ptqw` `424px` with `34px` `.ptq` & `16px` gap; keeps `ptxFit()`/`pt(V)` `offsetParent !== null`).
  3. **Compact `GLOSSARY` bar & nested `.key` (Pass 2):** `.glw` `width:fit-content;margin-inline:auto` on `.pane-lb`/`.pane-pl`/`.pane-cm`, `.pane-pl .glw` `margin-top:38px`, `.key` `margin-top:34px` (unified `12px` purple ground above and below `.glw`; full-width flush `.key` `dOuterL/R=0.00px`); nested `:is(.wrx,.ptx) .key` styled as a recessed `--blue-3` + `2px solid var(--black)` inner box (`dL/dR=0.00px`, `7.81:1` / `13.28:1`).
  4. **BBP Classic parity (`pipeline/readability.css`, `html:not(.retro)`):** Leaderboards `608px` (`[9, 6]`, `row-gap:10px`, `fx=0, fy=0`), Players `688px` + `.own` fix, The Wire `872px` (`|.wqw.right - RB.right| = 0.00px`), Compare `860px` (`[98]*8`), Paper Trail `:has(>.ptsw)` 1-row toolbar (`1040px`/`760px`), compact centered `.glw`, and `:is(.plx .lbc.plc,.wrx .wpf)` `border-radius:var(--r-panel)`.
- **Checks (BBP Retro + BBP Classic, real fonts, Chromium + WebKit):** `1100/1240/1440/1920` Chr + `1100/1440` WK: `docOvf=0`, `0` clips/wraps on Wave 1 panels, `0` `.own` clips across 200 QB/RB/WR/TE rows per engine (Chr & WK), `1100px` `.lctl` `0px` overflow (`sw=cw=357`, `maxKidPastBorderR=-10px`, `minFs=11.0px`, `ORDER → LINEUP` / `STATS → RANK` ink gaps `71.41/82.30px` Chr & `72.82/83.27px` WK Retro, `49.33/59.66px` Chr & `57.34/67.22px` WK Classic), `0` moved boxes vs `1a8565f` at `1440` and `360P/402P/440P` across all 10 tabs (Retro & Classic), `tilechk` `0` violations across all 9 widths on both Retro and Classic; YILM Classic verified separately in Pass 2.

## Decisions (2026-12-24, Sitewide Desktop Companion Pairings — Wave 2; brief DT-W2; Nicklaus approved Retro Pass 2 & Classic Pass 2)

- **Where:** `pipeline/th_build.py`, `pipeline/readability.css` (`html:not(.retro)` Classic parity), and `retro/theme.css` (`html.retro` Wave 2 + Draft `1100px` breakpoint updates). Strictly `@media (min-width:1100px)` (`0` changes below `1100px`); zero new colour tokens, zero `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **Rosters (`.pane-ro`):** Centered `1080px` panel (`1020px` at `1100px`), single-row left-aligned `.rctl` (`COLORS | ORDER | SORT | FILTER`, `0.00px` Position ↔ Points jump), `minmax(0, 1.20fr) minmax(0, 1fr)` (`24px` gap) Roster + sticky Team Assessment `.ras` (`min-height: 840px`, `top: calc(var(--tnh, 102.58px) + 16px)`), compact centered `.glw` (`margin-top: 36px`), and flush `.pane-ro .key` (`width: calc(100% + 4px); margin-inline: -2px; margin-top: 34px` matching `.rox`'s `12px` plate+border for `0.00px` outer flushness and `12.0px` clear purple ground).
  2. **Team Hub › Data (`.tqdv`, `1320px`):** Horizontal `.tqhero` bar (`min-width: 340px` / `420px`), 4×2 `.tqkg.tq-kpi`, and stretched 2-column framed `.tqsec` cards (`--blue-2` + `--gcg` body, `2px solid var(--black)`, `4px` corner, `--sh-hard`, `--blue-3` + `--gcg` `.sxh.tqh` strip, softer `1px` shadowless inner tiles) paired by topic & height (`Current Form` docked `| Points Per Start`, full `Weekly Score Rank`, `Every-Week H2H | Record With Each Team's Schedule` with `2px` `--blue-3` vertical center divider, `Star Dependence | Production by Age`, full `TD Reliance`, 4-tile stretched `Dropped Points` `48px` bars `| Home / Road`, `Perfect-Lineup | Median Splits`, `Margins | Season Highs Faced`, in-season full `Remaining Schedule` & `Bye Exposure`, `Prime-Time Sweat | Franchise Records`), inline spacing fixes under Retro `word-spacing: -.22em` (`.tqr+.tqkn`, `.tqcg .fma b`, `.tqstb .stt b`/`.tqr`), and `11px` floor on `.tqcg .wl`, `.tqdp .ch.tqdr`, `.trm small`.
  3. **Team Hub › Trends & Glossary:** Single-row sticky `.tqsk` (`top: var(--tnh, 102.58px)`) pairing 14 week keys left + single-framed `436px` `.trc` right (`.trd` outer border/padding/bg stripped, `.trc margin: 0`), `16px` `.tcs` gap, `0.00px` aligned paired chart SVG baselines (`.tch` flex column + `.tsvg { margin-top: auto }`), and compact centered `.pane-th .glw` (`margin-top: 38px`) + flush `.pane-th .key` (`calc(100% + 8px); margin-inline: -4px; margin-top: 34px`).
  4. **Team Hub › Draft (`1100px` breakpoint):** Lowered 4-column rookie desktop grid from `1366px → 1100px` in `pipeline/th_build.py` and `retro/theme.css`, with medium-desktop compaction (`1240–1365.98px`: `108px` year col; `1100–1239.98px`: `90px` year col, `--fl: 9px`, `--fr: 6px/8px`, `4px` left rule, `.tqfk column-gap: 6px`, `.tqfn margin-right: 0`) so `Jacory Croskey-Merritt` displays unabbreviated at `1100px` (`+5.1px` spare in Retro, `abbrs = []` in Chromium & WebKit) while Classic `"4 ON ROSTER"` stays single-line (`+2.8px` spare).
  5. **BBP Classic parity (`pipeline/readability.css`, `html:not(.retro)`):** Matches YILM Classic (`--deck` card / `--ink` strip & recessed tiles, `.tqwl.l` `var(--loss-txt, #ffa1ae)` `7.55:1`, cleared empty `AVG` cell, tight `Current Form` `6px` gap & `38px` `Dropped Points` mini bars, `436px` `1100px` / `480px` `1240px+` Trends `.trc`).
- **Checks (BBP Retro + BBP Classic, real fonts, Chromium + WebKit):** All 10 teams across `1100/1240/1440/1920` Chr + `1100/1440` WK: `0` dark-ink/contrast fails (`min_cr >= 4.66:1` Retro, `.tqwl.l` `7.55:1` Classic), `0` Draft abbrs at `1100px` (Chr & WK), `0.00px` Trends paired SVG delta, `0.00px` `.pane-ro .key` flushness, `0` regressions `< 1100px` & 10 untouched tabs (`maxDelta = 0.0`), `tilechk` `0` violations across all 9 widths on both Retro and Classic.

## Decisions (2026-12-24, Sitewide Desktop Stats Subviews — Wave 3; brief DT-W3; Nicklaus approved Retro Pass 2)

- **Where:** `pipeline/sx_build.py` (shared 1-for-1 across both repos: `.sxb-*`, `.trgrid`, `.msghd`, `.msg-grid`, and `.gmh-r` wrappers with `display:contents` / `.gmh-r{display:none}` below `1100px`), `pipeline/readability.css` (`html:not(.retro)` Classic parity, Pass 1 + Pass 2), and `retro/theme.css` (`html.retro` Wave 3 block). Strictly `@media (min-width:1100px)` (`0` changes below `1100px`); zero new colour tokens, zero `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **Stats sub-nav & Glossary (`.pane-sx`):** Sub-tab strip `.lbc.sxnav` wraps cleanly into centered 2 rows (`8 + 7` at `1100–1240px`, `720px` max-width, `33px` Wave 1 key height, `9px` `row-gap` = `42.000px` exact whole px, `fx=0.000, fy=0.000`) and opens into one centered row at `>= 1320px` (`1217px` Chromium, `0` scroll overflow); compact centered `.glw` (`width:fit-content; margin:24px auto 0`, `12.0px` clear purple ground) and centered `.key` (`min(960px, calc(100% - 20px))`, `margin-top:34px`, `gap:8px`, `line-height:1.45`).
  2. **Single-panel caps (`Consistency` & `Ranks` stay full `1320px`):** `Positions` (`1040px`, `--np` column grid), `Form` (`680px`), `Age` (`680px`), plus in-season `Odds` (`720px`) & `Draft` (`640px`). `.sxp-pos .ptnote` and `.sxp-pt .odnote.nsn` gain a `1px` inset hairline separator (`box-shadow: inset 0 1px 0 var(--blue-3)` clearing `readability.css`'s `!important` border rule) and `--peri-lt` ink (`6.24:1` on `--blue-2`).
  3. **Companion pairings & framed `.sxb` cards (`repeat(2, minmax(0, 1fr))`, `16px` gap; `--blue-2` + `--gcg` body, `2px solid var(--black)`, `4px` corner, `--sh-hard`, `--blue-3` + `--gcg` `.sxh` strip, `1px` border / shadowless `.dcl2`, `11px` floor on `.wl`, `.txr em`, `.txf small`, `.sxv small`):**
     - **Schedules (Pass 2 re-pairing):** full-width `Schedule swap` (`order:1`) → `Schedule luck | Median splits` (`order:2/3`, `align-self:start`) → full-width 2-col `Median-split games` (`order:4`, twin `.msghd` column headers `0.0px` right-aligned + `2px` `--blue-3` vertical center divider) → `Season highs faced | Season-high games` (`order:5/6`, `align-self:start`) → in-season full-width `Remaining schedule` (`order:7`).
     - **Every week (Pass 2 hug-fit):** centered `.sxb-ewm` (`996px`, `min-width:min(640px,100%)`) with centered `560px` `.ewb` bar (longest pair `Reverse Apache Master` vs `Bill's Block Party` unclipped at `1100/1440`) above centered `640px` `Most lopsided`.
     - **Trades (Pass 2 start-aligned 2-col):** full-width `.sxb-trhd` banner + 2-column `.trgrid` (`align-items:start`, `502px` at `1100px` / `652px` at `1440px`, closing `LW-1`) and centered 3-team `.trx:has(.txn3)` (`min(900px, 100%)` Retro).
     - **Lineups, Projections, Margins, Prime time, Stars, Byes, Home / Road, Records:** `Lineups` `Perfect-lineup | Winnable losses` (`stretch`) over `Costliest calls | Could-have games` (`start`); `Projections` `Vs projection` Col 1 (`grid-row: 1 / 3`) beside stacked `Overachievers` + `Underachievers` Col 2 (`16px` gap); `Margins` `Margins` + `Biggest blowouts` Col 1 beside `Close games` Col 2; `Prime time` `Prime-time sweat | Live sweats` (`start`); `Stars` `Star dependence | TD reliance` (`start`, `stnLines = 1`); in-season `Byes` full-width matrix + `760px` list; `Home / Road` full-width banner with inline `.hx-lg`, `Most home starts | Record by lineup lean` (`start`), `Points per start | Against projection` (`stretch`, `0.0px` `.hx-grp` alignment), and centered half-grid `Points per start by team` (`calc((100% - 16px) / 2)`); `Records` full-width banners + 2-col `.rc2` cards (`stretch`).
  4. **BBP Classic parity (`pipeline/readability.css`, `html:not(.retro)` Pass 1 + Pass 2):** Matches Retro Pass 2 & Wave 2 Classic (`FR-4` variant G `--deck` `.lbc.sxnav` `744px` `8+7` / `1296px` single row, `--deck` card / `--ink` strip & recessed `1px` `.dcl2`/`.hx-card` tiles, `--np`-scaled `Positions`, `980px` 3-team `.trx`, `.ptnote`/`.odnote.nsn` `--line` inset hairline & `--steel` ink). Pass 2 added `@media (min-width:1100px) and (max-width:1239.98px)` compaction on `.sxb-msp .sxt.nsm` (`minmax(0,1fr) 54px 56px 56px 54px`, `column-gap: 8px`) keeping all 10 `Median Splits` team names and all 5 column headers single-line at `1100px` in Chromium & WebKit.
- **Checks (BBP Retro + BBP Classic, real fonts, Chromium `1100/1240/1440/1920` + WebKit `1100/1440`):**
  - **BBP Retro:** `docOvf = 0`, `0` clips/wraps/overlaps across all 15 Stats subviews + `ew_selected` + `glossary_open`, `0` `darkink.py` fails / `0` low-contrast across all 19 Stats states, `0.0px` `< 1100px` mobile diff (`360P/402P/440P` vs `main`), `0.0px` Retro invariance after Classic CSS (`1440`, `360P/402P/440P` vs Pass 2 snapshot), `tilechk` `0` violations across all 9 widths (`2,220` tiles).
  - **BBP Classic:** `docOvf = 0`, `0` clips/wraps/overlaps across all 15 Stats subviews + `ew_selected` + `glossary_open` (Pass 2 `1100px` `Median Splits` 10/10 names & 5/5 headers `1` line in Chromium & WebKit), `0` `darkink.py` fails across all 19 Stats states (`0` low-contrast on all 14 Wave 3 framed/capped states), `0.0px` mobile diff (`360P/402P/440P` vs `main`, skipping `.rc2 > div` `display:contents`), `tilechk` `0` violations across all 9 widths (`2,220` tiles; `0 / 4,440` combined).

## Decisions (2026-12-25, Player Sheet Game Log Semantic Colors; brief PS-7; Nicklaus approved Retro Pass 2)

- **Where:** `retro/theme.css` Player sheet block (`html.retro .plgx td.plgtd{color:var(--yellow)}html.retro .plgx td.plgng{color:var(--loss)}html.retro .plgx .plgt{color:var(--peri-lt)}`), plus shared `pipeline/psheet.js` (`sc(k,v,pos)` + `title` tooltips) and `pipeline/paper_build.py` (`.plgtd`/`.plgmi`/`.plgng`). Zero new tokens, zero `theme.js` / `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **Bare semantic stat-cell colors (zero tiles/fills/borders, zero font-weight changes):** `.plgz` (`--text-dim` = `--peri-lt` `#b9c4fb`, `4.80/6.19:1`) on `0`, `'0-0'`, `'–'`, and `null` (excluding DEF `pts_allow === 0` shutouts); `.plgtd` (`--yellow` `#ffff6f`, `7.69/9.91:1`) on `1+` TD; `.plgmi` (`--win` `#7dffa0`, `6.48/8.36:1`) on milestones (QB `300+` pass / `100+` rush yd; RB `100+` yd & `8+` tgt / `6+` rec; WR/TE `100+` yd & `10+` tgt / `8+` rec; K `4+` FGM w/ `≤ 1` miss & `50+` Lng; DEF `≤ 6` PA incl. `0` shutout, `5+` sacks, `2+` INT, `2+` FR); `.plgng` (`--loss` `#ffb1b1`, `4.73/6.10:1`) on mistakes (QB `1+` INT thrown, K `0-for-N` or `2+` missed FGs w/ `< 3` made or any missed XP, DEF `35+` PA). Bold white `PTS` (`.plgp`, `700 15px` `#ffffff`) stays untouched even on `0.00`/negative scores; negative rush/rec yards stay neutral `--white`.
  2. **Hover/a11y tooltips:** Concise `title` tooltips emitted only on highlighted `.plgtd`, `.plgmi`, and `.plgng` cells.
- **Why Pass 2 changed Pass 1 (after blind critique):**
  1. **Calm upcoming kickoffs (`.plgt`):** Switched Retro `.plgt` from `--label` (`--yellow`) to `--peri-lt` (`#b9c4fb`, `4.80/6.19:1` flat / `5.28/6.68:1` 3× grain median), matching Playoffs › Schedule kickoffs so `--yellow` stays TD-only.
  2. **Calibrated WR/TE receiving thresholds:** Raised WR/TE receiving milestones from `8+ tgt / 6+ rec` to `10+ tgt / 8+ rec` while keeping RB at `8+ tgt / 6+ rec`, cutting the green wall on high-volume WR1/TE1 sheets (JSN `32 → 24`, McBride `25 → 15` mint cells) while preserving RB receiving milestones (Gibbs `13`).
- **Checks (BBP Retro, real Martian Mono, Chromium `360P/402P/440P/922/1440` + WebKit `472@3×`/`1440@2×`, all 9 test players across 6 positions):** `0` dark-ink/contrast fails (`4.73–10.52:1` flat, `5.21–11.36:1` 3× grain; `.plgt` `5.28/6.68:1` 3× grain), `0` background/border/tile/weight changes, `0` clip/wrap/under-11px/overflow, `drop = 0` at `>= 402P`, `row height = 40px`, `sep ≥ 14.94px` (`0.000px` box-movement diff vs Pass 1), `0` console errors, `tilechk` `TOTAL 0 violations` across all 9 widths (`2,220` tiles).

## Decisions (2026-12-26, Game Day responsive score cells & decimal tightening; brief SC-3; Nicklaus approved Pass 2 mock)

- 2026-12-26 · Matchups & Playoffs lineup score cells (`.cr.lu:not(.psr) .cv .fs`): responsive `44px` (`< 450px`: `15.5px` / `12.5px` `.fs6`) → `48px` (`>= 450px`: `17px` / `14px` `.fs6`) columns, unified `11px` `.fpj`, and `.fdot` decimal tightening (`-.05em`) · restores `1.41×` / `1.55×` score-over-projection hierarchy (`SC-1` `14px` over `12px` made sub-10 scores look smaller than projections) while keeping `0` `luFit` changes/overflows at `360P`.
- **Where:** `retro/theme.css` (`:is(.pane-mu,.pane-po) .cr.lu:not(.psr)`):
  - **Base (`< 450px` — `360P` at `424` CSS px, plain `360–440`):** `44px 44px` cols, `.fsv` `15.5px!important` (`--fx155`, `10.85px` cap, `1.41×` over `11px` `.fpj`), `.fs6 .fsv` `12.5px!important` (`--fx125`), `.fdot { font-style: normal; margin-inline: -.05em }`.
  - **`@media(min-width:450px)` (`402P` at `473` CSS px, `440P` at `518`, `874L`, `956L`, `1100`, `1440`):** `48px 48px` cols, `.fsv` `17px!important` (`--fx17`, `11.90px` cap, `1.55×` over `11px` `.fpj`), `.fs6 .fsv` `14px!important` (`--fx14`).
  - **Unified `.fpj` across all states (`pj`, `lv`, `up`, `dn`, normal & `.fs6`):** `small` `text-indent: calc(var(--fz,0) * 11px - 1px + var(--fxk,0px))`, `.fpj` `font-size: 11px!important; font-weight: 400` (`--fdf` stays `11px`, `--fxg`).
- **Where:** `retro/theme.js` (item 3): `run(root)` idempotently wraps `.` in `<i class="fdot">.</i>` inside `:is(.pane-mu,.pane-po) .cr.lu:not(.psr) .cv .fs .fsv` when `!v.querySelector('.fdot')` (preserving `textContent` verbatim for `fig()`/`.fs6`), `MutationObserver` handles text-node `.fsv` mutations so `live.js` rewrites re-wrap `.fdot` and recompute `--fx`/`--fy`/`--fz`/`.fs6` without looping, `probe()` adds `--fx125`/`--fx13`/`--fx135`/`--fx14`/`--fx155`/`--fx16`/`--fx17`/`--fxk`, and `document.fonts.load` includes `700 15.5px`, `700 17px`, `700 14px`, `700 12.5px`, and `400 11px`.
- **Checks (Retro Pass 2, real Martian Mono, WebKit `424@3×`/`473@3×`/`1440@2×` + Chromium):** `wk_424` `L/R 3.00–10.33px`, `.fsv` `|dLR| = 0.00px`; `wk_473` `L/R 3.00–11.33px` (`100.00` `3.33/3.67`, `dLR -0.34px`), `|dLR| <= 0.34px` except `8.05` `lv` (`8.00/8.67`, `-0.67px` on `side='b'`); `wk_1440` `L/R 3.00–10.00px`, `|dLR| <= 0.50px`; `dot` core separation `1.33–2.33px` (`1.00–2.00px` `.fs6`); scored row height delta vs `main` `0.00px` (`rh = 63.31px` at `402P`/`1440`); `luFit` vs `44px` baseline across `5,832` rows/width: `360P` `0` diffs / `0` overflows, `402P`/`440P`/`956L`/`1440` `0` abbrs / `0` logo moves / `0` overflows; WCAG `4.70–11.36:1` (`>= 4.5:1`); `docOvf = 0`; `minCellFs = 11.0px`; `tilechk` `TOTAL 0 violations`.

## Decisions (2026-12-26, The Wire bare vs / at color parity; brief GL-4; Nicklaus approved Pass 2)

- 2026-12-26 · The Wire `vs` / `at` color parity via shared `pipeline/wire_build.py` (no `retro/theme.css` or `retro/theme.js` edits): replaced `@` with `at` and added `.h` / `.r` semantic classes on `<span class="wha ...">`, neutralized Standings' `.r:where(:not(.gha))` grid/border/padding leak with `.wnm small .wha{display:inline;padding:0;border:0;cursor:inherit;position:static;color:var(--steel)}`, and styled `.wnm small .wha.h{color:var(--win);font-weight:700}` (`#7dffa0`: `6.48:1` `--blue`, `8.36:1` `--blue-2`, `10.55:1` `--blue-3`) and `.wnm small .wha.r{color:var(--text-dim);font-weight:700}` (`#b9c4fb`: `4.80:1` `--blue`, `6.19:1` `--blue-2`, `7.81:1` `--blue-3`) · matches Retro Matchups `vs`/`at` palette 100% while leaving BBP Retro Matchups & Playoffs unchanged (`0.0000px` delta across `1,553 + 1,285 + 1,094 + 708` boxes at `402P` and `1440`); YILM Classic overrides `.wrx .wnm small .wha` in `readability.css` and `po_sched.py` (`html:not(.retro)` only).
- **Checks (BBP Retro Pass 2):** Wire `402P` `ovf = 0`, `texts = ['vs', 'at']`, `cols = ['vs:rgb(125, 255, 160):w700', 'at:rgb(185, 196, 251):w700']`, `lxSpread = 0.00px`, `maxClip = 0`; Matchups & Playoffs `maxDelta = 0.0000px` (`402P` & `1440`); `tilechk` `TOTAL 0 violations`.

## Decisions (2026-12-26, Week 15 On bye & Side Game persistence; brief BY-2; Nicklaus approved Pass 2)

- 2026-12-26 · No `retro/theme.css` or `retro/theme.js` edits (zero new tokens): BBP Retro inherits finished Week 15 `On bye` (neutral `BYE` tile, neutral `Proj pts`/`Vs proj` card without duplicate `SEED` or `Margin`, `PO['SCH']` opponent fallback eliminating false `BYE`s on IR/Taxi), Playoffs Bracket Week 15 `BYE` final scores (`111.38`/`119.04`), and restored finished Week 15 `Side game` (`Ball Knowers` `143.18` LOST vs `NFC South` `146.44` WON, `Teams` row + `Margin 3.26`, balanced 2×2 `Order | Colors` / `Stats | Rank` controls) directly from shared `pipeline/po_results.py` & `pipeline/mu_build.py`; existing `retro/theme.css` `id$="-5"` selected-tile rules cover index 5 (`hw15-5`, `--blue`, `1px` white ring, no grain).
- **Checks (BBP Retro Pass 2, real fonts, Chromium `360P/402P/440P/1100/1240/1440` + WebKit `402P/1440`):** `docOvf = 0`, `clips = 0`, `falseByePlayers = 0`, `hooks = (0,0,0)`, `|lus.top - mcard.top| = 0.00px`, contrast `0` fails (min `4.80:1` On bye, `4.73:1` Side game), 2×2 `.lctl` `0px` overflow (`Order → Colors` `14.5–211.9px`), `stFit` `full` (`5.6px` @ `360P` / `9.1px` @ `402P`), `.xgav` top clearance `15.5px` @ `402P` / `14.5px` @ `1440` (identical to `.g4a`), `tilechk` `TOTAL 0 violations` across all 9 widths.

## Decisions (2026-12-27, Copy, Data & Glossary Parity — POL-1; Pass 2)

- **Where:** `retro/theme.css` (`.hm.hm-b3` / `.hm-b2` / `.hm-last` bottom-3 heatmap selectors & light-ink exclusion; `.tqdp:not(:has(>div:nth-child(5)))` 4-column whole-px rule moved out of `@media(min-width:1100px)` so it applies at all widths), plus shared `pipeline/glossary.py` (0-byte identical across both repos), `pipeline/nfl_colors.py` (0-byte identical), `pipeline/new_head.html`, `pipeline/rebuild.py`, `pipeline/paper_build.py`, `pipeline/th_build.py`, `pipeline/sx_build.py`, `pipeline/sx_data.py`, and `pipeline/trades.py`. Zero new colour tokens, zero `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **League-aware glossaries (`pipeline/glossary.py`):** Auto-generated all 8 `new_head.html` glossaries (`GL_ST`, `GL_LB`, `GL_RO`, `GL_MU`, `GL_TH`, `GL_PO`, `GL_CM`, `GL_SX`) and Players `_KEY`, adding Team Hub `Draft` + live playoff-round lead, Stats `Form` / `Every week` / `Prime time` / `Records`, `vs`/`at` wording, `/ Gm` toggle parity, top-50 & `Position / Team` Players note, `done < 14`-gated `Byes`/`bye exposure`, `; `-delimited `Schedules` columns, and removing dead `Hi / Lo / Avg` & `Luck bar` copy; `paper_build.py` `via names the original team's coach`.
  2. **Retro `.hm` bottom-3 & `.tqdp` 4-column fill:** Renamed Retro `.hm` bottom-3 rules from `.r8`/`.r9`/`.r10` to `.hm-b3`/`.hm-b2`/`.hm-last` (`16.68:1` r1/r2, `9.49:1` r3, `13.28:1` r4–r7, `7.20:1` hm-b3, `12.18:1` hm-b2/hm-last); fixed `.tqdp` 4-card grid from `repeat(6, ...)` leaving 34.9% dead right space on phones to `repeat(4, round(down, calc((100% - 18px)/4), 1px))` across every width (`93px` @ `360P`, `105px` @ `402P`, `116px` @ `440P`, `112px` @ `1100`, `149px` @ `1440`) with `· K and DEF excluded` subtitle.
  3. **Team Hub & Age copy:** `Close games` uses `92px 54px` tracks (matching Retro `theme.css` `99px 77px`) and signed `−` (U+2212) margins; `Production by age` adds `· grey bar = DEF, not in age %`; `Franchise records` reads `Complete regular seasons `; Trades normalizes missing NFL team to `FA` (`.n-FA` `#eef0f4` on `#3a4254` `8.82:1`).
- **Checks (BBP Retro Pass 2, real fonts, Chromium `360P/402P/440P/1100/1440` + WebKit `402P`):** `docOvf = 0`, `0` forbidden glossary strings, `.tqdp` 4 equal columns with `0–3px` `round(down)` residual (`deadRight = 2px` @ `402P`), `Close games` `252px 99px 77px` & `+`/`−` margins, `tilechk` `TOTAL 0 violations` across all 9 widths (`900` BBP Classic + `1,080` YILM tiles).

## Decisions (2026-12-28, Retro sticky nav plate; brief NV-1)

- **Where:** `retro/theme.css` (`/* NV-1: Retro sticky nav plate */`) only. Zero new tokens; `DESIGN.md`, `CLAUDE.md`, `pipeline/`, and YILM Classic untouched.
- **What changed (old → new):**
  1. **Framed `--blue-2` `.tnav` plate (`html.retro .tnav`):** Replaced Classic's flat grainless `--pg` (`#332370`) sticky band with `-16px` horizontal overhang and `border-bottom` only → `top: -1px`, `background-color: var(--blue-2)` (`#2a3e6a`) + `--grain` (`96px × 96px`), `background-clip: padding-box`, `border: 2px solid var(--black)!important`, `border-radius: var(--r-panel)` (`4px`), `box-shadow: var(--sh-hard)` (`2px 2px 0 0 var(--black)` matching `.mux`/`.pox`/`.plx`/`.wrx`/`.rox`/`.thx2`/`.btx`), `margin: 6px 0 16px` (`0.00px` flush with `#list.board`/`.dtp`/`.mux`/`.thx2`), `padding: 8px 10px` (`10px 12px` at `min-width: 1100px`, `8px 6px` + `.tsub label{font-size:13.5px}` at `max-width: 380px` so plain `360` CSS px `FRONT OFFICE` fits cleanly on 1 line). Inner glow via `html.retro .tnav::after` (`inset: 0; z-index: 3; pointer-events: none; box-shadow: inset 0 0 8px 3px var(--glow)`). `top: -1px; background-clip: padding-box` seals `y=0..1` to pure `#000000` (`[0, 0, 0]`) when pinned at `402P` (`zoom: 0.85`, `3×`) and `1440` (`2×`).
  2. **Raised L1 group buttons (`html.retro .tnav nav.tabs label`):** Lifted unselected L1 pills from `var(--blue-2)` (which would be `1.00:1` on the `--blue-2` plate) → `background: var(--blue)` (`#354e84`), `border: 1px solid var(--black)`, `box-shadow: var(--sh-hard)` (same raised-button recipe as `.mwx .lbc label`; `--yellow` `#ffe043` on `--blue` `7.69:1`, `--blue` vs grained `--blue-2` `1.40:1`, selected `--badge` `--white` `4.92–6.61:1`, `--peri-lt` `#b9c4fb` on `--blue-3` `7.81:1`).
  3. **Top clearance for all 8 spread-shadow Retro plates:** Because `.tnav`'s `margin-bottom: 16px` collapses with `.pane`'s first block child, added `margin-top: 30px` on `html.retro :is(.pane-po>.pox,.pane-bt>.btx,.pane-pl>.plx,.pane-wr>.wrx,.pane-df>.dfs,.pane-pt>.ptx,.pane-th>.thx2)` (`14px` top spread) and `margin-top: 28px` on `html.retro .pane-ro>.rox:not(#_)` (`12px` top spread), yielding a uniform `14.0px` clear ground gap beneath `.tnav`'s `2px` shadow across every tab.
- **Checks (BBP Retro Pass 2, real fonts, Chromium `360P/402P/440P/874L/956L/360/402/440/1100/1440/1920` + WebKit `360P/402P`):** `board`/`mux`/`dtp`/`thx2` edge deltas `0.00px`, L1-vs-L2 edge deltas `0.00px`, L1/L2 height delta `0.00–0.016px`, `.tnav` vs `.mux` right-shadow step `0.00px` (`2px 2px`), `subOvf = False`, `anyClip = False`, `docOvf = False`, `rows = 1`, `minFs = 13.5px` (`360`) / `15.5px` (`360P`/`402`) / `16.5px` (`402P`–`1920`), all 13 tabs (+ Playoffs `Bracket`/`Matchup`/`Schedule`) painted ground gap `14.0px`, scrolled clearances `ltot.stk = 15px`, `mpk = 15px`, `ras = 15px`, `tqwk = 24.625px`, `tools/tilechk.py` `TOTAL 0 violations` (`900` BBP Classic + `1,080` YILM tiles) and Retro `tilechk` `RETRO TOTAL 0 violations` (`0.05px` tol).

## Decisions (2026-12-28, Matchups week selector; brief WM-1)

- **Where:** `pipeline/mu_build.py` (1-for-1 shared with YILM), `pipeline/readability.css` (shared structure + `html:not(.retro)` Classic rules), and `retro/theme.css` (`/* WM-1: Matchups week selector (Option A) */`). Zero new global colour tokens (`--wstep-dis-bg` / `--wstep-dis-fg` scoped on `.wctl`); `CLAUDE.md` untouched.
- **What changed (old → new):**
  1. **Control cluster (`.wctl`):** Wrapped `.wdd` (`90×34px` centered trigger, `1.8px` chevron) between `34×34px` `.wprev` / `.wnext` steppers (`170×34px` total, `0.000px` width jitter across Weeks 16/15/10/1). Active controls reuse Retro raised button styling (`--blue-2`, `1px solid #000`, `2px 2px` `--sh-hard`); boundary-disabled steppers drop shadow and recess (`--wstep-dis-bg: var(--blue-2)`, `--wstep-dis-fg: color-mix(in srgb, var(--white) 45%, var(--blue-2))` `3.49:1`, zero-FOUC CSS `#mw-1`/`#mw-{WM}` + `window.__wm1` delegated click/change/`panebuilt` sync surviving `lazy.js` `discard('mu')`).
  2. **Floating menu & tiers (`.wdd .ddm`):** Full-height (`overflow-y: visible`, `573.4px` live playoffs / `470.0px` in-season) `170px` menu aligned `0.000px` flush to `.wctl` left & right edges, framed in `2px solid #000` + `5px 5px 0 #000` shadow on `--blue-3` + `--grain`. Uniform `30.000px` rows following `Selected > NOW > PROJ > FINAL`: selected row `--seg-on` + `2px` white frame (`--white` `4.92–6.61:1`, keeping `--yellow` `NOW` `4.63–6.23:1` when `.wkn` is active); unselected `.wkn` `--blue` + `1px` `--yellow` inset ring (`--white` `8.16:1`, `--yellow` `7.69:1`); `.wkf` `--blue-2` + `1px` `--blue` inset (`--white` `10.52:1`, `--peri-lt` `6.19:1`); `.wkp` `--blue-3` (`--peri-lt` `7.81:1`, `--peri` `5.23:1`). `Playoffs` / `Regular season` `.wgrp` headers in `--yellow` with hairline rule when `WM > REGW` (suppressed in-season).
  3. **Live timestamp (`#mlive`):** Bumped non-`.on` `#mlive` from `--peri` (`3.21:1`) → `--peri-lt` (`4.80:1` on `--blue`; `.on` keeps `--yellow` `7.69:1`) and anchored `#mlive` consistently below `MATCHUPS` at `< 760px`.
- **Checks (BBP Retro Pass 2 + Classic parity sync, real fonts, Chromium `360P/402P/440P/874L/956L/360/402/440/1100/1440` + WebKit `473@3×`/`1440@2×`, live playoffs & in-season Week 11 fixture):** `0.000px` jitter & flush `.ddm` overhang across all 10 widths, `0` clips/wraps/overflows/`< 11px` text, WebKit `dLR = 0.00px` & `#muh` `inkDeltaY = +0.13px` (`473@3×`) / `+0.55px` (`1440@2×`), `Compare`/`Playoffs` dropdown parity `0.000px`, `retro/qa/darkink.py` `0 FAIL` (`402P` & `1440`), `tools/tilechk.py` & Retro `tilechk` `0 violations` across all 9 widths, and `0` differing Retro pixels after Classic Pass 2 sync.
## Decisions (2026-12-28, Pass B visual polish; brief POL-2)

- **Where:** `retro/theme.css` (Standings cutoff lines & `.tlg-by`/`.tlg-po` dashed swatches, `.tqsk` sticky `NV-1` 1px seam seal), plus shared `pipeline/nfl_colors.py`, `pipeline/pl_build.py`, `pipeline/th_build.py`, and `pipeline/readability.css`. Zero new colour tokens, zero `CLAUDE.md` edits.
- **What changed (old → new):**
  1. **Standings cutoff lines & `.tlg3` legend swatches (`retro/theme.css`, `pipeline/th_build.py`):** Removed hardcoded in-plot `9px` `Bye`/`Playoffs` `<text>` (`tqbyt`/`tqpot`) and drove dashed lines from `BYN_`/`PON_` (`Top 2 bye` `--yellow`, `opacity: .7`; `Top 6 playoffs` `--peri`, `opacity: .85` on SVG `<line>` only). Placed `.tlg3` legend below `.tchh` using dedicated `.tlg-by` / `.tlg-po` classes (`opacity: 1`) and borderless `repeating-linear-gradient(90deg, var(--yellow|var(--peri)) 0 4px, transparent 4px 7px)!important` swatches (immune to global `border-color: var(--black)!important`).
  2. **Sticky `.tqsk` seam seal & clearance (`retro/theme.css`, `pipeline/th_build.py`):** Changed `th_build.py` `.tqsk` `top: var(--navh, 0px)` → `top: var(--tnh, 102.58px)` with `padding-bottom: 10px` `< 1100px` (`trcBotClr = 27px`, `8px` ground clearance under `.trc`'s `2px` shadow), and sealed `NV-1`'s `top: -1px` `.tnav` in `retro/theme.css` with `top: calc(var(--tnh, 102.58px) - 1px)` + `padding-top: 1px` `< 1100px` / `padding: 11px 0 12px` `>= 1100px`.
  3. **Shared `pipeline/` updates inherited by Retro:** `nfl_colors.py` `team_tiles(on)` adds `.pq.t-FA` (`#3a4254`/`#eef0f4` `11.29:1`) and keeps Retro `33/33` NFL team tiles ≥ `4.65:1` (`0px` diff on existing teams); `pl_build.py` adds `.plg` + `<i class="lt">Colors</i>`/`<i class="lt">Sort</i>` (`--peri-lt` `6.19:1`, `@media(max-width:430px)` tightening keeping 1 row at `360`–`1440`); `readability.css` adds `padding-bottom: 0!important` on `.cr.lu:has(.sln) .cv.pjc` (`0.00px` mixed-row bottom/height alignment).
- **Why Pass 2 changed Pass 1 (after blind `pro` critique):** Switched `.tlg3` legend spans off `.tqby`/`.tqpo` (which inherited SVG `<line>` `opacity`) onto `.tlg-by`/`.tlg-po`, replaced `border-top: dashed` (clobbered by global `border-color !important`) with `repeating-linear-gradient`, and bumped `< 1100px` `.tqsk` `padding-bottom` `8px → 10px`.
- **Checks (BBP Retro Pass 2, real fonts, Chromium `360`/`360P`/`402P`/`440P`/`874L`/`956L`/`1100`/`1440` + WebKit `473@3×`/`1440@2×`):** `33/33` NFL team tiles `≥ 4.65:1` (`LAC` `4.65:1`, `FA` `11.29:1`, `opSp = 1`); Players `.plrow` 1-row `ovf = 0` / `minFs = 11` across all 8 widths (`vAl = 0` / `-0.01`); Standings legend `opacity = 1`, `fs = 11`, text `--peri-lt` `7.81:1`, sampled swatches `[255,255,111]` (`12.52:1`) & `[139,157,248]` (`5.23:1`) on `[32,47,79]`, `0` overlaps across all 10 teams, `1440` `pairSvgDeltas = 0`; `.tqsk` `gapTop = 0.00px` everywhere (`wk1ShClr = 6.55–7.05` `< 1100px` / `24.86` `>= 956L`; WebKit `7` / `24.63`), `ovf = 0`; `.cr.lu:has(.sln) .cv.pjc` `botD/fsTopD/fsBotD/fsHD = 0.00px` (`padB = 0px`); `tilechk` `TOTAL 0 violations` across all 9 widths; `retro/qa/darkink.py` `0 FAIL, 0 low-contrast` (`402P` & `1440`).

## Decisions (2026-12-28, Matchups picker VS / BYE centring; brief SM-1c)

- **Where:** `pipeline/mu_build.py` (shared with Classic; zero `retro/theme.css` or `retro/theme.js` edits, zero new tokens).
- **What changed:** Switched `.g4 .g4vs` to cap-trimmed block centring (`position: relative; top: -.5px; box-sizing: border-box; display: block; text-align: center; align-content: center; line-height: 1; text-box: trim-both cap alphabetic`), working seamlessly with `retro/theme.js` item 4 `--ix` (`0.0166em` `VS`, `-0.0123em` `BYE`), and widened `.g4 .g4vs.g4by` `padding: 0 6px → 0 7px` in Pass 2 after blind `pro` critique so `BYE` horizontal margins (`7.76/7.72px`) match `VS` (`7.96/8.29px`) inside `42.00px` `.g4m` (`32.77px` width).
- **Checks (BBP Retro Pass 2, real Martian Mono, WebKit `473@3×`/`1440@2×` + Chromium `360P/402P/440P/874L/956L/1100/1440`):** WebKit `473@3×` `boxVsTileMidY = +0.000px`, `dTB_tile = ±0.17px` (`±0.50 dpx`) across W16/W15/W14/synthetic pre-game (`VS` `dLR_box = -0.33px`, `BYE` `+0.03px`); WebKit `1440@2×` `boxVsTileMidY = +0.000px`, `"VS"` `dTB_tile = [-0.02, +0.00]px` (`dLR_box = -0.01px`), `"BYE"` `dTB_tile = +0.50px` (`dLR_box = +0.07px`); `0.000px` diff across `.g4` and every sibling element (`402P`/`1440`); `tools/tilechk.py` `0 violations` across all 9 widths; `retro/qa/darkink.py` `0 FAIL, 0 low-contrast` (`402P` & `1440`, 42 states).

## Decisions (2026-12-29, Level 3 Stats navigation < 1100px; brief NV-2)

- **Where:** `retro/theme.css` (`/* NV-2: Level 3 Stats nav (< 1100px) */`), `retro/theme.js` (item 4 `LIST` adds `.pane-sx .sxg-k`), plus shared `pipeline/sx_build.py`, `pipeline/new_tail.js`, and `pipeline/readability.css`. Zero new colour tokens.
- **What changed (old → new):**
  1. **Framed trigger plate & raised dropdown button (`< 1100px`, desktop `≥ 1100px` `DT-W3` `0.000px` unchanged):** Replaced `< 1100px` `.lbc.sxnav` horizontal scroll (`~1,435px`) with `<details class="sxpk">` (`--blue-2` + `--gcg` + `--glow` `::after` bevel, `2px solid var(--black)`, `var(--r-panel)`, `--sh-hard`, `z-index: 15`) holding a raised `--blue-3` trigger button (`.sxpk-btn`, `36px`, `1px solid #000`, `4px`, `--sh-hard`, `1px --peri` inset on open; active section `--yellow` `12.52:1` left, matched `--peri-lt` active group + chevron `7.81:1` right; `0.000px` toggle jump).
  2. **Floating grouped popover & zero-orphan grids (Pass 2 after blind `pro` critique; `§2.18` exception to `§5` inline sketch):** `.sxpk-g` floats cleanly beneath `.sxpk` (`position: absolute; top: calc(100% + 8px); left: -2px; right: -2px`, plain `--blue-2` `#2a3e6a` without grain for `1.26:1` separation vs `--blue-3` `36px` keys, `2px solid #000`, `1px --peri` rim + `5px 5px #000` shadow, `0.000px` panel push-down). Four dynamic groups (`Roster`, `Team`, `Results`, `Moves`) highlight only the active group heading (`--yellow` `9.91:1` + `--peri` rule `4.15:1` vs inactive `--peri-lt` `6.19:1`) and use `keySnap`-snapped zero-orphan tracks (`2`/`3+2`/`3+3` `< 520px`, `4`/`3+2`/`3+3` `520–759px`, compact `2×2` group grid `760–1099px`; `403.8px` phones / `313.8px` `520px` / `235.4px` `874L`, `0.0%` dead space in both settled `15` and in-season `18` modes).
- **Checks (BBP Retro Pass 2 + Classic Pass 2 sync, real fonts, Chromium `360`–`1920` + WebKit `473@3×`/`1440@2×`):** `0.000px` toggle jump & panel push-down; WebKit `473@3×` trigger `ROSTER`/chevron `0.000px` `dTB`, `POSITIONS` `-0.333px`, all 15 keys `fx = 0, fy = 0`, `dLR = 0.000px` on `13/15` (`±0.333px` on `Form`/`Every week`); `0.000px` Retro diff after Classic Pass 2 sync; `0.000px` desktop diff at `1100`/`1440`; `retro/qa/darkink.py` `0 FAIL`; `tools/tilechk.py` `0` violations across all 9 widths (`2,220` Classic + `2,220` Retro tiles).

## Decisions (2026-12-29, LP-1: phone framing & Schedule swap tap readout)

- **Where:** `retro/theme.css` (`/* LP-1: Phone framing for Stats (.sxb) & Team Hub (.tqsec) (< 1100px, Retro) */`, plus Retro `.ssb` styling & cleared empty `AVG` cell across all widths and desktop `560px` `.sxb-swp .ssb` cap), plus shared `pipeline/sx_build.py` (`.ssm`/`.ssb` tap bar ported 1-for-1 with YILM, `58px` fixed height, `11px` `.ssw small`, Classic `--frame` `.ssd` CT-1 fill) and `pipeline/readability.css` (`html:not(.retro)` Classic parity). Zero new colour tokens.
- **What changed (old → new):**
  1. **Stats multi-block phone framing (`< 1100px`):** Stripped the outer `.sxc` panel & glow across all 11 multi-block Stats sub-tabs (`Schedules`, `Every week`, `Lineups`, `Projections`, `Margins`, `Prime time`, `Stars`, `Byes`, `Home / Road`, `Records`, `Trades`) and framed each `.sxb`, `.trgrid > .trx`, and `.rc2 > .sxb-rc` card in `--blue-2` + `--gcg`, `2px solid var(--black)`, `4px` corner, `--sh-hard`, and `--blue-3` + `--gcg` `.sxh` header strip (`12px` side padding `< 760px`, `16px` `760–1099.98px`, matching `DT-W3` desktop). Header-only banners (`.sxb-hrhd`, `.sxb-trhd`, `.sxb-rhd`) take framed `--blue-3` strips; inner `.dcl2` and `.hx-card` tiles recess to `1px solid var(--black)` shadowless; `Prime time` `.odnote.nsn` uses a `1px` `--blue-3` inset hairline; Trades `.txm > span` adds `padding: 0 .22em 0 0; margin: 0 -.22em 0 0` with `<= 519.98px` `12px`/`6px` tightening (clearing `Murphy's Law` `'w'` clip) and crisp `1px` `rgba(0,0,0,.55)` `.txx::after` / `.txfo` dividers; `11px` floor enforced on `.wl`, `.txr em`, `.txf small`, `.sxv small`, `.hx-grp`.
  2. **Team Hub › Data phone framing (`< 1100px`):** Stacked `.tqdv` (`14px` gap `< 760px`, `16px` `760–1099.98px`) with framed `.tqsec` cards (`--blue-2` + `--gcg`, `2px solid var(--black)`, `4px`, `--sh-hard`, `--blue-3` `.sxh.tqh` strip) and recessed `1px` shadowless inner `.tqk`/`.tqhr`/`.tqdp > div` tiles (keeping top `.tqhero` and `.tqkg.tq-kpi` raised outside `.tqsec`). Upgraded `.tqew` to `20px` gap (`16px` `<= 430px`, `24px` `760–1099.98px`) with a crisp `1px` `rgba(0,0,0,.55)` vertical center divider; cleared the empty ghost `AVG` cell in `.tqsec-wk` `Result` row across all widths; gave `<= 519.98px` `.tqsec-wk` and `.tqsec-td` 14-week micro-grids `margin-inline: -8px`, `2px` column gap, `-.08em` header tracking, and compact `38px / 30px` (`wk`) / `42px` (`td`) outer tracks (`rank 10` min inner clearance `2.56px` @ `360P`, `4.31px` @ `402P`).
  3. **Schedule swap `.ssb` tap readout (all widths):** Ported YILM's interactive `.ssm`/`.ssb` tap bar & keyboard (`Enter`/`Space`) toggle (`height: 58px`, `0.00px` tap jump; centered `560px` cap at `>= 1100px`), styled in Retro's `--blue-3` well with `--peri`/`--white` ring, `--white` (`13.28:1`) / `--peri-lt` (`7.81:1`) ink, and solid T0 `.ssd` result tiles (`--win`/`#000` `16.68:1`, `--loss`/`#000` `12.18:1`, `--blue-2`/`#fff` + `--peri` ring `10.52:1`, `#fff`/`#000` `21.00:1`).
- **Checks (BBP Retro Pass 2 + Classic parity sync, real fonts, Chromium `360`–`1440`):** `docOvf = 0` across all 15 Stats sub-tabs and all 10 Team Hub teams; `0` Trades `.txm` clips at `402P–1440` (`Murphy's Law` `gapToSwap = 89.36px`); `0` `.tqew` ellipsis across all 10 teams; `360P`/`402P` `.tqsec-wk` `lbl → W1 = 7.59px`, `W10–W14 hdrSep = 4.42/7.92px`, `rank 10` `minClr = 2.56/4.31px`, `ghostBg = transparent`; `.ssb` `h = 58.00px`, `jump = 0.00px`, `0` clip on `Reverse Apache Master` / `Bill's Block Party` at `360`–`1440`; `0.000px` Retro invariance after `readability.css` Classic sync; `darkink` `0 FAIL`; `tools/tilechk.py` `TOTAL 0 violations` across all 9 widths on both `site/` and `site-classic/`.

## Decisions (2026-12-30, Recessed squared slider toggles; brief TG-1; Nicklaus approved Mock A)

- **Where:** Shared structural layout + `html:not(.retro)` Classic look in `pipeline/readability.css` (`TG-1` block) and sliding-thumb engine `tgSync()` in `pipeline/new_tail.js` (both 0-byte identical across BBP & YILM); Retro visual overrides in `retro/theme.css` (`/* TG-1: Recessed Squared Slider Toggles — Retro Visual Overrides */`) and `['.tg button', 600, 0]` in `retro/theme.js` item 4 (item 9 removed after moving `tgSync()` into `new_tail.js`). Zero new global colour tokens. Strictly excludes `.tnav .lbc.tsub` (`0.000px` untouched), `.pseg.psrz` / `[aria-hidden="true"]`, `.lbc`, `.wpf`, `.tqwk`, and `.ptsw`.
- **Retro values (Mock A — recessed squared rail + sliding thumb):**
  - Track: `background: color-mix(in srgb, var(--blue-3) 62%, var(--black))!important` (`#141d31`), `border: 1px solid var(--black)!important`, `border-radius: 4px!important`, `padding: 3px!important; gap: 2px!important` (`4px!important` on `.pane-st .tg, .pane-st .dens .pseg`), `box-shadow: inset 0 1px 0 0 rgba(0,0,0,.75), inset 1px 0 0 0 rgba(0,0,0,.45)!important`.
  - Labels/buttons: `border-radius: 2px!important`, optical centering `--ix` extended to `.tg button` (`text-align: center!important` + `display: block; align-content: center` keeps `text-indent` accurate in Chromium & WebKit), inactive `--peri-lt` (`9.88:1` on track) with `1px 1px 0 var(--shk)`, active `--white` (`4.92–6.61:1` on `--badge`) with `1px 1px 0 var(--black)`.
  - Sliding thumb (`::before`): `background: var(--badge)` (`linear-gradient(to bottom, #4d5ff5, #2040fa)`), `border-radius: 2px`, `box-shadow: inset 0 0 0 1.5px var(--white), 0 1px 0 0 rgba(0,0,0,.65)` (`2px` white rim on Standings `.pane-st .tg, .pane-st .dens .pseg`; `16.80:1` rim on track); `180ms cubic-bezier(.22,1,.36,1)` glide after double-rAF (`prefers-reduced-motion: reduce` off); CSS `:checked` fallback retains `1.5px` rim until `.tg-rdy`.
- **Pass 1 → Pass 2 blind critique refinements (Retro Mock A vs rejected Mock B pill + YILM Classic Pass 2):**
  - **Retro:** Centered all labels/buttons (`|dLR|` `0.67–1.33px` WebKit & Chromium); kept `minmax(0, 1fr)` equal splits ONLY on stacked `.lgrid` / `< 1100px` `.rox .rctl` / `.lrw` / `.msw` (`0px` split spread), reverting standalone toggles (`.pvw`, `.tqvs`, `.pwk`, `.plrow`, `.dens`, `.glc`, `.cpg`, `.psvs`, `.psmw`, `.pane-st .tg`, desktop Rosters) to natural `inline-flex`; deepened rail `#162036 -> #141d31` with `1px` top inset + symmetric `0 1px` thumb shadow + `4px` Standings padding (`15/15` & `12/12` WebKit gutters); fixed Pass 1 `.msw` active contrast bug (`--peri-lt` `3.38:1` -> `--white` `!important`); dropped Mock B (`.tg-b`).
  - **Classic (`html:not(.retro)` only; `0.000px` Retro impact):** Calm `#0c1823` YILM / `#080e10` BBP rail + `#182a3c` / `#112025` border + `inset 0 1px 0 0 var(--frame)`; uniform `6px`/`4px` corners incl. Glossary `.glc` and `.msw`; compact stacked-grid padding (`<=759.98px`/`440px`/`370px`) opening Matchups `ORDER -> LINEUP` (`23.89px` `360P`, `48.89px` `402P`) and Rosters `COLORS -> ORDER` (`69.89px` `360P`, `110.89px` `402P`) valleys.
- **Checks (BBP Retro `theme 0bedf7aa738a`, post-`WP-4` `089994e`, real fonts):** `0` issues across Chromium `360P/402P/440P/1100/1440` (`tsubDelta = 0.000px`, Standings `sameRow=True` `19.7px` spare `402P` / `52.92px` `360P`, `1100px` Matchups `cw=sw=357`, Wire `.wq == .lrw` `34.38px`), `22/22` Ch + `5/5` Wk clicks + isolated `pv-c/pv-s/pv-b` (`|dx|<=0.005px`), `darkink.py` **`87 states, 0 FAIL, 0 low-contrast`**, `tilechk` **`0 violations of 1110 tiles`** across all 9 widths on both `site/` and `site-classic/`.

## Decisions (2026-12-30, Dashless Detailed stat lines + TG-1b dropdown fix; briefs DX-2 & TG-1b; Nicklaus approved Option A)

- **Where:** Shared `pipeline/statline.py` (`detail()`, `_n()`) and `pipeline/readability.css` (`.sdxa`/`.sdxb .dxl` dot spacing + `TG-1b` `.dd[open],.dd[open]>.ddm{z-index:12}`); zero `retro/theme.css` or `retro/theme.js` edits, zero new colour tokens. Lean `statline()`, Rosters `season()`, and `DEF`/`ALLOW`/`FG`/`XP`/`FUM`/`2PT`/`PTS` untouched.
- **What changed (old → new):**
  - Replaced `ch()` dash-joining and `(−N)` parens in `detail()` (`PASS`, `RUSH`, `REC`) with unified `_it(...)` middot-separated items using clean U+2212 `−` negative signs (`1 CAR · −1 YD`).
  - Removed unused `.dxl b.dch` / `.dxl b.dch s` CSS rules (eliminating the `new_head.html` `.dch span` `12px` vs `11.5px` collision) and tightened `.dxl` dot spacing `11px → 9px` (`margin-left`/`right: -9px`, `clip-path: inset(-4px -4px -4px 9px)` / `inset(-4px 9px -4px -4px)`, `margin: 9px`), with `-7px` middot offsets on Retro (`Martian Mono`, `L=2.67/R=2.67` `0.00px` diff WebKit `473@3×` `.sdxa`, `≤ 0.69px` Chromium `402P`) and `-6.5px` scoped to `html:not(.retro)` Classic (`IBM Plex Sans`, `0.0000px` Retro delta).
  - **`TG-1b`:** Added `.dd[open],.dd[open]>.ddm{z-index:12}` inside the `TG-1` block so open `<details class="dd">` menus sit above `TG-1` `.pseg` (`isolation: isolate`) stacking contexts while remaining below sticky `.tnav` (`z-index: 20`) and `.sxpk` (`15`).
- **Checks (BBP Retro final build, real Martian Mono):** `360P` `28` wrapped (`-28.38px` vs base), `402P` `21 → 15` (`-78.75px`), `440P` `11 → 9` (`-32.50px`), `1100` `43 → 42` (`-63.00px`, Prescott `20.12px` / Cook `8.21px` center clearance), `1440` `1` (`-1.00px`), WebKit `473@3×` `15` (`-4.88px`); `0` overflows/clips/stray dots; `TG-1b` `elementFromPoint` + `402P`/`473@3×` checks clean across Playoffs › Schedule (`Roster`/`Optimal`), Matchup, Compare, Matchups `.wdd`, and scrolled `.tnav`; `darkink.py` `0 FAIL, 0 low-contrast` (`402P` & `1440`); `tilechk` `TOTAL 0 violations` across all 9 widths (`site/` & `site-classic/`).

## Decisions (2026-12-31, Bundled §8 contrast, size, FA badge & Leaderboards keys; brief POL-3)

- **Where:** `retro/theme.css` (`/* POL-3: Bundled §8 contrast/size & polish (Retro) */`), plus shared `pipeline/lb_build.py`, `pipeline/mu_build.py`, `pipeline/ro_build.py`, `pipeline/pl_build.py`, `pipeline/cmp_build.py`, `pipeline/new_tail.js`, and `pipeline/readability.css`. Zero new colour tokens.
- **Retro values (Pass 2 / 2b, Nicklaus approved):**
  1. **Leaderboards wrapped raised keys (`.lbc-t` + `.lbc-p`):** Split `.pane-lb .lbc` into two sibling `.lbc` groups: `.lbc-t` (`PF..Skill`, 9 Team stats with `<i class="lbbr">` after `xW`) and `.lbc-p` (`QB..DEF`, 6-column equal grid via `keySnap` `GR`). Below `500px` (`360`, `402`, `360P`, `440`, `402P`), `.lbc-t` takes `row-gap: 0` + `.lbbr{height: 9px}` for exact balanced `[5, 4] + [6]` rows (`r1->2 = 9.000px`, `r2->3 = 9.000px`, `h=[86, 45]`); at `>= 500px` (`440P`, `874L`, `956L`, `1100`, `1440`), `.lbbr` hides (`row-gap: 9px`) for `[9] + [6]` (`h=[44, 45]`). `--kp: 8px`, `33px` keys, `7px`/`8px` column gaps, `margin: 0!important`, `overflow: visible!important`, `mask-image: none!important`, `rg = 14px` shadow clearance, `0` orphans/overflows across all 10 widths.
  2. **`.nfl.tm.n-FA` dark-well badge & `–` game line:** `mu_build.lcell()` prints `–` instead of `BYE` when `tm` is blank/`'FA'`/`'None'` and `opp` is absent; `mu_build` / `ro_build` / `pl_build` / `cmp_build` emit `.nfl.tm.n-FA` (`24×16px`, `11px`, `border-radius: 2px!important`, `letter-spacing: 0!important`, `text-shadow: none`) unconditionally (`injFit` skips `:not(.n-FA)`; `.cnm small>.nfl.tm.n-FA` catches `luFit`-moved `360P` chips). Styled with Retro's dark-well motif: `background: var(--blue-3)` (`rgb(32, 47, 79)`), `color: var(--peri-lt)` (`7.81:1`), `box-shadow: inset 0 0 0 1px var(--peri), var(--sh-1)` (`4.15:1` rim-to-row contrast).
  3. **`.wl` & `.cr.lu .sln` `11px` floor + flag clearance:** `.wl` raised to `11px!important` across all widths (`15×15px`, Martian Mono `700` min ink clearance `>= 2.09px` across `360P–1440`; `16.68 / 11.61:1`). `.cr.lu .sln` set to `12px!important` / `.sln u` `11px!important` (`11px/11px` at `<= 370px`) with `.flgs`/`.flg` clearance (`left/right 10px` / `4px`, `Mahomes` `FLFK` `10.16px` at `360P`/`402P`, `0` overflows across all 2,675 rows on `360P–1440`). Compare losing `.cv` retains `--peri-lt` (`6.19:1`).
- **Checks (BBP Retro final build, real Martian Mono):** `retro/qa/tilechk_r.py` `TOTAL 0 violations (tolerance 0.05px)` across all 9 widths (`r` & `c`); `retro/qa/darkink.py` `0 FAIL` (`402P` & `1440`; `0 low-contrast` on `leaderboards`, `compare`, `matchups`, `team-hub`, `1440`); synthetic FA `7/7` Python + `402P`/`360P` worst-case `Richardson + [Q]` DOM checks (`clipped=False`).

## Decisions (2026-12-31, Clickable Game Lineups — Game Box-Score Sheet; brief RC-1)

- **Where:** Shared 0-byte-identical `pipeline/glineup.py`, `pipeline/gsheet.js`, `pipeline/gsheet.css`, and `pipeline/psheet.js` (plus `pipeline/rebuild.py`, `pipeline/build_site.py`, `pipeline/sx_data.py`, `pipeline/sx_build.py`, `pipeline/th_build.py`); Retro overrides in `retro/theme.css` (`/* RC-1: Clickable Game Lineups — Game Box-Score Sheet (Retro) */`) and `['.pts.gls .wl', 700, 0]` in `retro/theme.js` item 4. Zero new colour tokens.
- **Retro values (Pass 2, Nicklaus approved):**
  1. **Mobile joined 2-team segmented switcher (`.gl-swc > .gl-sw`):** Single recessed well matching `TG-1` (`background: color-mix(in srgb, var(--blue-3) 62%, var(--black))`, `border: 2px solid var(--black)`, `border-radius: 4px`, `padding: 3px`, `gap: 3px`, `box-shadow: inset 0 1px 0 0 rgba(0,0,0,.75), inset 1px 0 0 0 rgba(0,0,0,.45), var(--sh-hard)`). Active tab (`aria-selected="true"`) uses Retro's native `var(--seg-on)` electric-blue gradient with crisp `2px` white inner rim and `--white` ink (`text-shadow: 1px 1px 0 var(--black)`); inactive tab sits transparent in the well with `--peri-lt` ink (`text-shadow: 1px 1px 0 var(--shk)`). Yellow active borders are never used.
  2. **Panels, rows & typography (`.pts.gls`):** Inherits `.pts` fixed sheet (`z-index: 999`, under Player Sheet `1000`, scrim `.gl-bk` `998`), `--blue-2` + `--gcg` plate, framed `.plp.gl-p` panels (`4px` corner, `--blue-3` + `--gcg` `.plh` strip), crisp `--white` `STARTERS` and `BENCH` headers & totals, and unified `--white` desktop `.gl-ths` scores (solid `--win`/`--loss` `W`/`L` pills carry win/loss color with `#000` ink and optical centering via `retro/theme.js`). Starter/bench rows zebra `--blue` (odd) / `--blue-2` (even) with `inset 0 1px 0 var(--blue-3)` hairlines; inline `FLEX` / `SFLX` slot tag (`.gl-flx`) uses `11px` uppercase `--display` in `--peri-lt` (`>= 4.80:1` on both zebra shades); negative scores (`.gl-pt.ng`) use crisp `--white` matching Player Sheet; `0.00` (`.gl-pt.z`) uses `--peri-lt`.
  3. **Resting clickable rows & Records rail:** Uniform `66px` `.gml.rcg .gmv` vertical rail across `HIGHEST SCORES` and `LOWEST SCORES` (`grid-template-columns: 34px minmax(0,1fr) 66px`, `min-width: 66px; text-align: center`); symmetric `›` chevron clearance (`16px` `var(--peri-lt)` on `.gml[data-gl]`, `.tqcg .sxr[data-gl]`, `.tqk[data-gl]`; hover `--blue` + `inset 3px 0 0 var(--yellow)`).

## Decisions (2026-12-31, Playoffs › Schedule Optimal starter tile; brief PO-S5)

- **Where:** `retro/theme.css` (`:root` + Playoffs › Schedule block).
- **What changed (old → new):** Replaced Deep Broadcast Teal (`--opt-bg: #155161; --opt-bd: #72e6ec`) with **Vibrant Broadcast Royal** (`--opt-bg: #203585; --opt-bd: var(--peri-lt)`):
  - Optimal starter tile (`.pane-po .psblk>.cr.lu.psr:not(.psh)>.psg.psopt:not(.psy)`): `background: var(--gcg), linear-gradient(to bottom, #2943a3, #172766)!important; box-shadow: inset 0 0 0 1px var(--peri-lt), var(--sh-1)!important`.
  - Legend swatch (`.pane-po .pskey .pssw`): `background: linear-gradient(to bottom, #2943a3, #172766)!important; box-shadow: inset 0 0 0 1px var(--peri-lt), var(--sh-1)!important`.
  - Optimal tile rank-chip inset ring (`.pane-po .psg.psopt:not(.psy) .psv .psk2:not(#_)`): `rgba(0,0,0,.55) → rgba(0,0,0,.65)`.

## Decisions (2026-12-31, FR-2d closure — Compare .csr/.cpk2/.ctg, Leaderboards framing, Points band frame, Playoffs Colors; brief FR-5)

- **Where:** `retro/theme.css` (`/* FR-5: Compare .csr/.cpk2/.ctg, Leaderboards framing, Points band frame, Playoffs Colors (Retro) */`), `retro/theme.js` (item 8 `gcFit`: includes `.cmx .mcmp:has(>.cpk2)>.mcr:not(.cpk2)>span`, `.cmx .mcmp .mcr.ctg>em` `--eml` excluding `.hrt,br`, and `--gcrs` rail snap over `:scope>.ctr>.mcr.ctg>em`), plus shared `pipeline/cmp_build.py`, `pipeline/lb_build.py`, `pipeline/new_tail.js`, and `pipeline/po_build.py`. Zero new colour tokens.
- **Retro values (Pass 2, Nicklaus approved):**
  1. **Compare `.csr` / `.cpk2` / `.ctg` framing:** Tokens `--gcrw: 58px` (`.csr`), `--gcrk: 104px` (`.cpk2`), `--gcrt: 60px` (`.ctg`). Single-row `36px` `.msh` strips (`--blue-3` + `--gcg`, `2px solid var(--black)`, `inset 0 -2px 0 0 var(--black)`, `2px 2px 0 0 var(--black)`, `16px` `--white` heading / `11px` `--peri-lt` right subtitle) joined to `2px`-framed `--blue-2`/`--blue` zebra bodies (`1.290:1`) and `--blue-3` `2px`-framed center rails (`--peri-lt`, `--eml` optical centring, `--gcrs` whole-device-px rail snap). Acquired picks `.pk.via` use solid `--peri` / `#000` (`8.28:1` vs dark `#000`-framed own picks), `.pk.faab` uses `--win` / `#000`, and `.csr .mby` uses `--blue-3` / `--peri-lt` with `1px` `--peri` rim (`7.81:1`).
  2. **Leaderboards `.pane-lb .lbt` framing:** Framed `.lbt` panels (`2px solid var(--black)`, `4px` corner, `--sh-hard`, `--blue-2` + `--gcg`) with a `--blue-3` + `--gcg` `.lbd` header strip (`16px` `--white` bold title over `12px` `--peri-lt` description, `inset 0 -2px 0 0 var(--black)`) and `--blue` / `--blue-2` zebra `.lbr` rows (`1.290:1`); Playoffs `.pfpp` remains untouched.
  3. **Points band `.mcr.ltot` own frame & pinned curtain:** Gave `.mcr.ltot.lsb` / `.lus-o .mcr.ltot:not(.lsb)` its own `2px solid var(--black)` frame, `--r-panel`, `--blue-3` + `--gcg` fill, and `--sh-hard` (`10px` resting padding); pinned `.stk` (`4px` padding, `inset 0 0 0 1px var(--peri)`) adds an opaque `18px` `var(--blue) var(--gcg)` `::before` top curtain and `< 1100px` `10.5px` `--blue` side masks preventing row bleed above or beside the band.
  4. **Playoffs lineup `Colors` (`Position | Team`):** Added `RKROW` `{k}col` (`Colors`, `#bcl-p/t` & `#pcl-p/t`) to fill the empty 2×2 left cell in `po_build.py`; darkened team-colored `.pq[class*=" t-"]` tiles use `color-mix(in srgb, var(--pc) 75%, #000)` (`var(--pc)` on `CIN`/`DEN`/`NO`/`PIT`) for `>= 4.65:1` contrast.
- **Checks (BBP Retro final build, real Martian Mono):** `retro/qa/darkink.py` `0 FAIL, 0 low-contrast` across `108` states (`402P` & `1440` across `matchups`, `playoffs`, `leaderboards`, `compare`); `tools/tilechk.py` & Retro `tilechk` `TOTAL 0 violations` across all 9 widths (`2,220` Retro + `1,110` BBP Classic checks); WebKit `webkit-2388` `473@3×` & `1440@2×` verified clean on Dynasty (`maxLines = 1` across `6/6` cells incl. `2027` 7 picks, `1st-rounders` `12.95/14.10px` clearances), Trades, and pinned `.mcr.ltot.stk` (`insideRow = false`).

## Decisions (2027-01-01, Game Day / Playoffs wrap-up bundle — FR-3ab, WP-3c (2), MU-15c (3), BL-1c (5), WP-2 (4); brief GD-1)

- **Where:** `retro/theme.css` (end of Game card framing block, around lines 1612–1648), plus shared `pipeline/po_build.py`, `pipeline/mu_build.py`, `pipeline/new_head.html`, `pipeline/readability.css`, `pipeline/po_results.py`, `pipeline/po_cols.py`, and `pipeline/psim.py`. Zero new colour tokens.
- **Retro values (Pass 2, Nicklaus approved):**
  1. **On-bye & `SIM SUB` player names + empty-bye omission (`WP-3c (2)`):** `.mbys .mbr:not(.none)` and `.mcr.mss .mbr` switched from `--yellow` to `--white` (`13.28:1` on `--blue-3`, `10.52:1` on `--blue-2`, `8.16:1` on `--blue`), with `.msf` in `--peri-lt` (`7.81:1` / `6.19:1` / `4.80:1`) and `font-variant-numeric: tabular-nums`. `mu_build.py` omits `.mbys` when both sides have `0` byes and emits `–` (`aria-label="None"`, `15px` line-height, `--peri-lt`) when one side has `0` byes; `new_head.html` scopes `.mbys:not(.mbys1):has(...)` so narrow `< 300px` cards stack cleanly into 1 column.
  2. **Multi-fill `SIM SUB` expansion & pair divider (`WP-3c (2)`):** `.mcr.mss` switched to `height: auto; min-height: calc(var(--gcrh) + 12px)` with `8px` vertical padding on `.mcr.mss>span` (preserving unbroken `>em` rail borders), `>span` flex alignment eliminating the `inline-flex` descender strut so 1-fill holds `50.00px`, `.mbl{display:inline-flex;gap:7px}`, and `html.retro:not(#_) .mcard>.mcmp>.mcr.mss .msp+.msp{border-top:1px solid var(--blue-3)!important;padding-top:7px}` (`7px / 1px / 7px` symmetric divider between fill pairs).
  3. **`FINAL` stored view, Playoff bench fallback, `.pbwp` floor & `psim` cache:** `po_build.py` omits `#pv-c`/`#pv-s`/`_SR`/`pa-*`/`pb-*`/`pw-*`/`p*` when `FINAL` is true (`#pv-b` checked); `po_results.py` falls back to `(PL.get(pid) or {}).get('team')` before `sch.get(tm)`; `po_cols.py` removes `.pbnr .pbwp{font-size:10.5px}` below `375px`; `psim.py` renames loop variable `k -> k_` so `psim.json` stores the 40-char SHA-1 key.
- **Checks (BBP Retro + Fixtures, real Martian Mono):** Card 1 1-fill `50.00px`, Card 2 2-fill `98.594px` (`87.75px` at `956L`) with `0px` rail seam (`emTopDiff = emBottomDiff = 0`), right-side `.mbl.msr` flush at `16px`, `.mbys1` stacked 1-col at `956L`, and `FINAL=True` verified under poisoned `dt-radios` across Chromium `360P–1440` & WebKit `473@3×`; `po_results.py` & `psim.py` (`<1ms` hit) unit-tested; `tilechk` `TOTAL 0 violations` across all 9 widths (`site/` & `site-classic/`); `retro/qa/darkink.py` `0 FAIL` (`402P` & `1440`).

## Decisions (2027-01-02, Pre-Championship Game Day & Fit bundle; brief GD-2)

- **Where:** `retro/theme.css` (`.gp.gpk` compact game-line override after GL-3 `@supports` block + `@container (max-width:299.98px)` `.mrow` narrow sidebar overrides), plus shared `pipeline/live.js`, `pipeline/new_tail.js`, `pipeline/readability.css`, `pipeline/mu_build.py`, and `pipeline/rebuild.py`. Zero new colour tokens, zero `retro/theme.js` edits.
- **Retro values (Pass 2, blind `pro` critique `0 BLOCKING`):**
  1. **Live slate status & totals (`PD-4b-b (3)`):** `live.js` `proj()` replaces `.slg > .ss` (`ss.replaceWith(ns)`) only when `className` or `textContent` changes, triggering `retro/theme.js` item 4's `MutationObserver` to recompute exact Martian Mono `--ix` (`LIVE -0.0569em`, `FINAL -0.0437em`, `UPCOMING -0.0088em`; `sx-bye` `Bye -0.0123em`), while patching `.slx` (`sx-*`), `.stl > .stc`, `.mcr.slh` (`SLATE` actuals + `.up`), `.mcr.slc:not(.sltw)` (`RUNNING TOTAL` actuals + cumulative `.dlt`), `.sltw > b.slw` hidden sizers, and `data-sw`.
  2. **Matchups sidebar `.mrow` `< 300px` (`SC-1` regression fix):** `@container (max-width:299.98px)` updates `html.retro .msch>.mrow` to `grid-template-columns:34px minmax(0,1fr) auto!important;column-gap:6px;padding:0 10px` (was `38px`), `.msc` `11px`, `.msc b` `11.5px`, `.msc>span` `0 2px`, `.msc .mdf` `margin-left: 4px`, `.mrun` `12.5px` (`minClear 6px` to grid track / `33.70px` `956L` & `24.47px` `1100` ink clearance on synthetic `167.58–132.12+35.46` vs `11-3`; `0` real collisions; `0px` diff at `1440`/`402P`).
  3. **`956L` `.gp.gpk` & `'Richar.'` (`MU-15c (7)`):** `html.retro .cr.lu .cnm:not(.psg) .gp.gpk .gha.ht:is(.h,.r){--gf:12.5px;margin:0 2px 0 0!important}` + `.gsep{margin:0 1px!important}` alongside `LUA['Richardson']='Richar.'` (`"go recs"`), `small:has(>.lmv){gap:4px}`, and `luDay`/`sm --lgf -> 11px` fallback; `956L` 17-week sweep drops `16 -> 0` `gameLine` overflows; synthetic `at TEN · Sa 4:30p` reads `gpSW=87 == gpCW=87` (`0` clip); note that pre-`injFit` Retro `__luReport` flags `over: true` (`38 > 37 + 0.5`) on `at CLE · 4:25 PM` & `at TEN · Sat 4:30 PM` before `injFit` shrinks `.inj` (`21.53 -> 18.02px`), resolving to `38 == 38` unclipped visually.
  4. **Picker `.g4r` wrapper & `Win chance` (`WP-3c (4)–(5)`):** `.g4r` flex wrapper inside `.g4t` holds `4px` (`360P–440P`), `3px` (`956L–1440`), and `2px` (plain `360` with `<=384px` `.g4m{width:auto}`, `.sc 15px`, `11px` `.g4o` floor) gaps across Chromium & WebKit `473@3×`/`1440@2×` (`g4rOver=0`, `maxBaseDiff=0`, `minFs=11px`); `"Sim win"` unified to `"Win chance"`.
- **Checks (BBP Retro Pass 2, real Martian Mono):** `check1_live_v2` `BUILD parity 0 diff` & 4-phase live replay pass; `tilechk` / `tilechk_r` `TOTAL 0 violations (tolerance 0.05px)` across all 9 widths (`site/` & `site-classic/`); `retro/qa/darkink.py` `0 FAIL` (`402P` & `1440`; `10` / `1` pre-existing low-contrast nodes); Pass 2 blind `pro` critique `0 BLOCKING` faults.

