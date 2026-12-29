# Portfolio

The personal site of Prashant Aditya. One Next.js app: the same server renders the page and runs its live demo.

- **The page** is prerendered. The reactor's first result is a real run made during the build.
- **`GET /api/run?fault=down|slow|none`** sends 12 requests down two lanes while a simulated service fails, and streams each outcome as a line of JSON. One lane calls the service directly. The other has a deadline, a backup and a circuit breaker. A run takes about two seconds and keeps nothing afterwards, so visitors can't affect each other.

## Run it

You need Node 24.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # breaker, demo and wording tests
npm run typecheck
npm run build      # production build
```

## Change it

| To change | Edit |
|---|---|
| The stories and projects | `src/app/page.tsx` |
| Name, headline and links | `src/lib/profile.ts` |
| How the demo behaves | `src/lib/burst.ts` and `src/lib/breaker.ts` |
| What the demo says | `src/lib/report.ts` and `src/components/LiveSystem.tsx` |
| Colours and layout | `src/app/globals.css` |
| The reactor drawing | `src/lib/reactor.ts` |
| The preview image for shared links | `src/app/opengraph-image.tsx` |

There are no environment variables. On Vercel, the site takes its address from `VERCEL_PROJECT_PRODUCTION_URL`.
