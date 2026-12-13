<div align="center">

# Heard<span style="color:#e07a5f">.</span>

**Your symptoms are real. Let's make them *heard*.**

Heard turns everyday symptom notes into a clear, one-page brief, so women walk into appointments with evidence and walk out with answers.

*Built for the InnovateHER hackathon (Girls Who Code) · Track: Women's Health & Wellness*

![Next.js](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8) ![Local first](https://img.shields.io/badge/data-stays%20on%20your%20device-81b29a) ![Not medical advice](https://img.shields.io/badge/not-a%20diagnosis-e07a5f)

</div>

---

## Contents

1. [Screenshots](#screenshots)
1. [The problem](#the-problem)
2. [What Heard does](#what-heard-does)
3. [Features](#features)
4. [Safety](#safety)
5. [Privacy](#privacy)
6. [How it works](#how-it-works)
7. [Tech stack](#tech-stack)
8. [Getting started](#getting-started)
9. [Project structure](#project-structure)
10. [Demo data](#demo-data)
11. [Design system](#design-system)
12. [Accessibility](#accessibility)
13. [Current status and known gaps](#current-status-and-known-gaps)
14. [Roadmap](#roadmap)
15. [Sources](#sources)
16. [AI disclosure](#ai-disclosure)
17. [Disclaimer](#disclaimer)

---

## Screenshots

All data shown is made-up demo data.

| Landing | Patterns |
|---|---|
| ![Landing page with a sample doctor brief](docs/screenshots/landing.png) | ![Cycle heatmap and body map](docs/screenshots/insights.png) |

| Doctor brief | On a phone |
|---|---|
| ![One-page brief with a pain-by-day chart](docs/screenshots/brief.png) | <img src="docs/screenshots/appointment-phone.png" alt="Big-type summary on a phone" width="260"> |

---

## The problem

Many women struggle to get their symptoms taken seriously. Conditions such as endometriosis, PCOS, PMDD, thyroid disorders and autoimmune diseases can take years to diagnose.

Part of the reason is simple. In a ten-minute appointment, a patient has to recall weeks of scattered symptoms from memory.

| What goes wrong today | What it costs |
|---|---|
| Symptoms are remembered vaguely ("tired... sometimes cramps?") | The doctor hears a vague story |
| Cycle-linked patterns go unnoticed | The pattern that points to a cause is missed |
| Patients lack the medical words that get attention | Pain is described as "just bad periods" |
| Patients who are dismissed do not know how to push back politely | They leave without answers |
| Period trackers track *periods*, and many sell data | The whole picture is never recorded |

## What Heard does

Heard is an **advocacy tool**, not another period tracker. It turns lived experience into doctor-ready evidence.

```
Log in seconds  ->  AI tags the symptoms  ->  Patterns appear  ->  One-page brief  ->  Words to speak up
```

**Persona:** Priya, 19, a college student. She has had painful periods since 14 and was told it is normal. She misses classes every month and has a gynecologist appointment in two weeks. This time she wants to be taken seriously.

## Features

### Quick log
- Overall feeling (1-5), pain (0-10), energy (1-5), bleeding (none, spotting, light, medium, heavy) and a free-text note.
- The pain slider changes color from sage to honey to terracotta to deep berry as it moves.
- **Talk it out:** a breathing mic orb that uses the browser's Web Speech API (English or Hindi). Speech is added to what you already typed. Typing always works as a fallback.
- Log a day you missed with the **Logging for** date, and delete any entry that is wrong.

### AI symptom extraction
- Your note becomes tagged symptoms with body area, side, severity and confidence, for example `pelvic pain · left · 7/10`.
- Tags pop in one by one. Every tag can be removed.
- Without an API key, with no network, or if the AI call fails, a keyword extractor on your side tags the note. It understands "no cramps" and "not pregnant".

### Patterns and insights
- **Timeline:** daily cards with cycle-day badges and symptom chips. Filter by symptom.
- **Cycle heatmap:** one row per cycle, one cell per cycle day, colored by pain. Numbers are printed in the cells, so color is never the only signal.
- **Body map:** a line-art silhouette with glowing hotspots. Brighter means logged more often.
- **Insight cards:** up to five plain-language sentences, such as "Pelvic pain appeared within 3 days before to 2 days after your period starting in 3 of 3 cycles."
- **Days affected:** missed school days, missed work days and cancelled plans.
- **Report card:** high-pain days, good days, average and worst pain, and a 30-day trend.
- **Cycle ring** and a gentle weekly **flower streak** on Today. A missed day never shows a zero.

### Doctor visit brief
- Pick a date range, a reason for the visit, what you have tried and your top concern.
- Get a one-page brief: reason for visit, key symptoms table, cycle-linked patterns, impact on daily life, treatments tried and suggested questions.
- A 4-step wizard with a live preview. **Download a real PDF**, print it, or copy it as text.
- **Pain by day:** a small chart of every day in the range, with period starts marked, so the pattern is visible in seconds.
- **In my own words:** up to three notes from the worst days. You can switch this off, and notes that mention self-harm are never included.
- Footer on every brief: *"Patient-reported log generated with Heard. Not a diagnosis."*

### Advocate mode
- 22 respectful, assertive scripts in five groups: feeling dismissed, asking for a test, asking for a referral, pain management and second opinion.
- Describe what happened and Heard suggests the 2-3 most relevant scripts.
- Copy any script, or add it to your brief.
- **Practice mode:** rehearse with a pretend doctor in 3 situations ("it's normal", "it's stress", the rushed visit). Each reply is explained, and you get a score and your strong lines to copy.

### Guided tour and day details
- **60-second tour** from the landing page: loads the demo data and walks through six screens with a small card. Press Esc to leave.
- **Day details:** tap or press Enter on any heatmap square to open that day's note, tags and numbers.

### Appointment mode
A big-type summary of your top symptoms, pattern, impact and three questions, made to show on your phone across the desk. Opens from the Brief page.

### Settings
Light and dark theme (follows your system until you choose), add or remove period start dates, **load or remove demo data** (your own entries are kept), **export to JSON**, **restore from an export**, and **delete everything**.

## Safety

Safety checks are **plain rules in code, not AI**, so they are predictable and testable. See `lib/redFlags.ts`.

| Signal | Example trigger |
|---|---|
| Very heavy bleeding | Soaking a pad or tampon every hour |
| Fainting | "fainted", "passed out" |
| Sudden severe pain | Pain 9-10 with "sudden" |
| Pain with fever | Pain 6 or more with "fever" |
| Possible pregnancy with severe pain | Pain 7 or more with a pregnancy mention |
| Thoughts of self-harm | A calm banner with a link to [findahelpline.com](https://findahelpline.com) |

When a signal appears, Heard shows a calm banner that recommends urgent medical care or the local emergency number. **Heard never states a diagnosis.** It only says that patterns are worth discussing with a doctor.

## Privacy

- All logs live in your browser (IndexedDB). There is no account and no server database.
- With an AI key set, two things are sent to Google Gemini: the text of the note being tagged, and the summary sentences on Insights (symptom names and counts) to be reworded. No account or name is attached, but a note contains whatever you type in it.
- Voice typing uses the browser's speech service, which in some browsers sends audio to the browser maker.
- The AI key stays on the server in an environment variable and is never sent to the browser.
- You can export or delete everything at any time in Settings.

## How it works

The key design rule: **the AI never invents numbers.**

```
                 +-----------------------+
 note text  -->  |  /api/extract (AI)    |  -->  Zod checks the JSON  -->  tags saved in IndexedDB
                 +-----------------------+            (retry once, else save raw note)

 saved logs -->  lib/insights.ts (code)   -->  facts with exact numbers
                                                   |
                                                   v
                                     /api/phrase-insights (AI)
                              rewrites the wording only. If a number, side or
                              symptom changes, the rewrite is thrown away.
```

- **Extraction** (`app/api/extract`): the prompt forbids diagnosing and inventing symptoms. The reply is validated with Zod. If the AI fails twice, the keyword extractor is used.
- **Insights** (`lib/insights.ts`): symptom frequency, average severity, cycle alignment (symptom present within 3 days before to 2 days after the period start, in at least 60% of cycles), side bias and days affected are all computed in code.
- **Phrasing** (`app/api/phrase-insights`): the AI only rewords. A guard (`lib/phrase.ts`) checks that no number is changed, dropped or added, and that sides and symptom names are unchanged. If not, the original sentence is used.
- **Brief**: built from the computed stats and your answers. No AI is needed to produce it.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3 with CSS variable design tokens |
| Motion | Framer Motion, with `prefers-reduced-motion` respected |
| Storage | Dexie.js on IndexedDB |
| AI | Google Gemini (`gemini-flash-latest` by default), called from server routes |
| Validation | Zod |
| Voice | Web Speech API |
| Icons | Lucide |
| Charts | Custom SVG (heatmap, body map) |

## Getting started

**Requirements:** Node.js 20 or newer.

```bash
git clone https://github.com/CyberSarvesh/heard-innovateher.git
cd heard-innovateher
npm install
npm run dev
```

Open <http://localhost:3000>, then press **Try with demo data**.

### Optional: real AI extraction

Create a file named `.env.local` in the project root:

```
GEMINI_API_KEY=your-key-here
# GEMINI_MODEL=gemini-flash-latest
```

Get a free key from [Google AI Studio](https://aistudio.google.com/). Never commit `.env.local`. It is already in `.gitignore`.

Without a key, Heard uses its keyword extractor, and insight sentences stay in their plain computed form. The AI path has not been run against a live key since the model change.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build and type check |
| `npm start` | Run the production build |
| `npm test` | Run the automated tests |

### Browser notes
Voice input needs a browser with the Web Speech API (Chrome and Edge work best). Other browsers can still type notes.

## Project structure

```
app/
  page.tsx                  Landing page
  layout.tsx                Fonts and root layout
  globals.css               Design tokens, paper grain, motion, print styles
  app/                      The app (tab bar on mobile, sidebar on desktop)
    page.tsx                Today: quick log, orb, today's chips
    timeline/               Timeline
    insights/               Insight cards, heatmap, body map, top symptoms
    brief/                  Brief wizard and live preview
    advocate/               Script library
    settings/               Theme, cycles, demo, export, delete
  api/
    extract/                AI symptom extraction
    phrase-insights/        AI rewording of computed facts
components/                 Shell, Onboarding, Orb, Chips, Heatmap, BodyMap, RedFlagBanner
lib/
  types.ts                  Log, Symptom, Cycle
  db.ts                     Dexie database, export, delete
  redFlags.ts               Rule-based safety checks
  insights.ts               Deterministic stats and facts
  extract.ts                Prompt, Zod schema, offline fallback
  scripts.ts                Advocate scripts and ranking
  demoData.ts               Priya's 3 months
```

## Demo data

**Settings -> Load demo data** adds about 70 logs over three 29-day cycles for Priya:

- Pelvic pain 7-9/10, worse on the left, around the start of every period.
- Fatigue and bloating rising before each period.
- Lower back pain alongside pelvic pain.
- Pain during exercise twice.
- Four missed school days.
- Realistic student notes, such as "skipped chem lab, couldn't stand up straight".

The data is generated in code. It is fake and for demonstration only.

## Design system

The look is **warm editorial calm**: a well-made journal, not a hospital or a generic dashboard.

| Token | Light | Dark |
|---|---|---|
| Background | `#FBF7F2` cream | `#16121A` |
| Ink | `#2A1F2D` plum-black | `#F4EDE6` |
| Primary | `#7A3E65` mulberry | `#C98BB4` |
| Accent | `#E07A5F` terracotta | `#F09A80` |
| Calm | `#81B29A` sage | `#93C5AC` |
| Sun | `#F2CC8F` honey | `#E8C07D` |

Fonts: Fraunces for headings, Inter for text, Geist Mono for numbers. Cards have 20px corners, buttons and chips are pills, and the background has a faint paper grain.

## Accessibility

- A "Skip to content" link, a labelled flow group, and focus rings on slider thumbs. Full keyboard navigation with visible focus rings. Heatmap squares and the day sheet work with the keyboard (Enter to open, Esc to close).
- Colour contrast is tested in code for both light and dark themes (`tests/contrast.test.ts`).
- Labels on sliders and the mic orb, and `aria-live` style alerts for safety banners.
- Color is never the only signal: the heatmap prints numbers and the body map has text descriptions.
- Animations stop when the system asks for reduced motion.
- A formal audit (Lighthouse and a screen-reader pass) has **not** been done yet.

## Current status and known gaps

Honest list of what is and is not done:

- [x] Logging, voice, AI tags with editable chips
- [x] Timeline, heatmap, body map, insight cards
- [x] Brief with print and Save as PDF
- [x] Advocate mode, settings, demo data, onboarding, landing page
- [x] Rule-based safety checks
- [x] Checked in a browser at 390 px wide: no sideways scroll on any page. Offline mode needs a production build and has not been tested
- [x] 170+ automated tests (`npm test`): safety rules with "must not catch" cases, local dates, insights, cycle, stats, brief, PDF, backup, AI guard
- [x] Real PDF download (react-pdf). Print and copy still work too
- [ ] Advocate scripts are ranked by keywords, not by AI
- [ ] Safety rules are keyword based and will miss unusual wording
- [ ] Scripts and safety rules have not been reviewed by a clinician
- [ ] You can delete an entry but not edit it in place
- [ ] Hindi covers only the navigation and Today screen; the safety messages are English only
- [ ] The PDF font cannot draw Hindi text
- [ ] `npm audit` reports a PostCSS issue inside Next 15. It concerns build-time CSS processing; the fix is a Next 16 upgrade, not done yet
- [ ] Not deployed yet

## Demo script (about 2 minutes)

1. Open Settings and press **Load demo data**. All data is fake.
2. Today: move the sliders, pick a flow, press **Save log**. A "Saved on this device" note appears.
3. Insights: show the report card, heatmap and body map.
4. Brief: show the one-page brief and download the PDF.
5. Advocate: show a script for a visit where you feel dismissed.
6. Say it out loud: demo only, not legal advice, not medical advice.

## Roadmap

- Deploy, and link a short demo video
- Safety messages and the rest of the app in Hindi, then Spanish
- Edit an entry in place
- Appointment reminder
- Clinician-reviewed script library
- Optional encrypted sync

## Sources

These are the sources behind the numbers on the landing page. Numbers are not used without one.

1. World Health Organization. [Endometriosis fact sheet](https://www.who.int/news-room/fact-sheets/detail/endometriosis). About 1 in 10 women of reproductive age are estimated to be affected, and long diagnostic delays are common.
2. Nnoaham KE et al. *Fertility and Sterility*, 2011, a multi-country study reporting a mean delay of 6.7 years from first symptoms to surgical diagnosis. Quoted in the [2011 World Congress of Endometriosis workshop report](https://pubmed.ncbi.nlm.nih.gov/23427182/).
3. Hoffmann DE, Tarzian AJ. [The girl who cried pain: a bias against women in the treatment of pain](https://digitalcommons.law.umaryland.edu/fac_pubs/145/). *Journal of Law, Medicine and Ethics*, 2001;29(1):13-27.
4. De Corte P et al. [Time to diagnose endometriosis: a systematic literature review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11625652). *BJOG*, 2024. Background on how long diagnosis takes in different regions.

## AI disclosure

- **Coding agent:** Kiro, used to write the app code from a spec drafted with Claude.
- **LLM API:** Google Gemini, used at runtime for symptom extraction and sentence rewording.
- **Generated assets:** none. Illustrations are hand-written SVG.

## Disclaimer

Heard organises what you tell it. It is not a medical device. It does not diagnose, treat or replace a doctor. In an emergency, call your local emergency number.

---

<div align="center">

*Heard. Because your symptoms are real.*

</div>
