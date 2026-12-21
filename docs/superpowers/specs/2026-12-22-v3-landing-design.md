# v3 landing page — "Query" design

Date: 2026-12-22 · Branch: `v3-landing` · Status: awaiting Jason's approval of this doc

## Intent

A fresh v3 of the portfolio, not built on v2 "Brick City" or the earlier v3
prototypes in `prototypes/v3/`. It is for Singapore recruiters, who give a
candidate 30–60 seconds. In that time they should learn who Jason is, where
he has worked, what he can do and what he studied, and come away thinking
the site looks premium and expensive. Polish comes from restraint and finish,
not effects for their own sake. Interactions are subtle but worth noticing.

## Goals

- Within the first screen, a recruiter knows: name, role (Data Analyst),
  domain (fintech and banking), city (Singapore), and two real figures.
- The page reads top to bottom in the order a recruiter checks: experience,
  proof of work, skills, education, contact.
- It looks expensive: one palette, one light source, deliberate type, fine
  details (hairlines, grain, rim light).
- It works at 390px wide and has a full reduced-motion path.

## Non-goals

- No portrait anywhere in the hero. Jason ruled this out.
- Motion outside the hero is not part of this round. Sections get layout
  first; animation is added section by section later ("we'll add the
  animations later as we ship").
- No new copy beyond what is listed under "Copy" below.

## Anti-goals (a failure even if it works)

- Any fabricated or embellished fact: testimonials, client logos beyond
  employers, publications, awards not in `content.ts`, or reshaped figures.
- Any mention of work status or visa. `contact.availability` is not rendered.
- A Signal chart with a non-zero baseline, or one that dramatises the ~6
  minute spread.
- Looking like a generic SaaS template: the serif-led type and the
  `career.sql` panel are what make it his.

## Constraints

- `src/content.ts` is the only source of copy and figures. v3 reads from it;
  it does not copy strings into markup (the existing `prefillHero` Vite
  plugin pattern may be reused to bake hero text into HTML for first paint).
- Deployed on Vercel with Vite (`vercel.json`). The live v2 must keep working
  unchanged until Jason decides to promote v3.
- Rules in `PRODUCT.md` stay binding (data honesty, silence on status/visa,
  390px, reduced motion).

## Approaches considered

1. **Row 1 — object-led "Data Sculpture".** A three.js cube of 125 blocks
   carrying four figures, coming apart on scroll. Strongest first
   impression, but the material still reads as grey plastic and needs a
   further rendering pass; heavier on phones.
2. **Row 2 — type-led "Query" (chosen).** Large serif headline over a
   near-black field with one cool light, and a glass `career.sql` panel that
   types queries and returns real figures. Closest to finished quality, light
   to load, and the panel is a data analyst's motif rather than decoration.
3. **Hybrid.** Row 2 layout with a small Row 1 cube as the centrepiece.
   Possible later; more work than either alone.

Jason picked Row 2 after seeing both live samples (2026-12-22). The working
reference is the spike at `prototypes/v3/query/index.html` (copied from the
session sample); it is throwaway and is ported, not kept as-is.

## Visual system (decided by the sample)

- **Palette:** background `#08090b`; ink `#f2f2f0`; soft `#a3a6ad`; muted
  `#6b6f78`; hairlines white at 8% and 14%; one accent light
  `rgb(154,182,255)` used only for glow, rim light, the prompt glyph and the
  status dot.
- **Type:** Instrument Serif for the headline, section headings and large
  figures (italic for the second headline line); Inter for body and UI;
  JetBrains Mono for small labels, the SQL and metadata. Self-host all three
  with `@fontsource` (the sample used Google Fonts only as a shortcut).
- **Atmosphere:** 64px hairline grid masked to fade out from the top; a
  brighter copy of the grid revealed in a ~260px circle under the cursor;
  a soft beam of the accent light behind the headline; 6% film grain.
- **Section label motif:** each section opens with a mono label such as
  `// experience`. The SQL panel itself appears only in the hero.

## Page structure

```
nav: mark + name · Experience  Work  The Signal  Skills · [Email me]
HERO       eyebrow · headline · one-line intro · Email / CV · career.sql panel
EXPERIENCE // experience — KPay, BCA
THE SIGNAL // the signal — flight-delay story
WORK       // selected work — 3 featured + 5 more
SKILLS     // skills — 5 categories
EDUCATION  // education — NUS, University of London
CONTACT    "Let's talk." · email · LinkedIn · GitHub · CV
```

### Nav
Fixed. Transparent at the top; once scrolled past 24px it gains a frosted
background (`rgba(8,9,11,.72)`, blur 14px) and a bottom hairline. Centre
links sit in a pill; hidden below 720px (the phone menu is left to the
builder, see below). "Email me" is a `mailto:`.

### Hero
- Eyebrow pill: `Data Analyst · Fintech & Banking · Singapore`, built from
  `profile.title` and `contact.location` (the "Fintech & Banking" part is
  existing copy from v2's hero).
- Headline: "Numbers made legible. *Decisions made easier.*" (already Jason's
  headline on the live site). Each word rises out of a blur in sequence.
- Intro: **name** + first sentence of `profile.tagline`.
- Buttons: Email me (`mailto:`), Download CV (`/Jason-Joseph-Tjiadi-CV.pdf`).
  Both lean slightly toward the cursor.
- `career.sql` panel: window bar, a typed query, result rows, and tabs
  `kpay · bca · education` showing which query is active. It cycles:
  - `SELECT impact FROM kpay;` → 10,000+ merchants analysed · ~21% average
    GPV growth supported · 500+ merchants on automated GPV alerts
  - `SELECT impact FROM bca;` → 200,000 high-net-worth customers profiled ·
    ~10% average YoY sales uplift identified · 20+ merchant partners analysed
  - `SELECT * FROM education;` → First Class (BSc, University of London ·
    LSE) · 4.6 / 5.0 (Master of Communication, NUS)

  Every figure is taken from `content.ts` experience highlights and
  education. Each row also carries a small mono source note (e.g.
  "programme strategy", "pricing & routing", "Apps Script"), and each query
  a meta line (e.g. "Singapore · 2025–26"). These come from wording already in
  the highlights and dates, and were in the sample Jason approved. Store the
  panel as a new additive field in `content.ts` (`queryPanel`: query, meta,
  rows of value / label / source), placed beside `experience` and
  `education`. v2 ignores it. Behaviour: tilted back 24° on load, eases flat as the user scrolls
  the first 60% of a screen, and follows the cursor by a few degrees with a
  moving sheen. Under reduced motion it shows the first query complete and
  still.

### Experience
Two cards, KPay then BCA. Each: role, company, dates, city, and the
`highlights` from `content.ts`. The leading figure in each highlight is set
large in the serif. Company logos from `public/logos` may be used small.

### The Signal
Jason's flagship project: 11,759,899 flights, average minutes of delay per
weekday. Bar or column chart from a **zero baseline** to `signal.axisMax`
(50), Friday (worst) and Saturday (best) highlighted, with `signal.method`
and a link to `signal.notebook`. The ~6 minute spread is stated plainly, not
dramatised. The flight project row is not repeated in Work (`story: true`).

This round it is a **static layout**: the chart beside v2's story lines shown
all at once. v2's timed step-through, animated counter and click-to-focus
bars are motion and come later. The story lines are existing site copy, but
they live in `src/v2/main.js`; move them into `content.ts` (`signal.beats`)
so both versions read one source. Drop the beat that says "Every tower in
the city is to scale", which describes v2's city and is untrue on v3.

### Selected work
The first `FEATURED_PROJECTS` (3) non-story projects as large cards with
their cover image (`public/thumbs/*.webp`), description, tags and link:
currently Superstore, Customer Retention and This Portfolio Site. The
remaining five as a compact list (title, one line, tags, link). Projects
keep their `kind` (data / ai) grouping only if it reads clearly; otherwise a
single list.

### Skills
The five `skills` categories, each a heading with its items as mono tags.

### Education
One line each: institution, degree, dates, details (`GPA 4.6 / 5.0`;
`First Class Honours · Studied at SIM …`).

### Contact
Large serif heading **"Let's talk."** — the only new copy in v3. Below it:
email, LinkedIn, GitHub and the CV. `contact.phone` and
`contact.availability` are not shown.

## Copy

All copy comes from `content.ts` or the existing site, except:

- the contact heading "Let's talk.", which Jason approved with the page
  outline;
- a v3 description for "This Portfolio Site" (proposed, in this doc for
  approval; it scored 5/5 on the slopmonster lint):

  > The site you're on: a dark, type-led page whose centrepiece is a SQL
  > console that types queries against this career and answers with the
  > figures from the CV. Built in TypeScript on Vite and shipped end-to-end
  > with Claude Code.

  Tags become `Claude Code`, `TypeScript`, `Vite`. The "You're on it" badge
  stays (still true). The cover is replaced with a screenshot of the built v3
  hero once it exists.

  v2 still reads the same entry and its text would then be untrue on v2. So
  the v3 text goes in a v3-only field (`descriptionV3`, plus `tagsV3` and
  `imageV3`) that v3 prefers when present, and the v2 text stays as it is
  until promotion, when the v3 values replace it.

## Decided by Jason

- Row 2 "Query" direction over Row 1 and the hybrid.
- No portrait in the hero.
- Page outline and section order as above.
- Motion for sections beyond the hero comes later.

## Calls made during design (open to correction)

- **Build approach:** vanilla TypeScript + CSS on Vite, like the live v2
  (`src/v2/main.js` reading `content.ts`), not React. `App.tsx` and
  `src/components/` are v1 leftovers, not the live site. GSAP and Lenis are
  already dependencies if later motion needs them.
- **Alongside v2:** v3 lives in its own folder (`src/v3/`) with its own HTML
  entry at `/v3/`. The work stays on the `v3-landing` branch and is reviewed
  on that branch's Vercel preview. It is **not merged to `main`** until Jason
  promotes it, so production never serves `/v3/`. Promotion (v3 to `/`,
  then merge) is a separate, later step Jason triggers.
- **Reduced motion:** PRODUCT.md asks for `prefers-reduced-motion` plus a
  footer toggle, so v3 gets a slim footer under Contact with that toggle.
  One shared "reduced" state (a class on `<html>`) turns off the word blur,
  panel typing and tilt, cursor grid, sheen and magnetic buttons.
- **Headline and "Fintech & Banking":** these are hardcoded in v2's
  `index.html`. They count as existing copy; add them to `content.ts`
  (`profile.headline`, `profile.domain`) so v3 reads them from the source.
  The additions are additive; v2 keeps working unchanged.
- **Featured projects:** the existing `FEATURED_PROJECTS = 3` order stays
  (Superstore, Customer Retention, This Portfolio Site). Its current entry
  describes v2's three.js city, so Jason chose to rewrite it for v3 (see Copy).
- **Phone number** is left off the page.

## Left to the builder

- Phone navigation (the centre links hide below 720px; a simple menu or none).
- Exact spacing, card styling and breakpoints within the visual system.
- How the panel rows are wired to `content.ts` (derived vs. a small adjacent
  structure), as long as figures cannot drift from the source.
- SEO/meta for `/v3/` (can mirror the live `index.html`, `noindex` until
  promotion).
