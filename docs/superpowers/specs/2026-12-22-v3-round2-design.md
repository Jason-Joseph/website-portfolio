# v3 landing, round 2: motion, interactivity, logo

Builds on `2026-12-22-v3-landing-design.md` (still binding where this doc is silent).
Branch `v3-landing`; nothing merges to `main` until Jason promotes v3.

## Intent

Jason wants the v3 page to feel alive and premium on a first visit: subtle hover motion,
a console a recruiter can actually play with, a work section that opens on the flight
project, a signature JJT mark, and tidier experience figures. It must load fast and never
break during a visit.

## Decisions (Jason's)

1. **Hovers:** subtle, everywhere it helps: cards, links, buttons, chart bars.
2. **Logo:** direction "B · Back to back" from FigCraft (`v3-hero-directions.figcraft`,
   page "JJT logo"): a T crossbar capping two J's that stand close to the T stem and curl
   outward. Two drawings: a fine nav mark (thin bar, 13/160 stems) and a heavier app icon
   (20/160 stems, 14/160 bar, rounded dark square) for the favicon.
3. **Console = option A, pick a table.** The panel still auto-plays by default. A visitor
   can click the query and edit it; results update on every keystroke.
4. **The Signal and Selected work become one section**, opening with the flight project:
   its chart animates in and is interactive, then the project cards follow.
5. **Cards:** remove Agentic OS, Customer Churn and Vehicle Price. Five cards in the
   current card style: Superstore, Customer Retention, This Portfolio Site, Unfold, Kaching
   (all have covers).
6. **Skills:** cards with a sideways parallax.
7. **Education:** each school's logo (already in the repo: `public/logos/nus.png`,
   `public/logos/lse.svg`, already referenced by `content.education[].logo`).
8. **Experience:** figures no longer set large. Emphasis by something other than size.
9. **Remove the "Reduce motion" button.** Animations and interactivity are on by default.
10. **Fast load and no crashes.** (There is no backend: this is a static page.)

## Calls I made (correct any)

- **OS reduced motion still honoured, silently.** No button; a visitor whose device asks
  for reduced motion gets the still, complete page (the existing `html.reduced` path,
  set from `matchMedia` and updated if the OS setting changes). Everyone else gets full
  motion. Cost if wrong: one CSS block and a media listener to delete.
- **Sideways parallax = drift, not scroll-jacking.** The skills row translates sideways
  in proportion to the section's progress through the viewport while the page scrolls
  normally. No pinning. On touch screens under 720px it becomes a native horizontal
  scroll with snap points (no transform), which can't stutter or trap the scroll.
- **Experience emphasis:** figures at body size, weight 500, ink colour, with a thin
  accent-blue underline glow (`background` gradient under the text). No size change.
- **Work grid:** 6-column grid; the first three cards span 2 columns, the last two span 3.
  One column under 900px.
- **Nav:** links become Experience · Work · Skills · Education. "The Signal" stays as the
  opening block of Work (`#work`, with `#signal` kept as an anchor inside it).

## The console (option A)

Grammar, case-insensitive, whitespace-tolerant, trailing `;` optional:
`SELECT <column> FROM <table>` where `*` means `impact`.

