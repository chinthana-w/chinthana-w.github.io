# Chat API on Vercel

The site itself stays a Next.js static export on GitHub Pages at `https://chinthana-w.github.io`. Vercel hosts only `POST /api/chat`. `vercel.json` sets the framework to Other and the build command to regenerate `app/lib/resume-text.ts` from `docs/resume.tex`, then write embeddings. It does not run `next build`.

In the Vercel project settings, leave the root directory as the repo root and do not override the framework back to Next.js. After the first deploy, `https://<project>.vercel.app/api/chat` should answer. A POST with `Origin: https://chinthana-w.github.io` returns 503 while chat is off. A POST with no Origin returns 403.

The widget source is still in `app/components/ChatWidget.tsx`. The Pages build replaces it with an empty component unless `NEXT_PUBLIC_CHAT_ENABLED` is the string `true`, so the shipped site has no chat button and no call to the API.

## What you do before the API can answer

1. In Google AI Studio, create a Gemini API key on the free tier. Do not add a billing account or a card.
2. In Google Cloud console, open the key and restrict it to the Generative Language API only. Do not add an HTTP referrer restriction. Server calls from Vercel do not send the site referrer, and Vercel does not have stable egress IPs on the hobby plan. Leave billing off.
3. Create a free Upstash Redis database and copy the REST URL and token.
4. Create a Vercel project from this GitHub repo, on the existing team. Framework preset should stay Other, matching `vercel.json`.
5. Set these Vercel environment variables for Production (and Preview if you want to call the preview URL). Do not mark the key as exposed to the browser.
   - `GEMINI_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - Leave `CHAT_ENABLED` unset, or set it to anything other than `true`. The route then returns 503 and does not call Gemini or Upstash.
6. In GitHub, turn on secret scanning and push protection under Settings → Code security. This pull request cannot change that.

Optional overrides, all unset in this repo:

- `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`.
- `GEMINI_EMBED_MODEL` defaults to `gemini-embedding-001`.
- `CHAT_IP_LIMIT` defaults to 4, `CHAT_IP_WINDOW_SECONDS` to 600, `CHAT_DAILY_LIMIT` to 20.
- `CHAT_EXTRA_ORIGINS` is a comma-separated list. `https://chinthana-w.github.io` and localhost are already allowed.

Those caps are deliberately under the numeric free-tier RPM and RPD figures published on the Gemini rate-limits page (the smallest text-model free tier listed there is 30 RPM and 300 RPD, for Gemini Transcribe 1). That page does not publish RPM or RPD for Flash-Lite or Gemini Embedding. It says those limits are per project and shown in AI Studio, and that published limits are not guaranteed. After you create the key, compare the defaults with the AI Studio rate-limit page for this project and lower `CHAT_DAILY_LIMIT` if your project is tighter. Each accepted chat spends one embedding call and one generation call. Google resets requests-per-day at midnight Pacific. The server daily cap is a rolling 24 hours.

When `GEMINI_API_KEY` is present, the Vercel build writes resume-chunk vectors to `lib/server/corpus-embeddings.json` and bundles them. That file is not a secret. Until a build runs with the key, the file stays empty and the first request on each instance embeds the resume and then caches it in memory.

## Re-enabling the chatbot

This is configuration only. No code change.

1. Create the free AI Studio key and restrict it to the Generative Language API, as above. Leave billing off.
2. Set `GEMINI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` on the Vercel project.
3. Set Vercel `CHAT_ENABLED` to `true`. Redeploy so the build can precompute embeddings. The build fails if Google rate-limits that one-time embed, and it does not retry.
4. In the GitHub repo, set Actions variables (not secrets) `NEXT_PUBLIC_CHAT_ENABLED` to `true` and `NEXT_PUBLIC_CHAT_API_URL` to `https://<project>.vercel.app/api/chat`. Push an empty commit or re-run the Pages workflow so the site rebuilds with the widget.
5. Smoke-test from the live site: open Ask Sif, send a short question, and confirm a reply. Send a second burst and confirm the busy message. Set `CHAT_ENABLED` back to `false` if you need to stop the endpoint without rotating the key.

A browser on another site cannot read the response because of CORS. A script can still send `Origin: https://chinthana-w.github.io`. The per-IP limit, the daily cap, the body caps, and the fixed prompt are what actually protect the key. A Vercel BotID or Cloudflare Turnstile check would go in `handleChat` immediately before the rate limiter. It is not wired up.

## Models

Checked against Google's docs on 11 December 2026:

- [Models](https://ai.google.dev/gemini-api/docs/models): `gemini-2.5-flash` is deprecated and reroutes to `gemini-3.5-flash-lite`. New projects should use Gemini 4 Hydrogen or 3.5 Flash-Lite. `gemini-2.5-flash-lite` is kept only for projects that already used it. `text-embedding-004` is not listed.
- [Pricing](https://ai.google.dev/gemini-api/docs/pricing): `gemini-3.5-flash-lite`, Gemini 4 Hydrogen, and Gemini Embedding are "Free of charge" on the free tier.
- [Embeddings](https://ai.google.dev/gemini-api/docs/embeddings): `gemini-embedding-001` still returns one vector per string and accepts `taskType`. `gemini-embedding-2` is the newer multimodal model and collapses several inputs into one vector, so it is the wrong default for this retrieval index.
- [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits): limits are per project, requests-per-day reset at midnight Pacific, and the page says to read the numbers in AI Studio. It does not list RPM or RPD for `gemini-3.5-flash-lite` or `gemini-embedding-001`.
