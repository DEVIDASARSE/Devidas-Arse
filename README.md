# devidasarse.com — portfolio (dual mode: Developer / Video Editor)

Next.js 16.4.6 · React 19.3.1 · Tailwind 4 · GSAP 3.15 · Lenis 1.3 · TypeScript (strict)

## Run
```bash
npm ci          # .npmrc disables install scripts and pins exact versions
npm run dev     # http://localhost:3000
npm run typecheck && npm run lint && npm test && npm run build
```

## Add your content (all in `src/data/site.ts`)
- Resume: put `resume.pdf` in `public/`, then set `resumeUrl: "/resume.pdf"`.
- Showreel: put `reel.mp4` in `public/` (compress it, aim under 15 MB), then set `reelUrl: "/reel.mp4"`.
- Until set, both show a disabled "coming soon" state, never a dead link.
- Confirm each project title matches its screenshot and link (see `projects`).

## Contact form + AI assistant (both server-side, keys never reach the browser)
Copy `.env.example` to `.env.local` and fill in:
- `RESEND_API_KEY` — contact form emails you via Resend (`/api/contact`). Without it the form shows an "Email me directly" fallback.
- `GEMINI_API_KEY` — powers the floating "Ask AI" chat (`/api/chat`), grounded only on `src/data/site.ts`. Without it the chat answers from site data (offline mode).
- Both routes have validation, a honeypot and a small per-IP rate limit. On Vercel add the same variables in Project Settings → Environment Variables.

## Design
Dark luxury: #0A0A0B, champagne gold #C9A96E→#E8D5A8, Fraunces (display) + Space Grotesk + JetBrains Mono. Tokens are at the top of `src/app/globals.css`.

## Deploy
Push to GitHub, import in Vercel, add the domain `devidasarse.com`. Add the environment variables above.

## Security rules
Keep `ignore-scripts=true` and exact versions. Update Next.js monthly (security releases). Never put secret keys in client code.

## Videos (Google Drive)
Edit `site.editor.films` (16:9) and `site.editor.reels` (9:16) in `src/data/site.ts`. Paste the Drive share link into `drive`; the file ID is extracted automatically and played in-page through Google's own `/preview` player (branding and controls untouched). Files must be shared as "Anyone with the link". Thumbnails load lazily from Drive; iframes mount only when a video is opened. Prefer self-hosting? Put an mp4 in `public/videos/` and set `src: "/videos/name.mp4"`.

## Resume & certificate
`public/resume.pdf` is the resume (hero button). The featured certificate image is `public/images/certs/jobready.webp`.