| table | columns |
|---|---|
| `kpay`, `bca` | `impact` (today's rows) · `role` · `dates` · `tools` |
| `education` | `impact` (today's rows) · `degree` · `dates` · `details` |

- Every answer is **derived from `content.ts` at build/run time**, never retyped:
  `role` = role · company · location; `dates` = the entry's dates; `degree`/`details`
  from the education entries. `tools` is a short list per job, and a test asserts each
  tool name appears verbatim in that job's highlights (KPay: SQL, Python, Lark, Zapier,
  Google Apps Script, Google Sheets; BCA: Power BI, Excel, OutSystems).
- Anything that doesn't parse, or an unknown table/column, shows one muted hint row,
  e.g. `no table "kpya" · try kpay, bca, education` or `no column "salary" in bca · try
  impact, role, dates, tools`. Never an error, never a blank panel.
- Interaction: the query line is a real `<input>` styled as today's line, with a caret.
  Focus, typing or clicking a tab stops the auto-play for good; tabs fill the input with
  `SELECT impact FROM <tab>;`. A small mono hint under the bar on first load:
  "editable · try SELECT tools FROM bca". Works with keyboard and on phones.
- The input is capped (e.g. 80 chars). Rendering is escaped text only.

## The flight block (first in Work)

- The existing zero-baseline chart. On scroll into view: bars grow from 0 to their true
  height (one staggered pass), and the flight count counts up to 11,759,899.
- Hover, focus (bars are buttons) or tap a bar: it brightens and a readout shows
  `Fri · 44.9 min average delay`. Default readout is the worst day.
- Honesty rules unchanged: bars end at minutes/50 of the plot, no truncated axis, and the
  copy keeps "By six minutes. The day barely matters."

## Hovers (all subtle, ≤ 250ms, transform/opacity only)

Cards lift 3px, border brightens, and a soft light follows the cursor inside the card.
Text links draw an underline from the left. Chart bars brighten. Skill and education
tiles brighten their border. Buttons keep the magnetic lean.

## Load and resilience

- Content stays fully in the HTML (works with JS off). The script only enhances.
- Each enhancement (`panel`, `console`, `effects`, `chart`, `skills`) starts inside its
  own guard: a failure is logged with `console.error` and the rest keep running.
- Images: `loading="lazy"`, `decoding="async"`, explicit `width`/`height` so nothing
  shifts. Hero has no images.
- Fonts: self-hosted and `font-display: swap` (as now); only Latin subsets are fetched.
- Animation loops run only while their element is on screen (IntersectionObserver), so
  phones aren't kept busy.
- E2E keeps "no page errors" and adds: console edits (`SELECT tools FROM bca` shows
  Power BI), bad input shows a hint, 390px no overflow, nav mark and favicon present.

## Non-goals

No real SQL engine (no WHERE/ORDER BY). No sound. No persistence. No changes to v2 at `/`.
No new claims or figures: every number still comes from the CV.

## Left to the builder

Exact easing curves and stagger timings within the limits above; hint-row wording within
the examples' tone; card light radius and opacity.

## Builder-check answers (my calls unless marked)

1. **Logo geometry** (from the FigCraft drawings, 160×160 viewBox, stroke = `currentColor`,
   no fill, butt caps). Nav mark, used inline in the nav at ~22px tall:
   `M18 30H142` (stroke 5) · `M80 30V134` (13) · `M59 30V110C59 132 45 142 31 138` (13) ·
   `M101 30V110C101 132 115 142 129 138` (13).
   App icon / favicon: rounded square `rx 36`, fill `#08090b`, 1.5px stroke `#ffffff24`, ink
   `#f2f2f0`: `M22 34H138` (14) · `M80 34V126` (20) · `M44 34V104C44 126 30 134 12 132` (20) ·
   `M116 34V104C116 126 130 134 148 132` (20).
   Ship `public/jjt-icon.svg` plus a 180px `public/jjt-touch-icon.png`; `v3/index.html` links
   both. v2's `favicon.svg` is untouched.
2. **Removed cards are hidden in v3 only.** v2 still reads `content.projects`, so add a v3-only
   flag `hideV3: true` to Agentic OS, Customer Churn and Vehicle Price. `content.ts` keeps them.
3. **No "more" list in v3.** `pickWork` returns every non-story, non-`hideV3` project as a card,
   in content order: Superstore, Customer Retention, This Portfolio Site, Unfold, Kaching. All
   five use the same cover-image card.
4. **Chart becomes a real control.** Drop `aria-hidden` and the sr-only table. Each bar is a
   `<button>` with `aria-label="Friday, 44.9 minutes average delay"`; the readout is an
   `aria-live="polite"` line that changes only when the visitor picks a bar (never on a timer).
   With JS off the readout shows the worst day and every bar's value label stays visible.
5. **Console auto-play stops for good** on focus, input or tab click, and never restarts (a
   failed parse just shows the hint). Under OS reduced motion the panel shows the first query
   complete and still, and the input stays editable.
6. **Row shapes for the new columns** (value · label · source), all derived from content:
   - `role`: role · company · location
   - `dates`: dates · role · location
   - `tools`: one row per tool: tool · "" · shortName
   - `education.degree` / `.dates` / `.details`: one row per school: that field · institution
     (short) · dates
   A column that exists in another table (e.g. `role FROM education`) gets the "no column" hint
   listing that table's columns.
7. **Icons:** SVG favicon plus the 180px touch PNG (point 1). E2E checks both links resolve.
8. **Skills on desktop:** five cards ~320px wide in one row that bleeds past the content width;
   the drift distance is (row width − viewport width + side padding), so every card is fully in
   view at some point while the section scrolls past. If the row already fits (very wide
   screens), the drift is a gentle 80px. Section height stays natural (no pinning).
