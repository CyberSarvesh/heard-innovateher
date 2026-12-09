# Heard

Turns everyday symptom notes into a one-page brief for your doctor. Private, local-first. Not a diagnosis tool.

## Run

```
npm install
npm run dev
```

Open http://localhost:3000. Click **Try with demo data** to see Priya's 3 months.

## AI key (optional)

Create `.env.local` with:

```
GEMINI_API_KEY=your-key
```

Without a key, a simple offline keyword extractor is used so the app still works.

## Notes

- Data lives in the browser (IndexedDB). Nothing is stored on a server.
- Red-flag safety checks are plain rules in `lib/redFlags.ts`, not AI.
- Insight numbers are computed in `lib/insights.ts`. AI only rephrases them, and any rewrite that changes a number is thrown away.
- The brief exports with Print, then Save as PDF.
- Sources on diagnostic delay: add 1-2 real citations here before submitting.
