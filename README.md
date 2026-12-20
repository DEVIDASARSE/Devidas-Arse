# Devidas Arse — Portfolio (Next.js)

Dark-and-gold portfolio with two modes: **DEV** (`/`) and **EDIT** (`/edit`, video editing).
Next.js App Router · TypeScript · Tailwind CSS v4 + custom CSS tokens · GSAP · Lenis · Vitest.

## Run
```bash
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production check
npm test                     # unit + API route tests
```

## Environment variables (names only; set real values in Vercel → Settings → Environment Variables, then **Redeploy**)
| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (e.g. `https://devidasarse.com`). Drives canonicals, sitemap, OG and JSON-LD. |
| `GEMINI_API_KEY` | AI assistant (free key at aistudio.google.com). Server-side only. |
| `GEMINI_MODEL` | Optional. If the model is retired the route automatically tries `gemini-flash-latest`, `gemini-2.5-flash`, … |
| `GROQ_API_KEY` | Optional second AI provider (free at console.groq.com). Used if Gemini fails or is out of quota. |
| `OPENROUTER_API_KEY`, `OPENAI_API_KEY` | Optional extra providers. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | **Most reliable contact delivery.** Your Gmail address and a 16-letter App Password (Google Account → Security → 2-Step Verification on → App passwords). Mail arrives in your own inbox; Reply goes to the visitor. |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | **Easiest contact form delivery** (free at web3forms.com, the key is meant to be public). |
| `RESEND_API_KEY` | Alternative contact delivery via Resend. Server-side only. |
| `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Recipient and sender for Resend. The free `onboarding@resend.dev` sender can only email the address that owns the Resend account. |

Check what the live server sees: open `/api/chat` (AI keys and each provider's error) and `/api/contact` (mail routes). Neither shows key values.

Without a working AI key the visitor's browser tries a free keyless model (small per-visitor quota), then falls back to portfolio-only answers. A truly unlimited assistant needs a key: Groq's free tier allows about 14,400 requests a day on `llama-3.1-8b-instant`, which the route uses automatically when the big model is rate-limited.

Without a form key, the form uses FormSubmit (the first message sends an "Activate form" email to the owner — click it once), and if that fails opens the visitor's email app with the message pre-filled, so no enquiry is lost.

If a key was ever pasted into chat, a screenshot or Git, **revoke and recreate it**. `.gitignore` does not protect files that were already committed.

## What's new (v9)
- Reels replaced with the five new Drive videos (+ one vertical clip moved out of Long-form, which caused the "video slides down" bug on phones).
- Every video has a GIF-style muted preview loop (`public/previews`) that plays on hover (desktop) or while on screen (phones), and a 720p H.264 file (`public/videos`) that plays in the site's own player on click, centred on every screen. If a file fails, Google Drive's player is used.
- Water effect on buttons (`WaterButtons.tsx`): a liquid wave rises on hover and ripples follow the pointer and every tap.
- CodeChef "Learn C++" certificate removed.
- Contact form: Gmail SMTP route added. Assistant: Groq small-model fallback and keyless browser fallback.

## What's new (v7)
- **3D**: WebGL golden particle globe (home hero) and film-reel ring (editor hero) in `Orb3D.tsx` (raw WebGL, no library, pauses off-screen, scales to the device, hides itself if WebGL is missing); draggable 3D skill globe (`TagSphere.tsx`); 3D coverflow for reels and 3D scroll entrances for films (`VideoShowcase.tsx`); cards rise from a tilted plane on reveal.
- **Liquid glass UI** (iOS-style): `.lg` / `.glass-panel` in `globals.css`, with `-webkit-` prefixes for Safari.
- **Assistant**: ChatGPT-style UI (full-screen on phones, follows the keyboard, tables/headings/code, copy, read aloud, regenerate, stop), multi-provider backend with model fallback.
- **Fixes**: animations no longer disappear on phones that have system "reduce motion"/battery saver on (only the on-page MOTION toggle turns them off); page can no longer be wider than the phone screen; video lightbox sized correctly on phones; contact form has Web3Forms + email-app fallbacks.

## Where things live
- `src/data/site.ts` — all content (projects, stack, certificates, videos). Edit here.
- `src/app/page.tsx`, `src/app/edit/page.tsx` — the two pages.
- `src/app/api/chat`, `src/app/api/contact` — server routes (validation, rate limit, size cap, same-origin check).
- `src/lib/schema.ts` — JSON-LD (Person, WebSite, ProfilePage, BreadcrumbList, ItemList).
- `src/components/*` — UI. `VideoShowcase.tsx` is the video system, `ChatWidget.tsx` the assistant.
- `src/app/globals.css` — design tokens at the top, then components.

## Videos
Each item in `site.editor.films` / `site.editor.reels` accepts a `ratio` (`16:9`, `9:16`, `4:5`, `1:1`) and one source:
`drive` (paste the share link, ID is extracted), `youtube` (video ID, privacy-enhanced embed) or `src` (+ optional `srcWebm`, `poster`).
Frames are sized from the ratio and use `object-fit: contain`, so nothing is cropped or stretched. Players mount only when opened.

**Drive limits:** Google Drive is file sharing, not a streaming CDN. Lag, quotas ("too many views") and mobile failures are Google-side and cannot be fixed in code.
For smooth playback use YouTube (unlisted) or a video host (Cloudflare Stream, Bunny). For a self-hosted file:
```bash
ffmpeg -i in.mov -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k out.mp4
ffmpeg -i in.mov -c:v libvpx-vp9 -crf 33 -b:v 0 -c:a libopus out.webm
```
The bundled videos are 720p and 2–11 MB each (fine for Vercel). For longer films use a video host and paste its URL as `src`.
To add a video: make a 5-second preview with `ffmpeg -ss 3 -t 5 -i in.mp4 -an -vf scale=360:-2 -crf 30 -movflags +faststart public/previews/x.mp4`, then set `preview`, `poster` and `src` on the item.

## Deploy (Vercel)
1. Push to GitHub (check `git ls-files | grep env` prints only `.env.example`).
2. Import the repo in Vercel, add the environment variables above, deploy.
3. Add your domain, set `NEXT_PUBLIC_SITE_URL`, redeploy.

## Search setup (manual, needs your accounts)
1. **Google Search Console** → add property → verify (DNS or HTML tag) → Sitemaps → submit `https://your-domain/sitemap.xml` → URL Inspection → *Request indexing* for `/` and `/edit`.
2. **Bing Webmaster Tools** → import from Search Console, submit the sitemap.
3. Link the same profiles everywhere (GitHub, LinkedIn, YouTube, Instagram use the identical name "Devidas Arse" and link back to the site). These are the `sameAs` links in the structured data.
4. Validate with Google Rich Results Test and Schema Markup Validator after deploy.
Ranking and AI citation cannot be guaranteed; the site only makes accurate, crawlable information easy to find.

## Security notes
CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` are set in `next.config.ts`.
Known trade-off: the CSP allows `'unsafe-inline'` scripts/styles because Next.js static pages inline small bootstrap scripts; a nonce-based CSP would require dynamic rendering.
Rate limiting is in-memory per server instance (a first line of defence); use Vercel Firewall / Upstash for stronger limits.
