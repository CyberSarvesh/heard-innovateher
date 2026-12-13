# Heard. Devpost draft

Draft text for the Devpost page. Edit the bracketed parts. Everything here is true of the current build; remove anything you do not want to claim.

## Tagline

Your symptoms are real. Heard makes them heard.

## Inspiration

Many women wait years for a diagnosis of conditions such as endometriosis, PCOS or thyroid disorders. In a ten-minute appointment it is hard to remember weeks of scattered symptoms, and "just bad periods" is an easy answer to give. We wanted a tool that turns everyday notes into something a doctor can read in one minute.

## What it does

- **Quick log.** Feeling, pain, energy, flow and a note, by voice or typing, in a few seconds.
- **Symptom tags.** A note such as "cramps again, worse on the left, skipped class" becomes editable tags. With no AI key or no network, a keyword extractor tags the note, so the app always works.
- **Patterns.** A cycle heatmap with phase labels and a plain sentence ("Your pain is usually highest around day 3"), a body map, a report card and a "What changed lately" card.
- **One-page brief.** A printable and downloadable PDF with a pain-by-day chart and, if you choose, your own words from the worst days.
- **Advocate mode.** Scripts and practice for when you feel dismissed.
- **Appointment mode.** A big-type summary to show on a phone.
- **Safety.** Rule-based red-flag checks that point to urgent care. They are keyword based and will miss unusual wording.
- **Hindi.** The navigation and Today screen can be switched to Hindi in Settings. [Needs a native-speaker check.]

## How we built it

Next.js 15, TypeScript, Tailwind and Framer Motion. All logs live in the browser (IndexedDB through Dexie). There is no account. With no AI key, no health data leaves the browser apart from what its speech service does for voice typing. With a key, note text and summary sentences go to Google Gemini. The pattern maths, safety rules and brief are plain tested code, not AI output. 160+ automated tests.

## Challenges

Making patterns readable (we rebuilt the heatmap so a person can read it without a legend lecture), keeping safety claims honest, and keeping the app useful with no AI key.

## What we learned

A tool for health advocacy needs to say what it does not know. Every screen that shows an estimate says it is an estimate.

## What is next

Clinician review of the scripts and red-flag rules, more languages, and encrypted optional sync.

## Honest limits (put these on the page)

- Demo, not legal or medical advice. All demo data is fake.
- Scripts and safety rules have not been reviewed by a clinician.
- Offline mode is built but only works in a production build.
- Hindi covers only part of the app.

## Built with

nextjs, typescript, tailwindcss, framer-motion, dexie, indexeddb, web-speech-api, react-pdf, vitest

## Links

- Code: [add the repo link when you make it public]
- Live demo: [add the deploy link]
- Video: [add the video link]
