# Prompt generator (backend)

Type a rough ask, get a structured prompt to paste into ChatGPT, Gemini or Claude. The app never runs that prompt.

## Files
- `wrangler.toml`: static assets (`public/prompt-generator/`, served at `/prompt-generator/`), Workers AI binding `AI`, rate limit binding `LIMITER` (10 requests/min per IP).
- `src/worker.js`: `/prompt-generator/api/clarify` and `/prompt-generator/api/generate`.
- `src/templates.js`: one template per output (`rubrik`, `notulen`, `prd`, `code-review`, `caption`). Quality lives here; the model only fills slots.

## API
Errors are `{error}`: 400 bad input, 429 rate limit or AI quota, 500 other.

`POST /prompt-generator/api/clarify` `{output, ask, lang}` -> `{questions: string[]}` (0-3 questions)

`POST /prompt-generator/api/generate` `{output, ask, answers: {[question]: string}, lang}` -> `{prompt, checks: {role, inputs, format, rules, length}}`

Limits: `ask` 1-2000 chars, `answers` max 3 entries, 500 chars each. `lang` is `id` or `en`.

## Models (checked in Cloudflare docs, Dec 2026)
- Writer: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- Clarify and grader: `@cf/meta/llama-3.1-8b-instruct-fast`

The grader checks the 5 items; if any fails, the writer runs once more and the better result is returned.

## URL
Live at https://evilgenius.id/prompt-generator/ via zone route `evilgenius.id/prompt-generator*` (plus workers.dev fallback). Local: http://localhost:8791/prompt-generator/

## Run
```
npx wrangler dev --remote   # Workers AI needs --remote or a logged-in account
npx wrangler deploy
```
No API keys are stored anywhere; the `AI` binding uses your Cloudflare login.

## Next
Login (Google sign-in + D1 history) comes next. It needs a Google OAuth client ID.
