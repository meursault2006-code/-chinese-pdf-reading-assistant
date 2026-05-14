# Chinese PDF Reading Assistant

A Next.js MVP for English speakers learning Chinese. Users upload Chinese PDFs, read in a three-panel workspace, extract sentences, and get AI-powered translation, pinyin, grammar, vocabulary, difficulty, and tutor answers.

## Tech Stack

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- pdf.js via `pdfjs-dist`
- Supabase Auth with email/password
- DeepSeek or OpenAI through protected server-side API routes

## Install

On Windows PowerShell, use `npm.cmd` if `npm.ps1` is blocked by execution policy.

```bash
npm install
```

## Environment

Create `.env.local` from `.env.local.example`.

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_MODEL=deepseek-chat

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

Optional:

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

Do not expose AI keys or the Supabase service role key in frontend code.

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Auth

- `/login` uses Supabase `signInWithPassword`.
- `/signup` uses Supabase `signUp`.
- The navbar shows `Login` and `Sign Up` when logged out.
- The navbar shows the user email and `Logout` when logged in.
- Supabase persists the browser session automatically.
- AI API calls include the Supabase access token as a Bearer token.

## Protected API Routes

These routes verify the Supabase user before calling the AI provider:

- `POST /api/analyze-sentence`
- `POST /api/selection-translate`
- `POST /api/ask-sentence`

Logged-out requests return:

```json
{
  "error": "Unauthorized. Please log in first."
}
```

## Future Database Foundation

Future table definitions are prepared in `supabase/future-schema.sql`:

- `profiles`
- `pdf_documents`
- `sentence_analyses`
- `vocabulary_items`
- `usage_logs`

The app does not depend on these tables yet.
