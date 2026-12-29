# Portfolio

The personal site of Prashant Aditya. One Next.js app: the same server renders the page and answers the console.

- **The page** is prerendered and refreshed every hour, so the Sift commit chart stays current.
- **`GET /api/ask?q=...`** ranks the facts on the site against a question with BM25. It needs no model, database or key.

## Run it

You need Node 24.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # search tests
npm run build    # production build
```

## Change it

| To change | Edit |
|---|---|
| Any text, number or link | `src/lib/content.ts` (the page and the console both read it) |
| The hero panels | `src/app/page.tsx` |
| Colours and layout | `src/app/globals.css` |
| The reactor | `src/lib/reactor.ts` |
| The preview image for shared links | `src/app/opengraph-image.tsx` |

There are no environment variables. On Vercel, the site takes its address from `VERCEL_PROJECT_PRODUCTION_URL`.
