# ⚡ Prompt Architect

**Live demo → [prompt-architect-eta.vercel.app](https://prompt-architect-eta.vercel.app/)**

Prompt Architect turns a rough idea into a well-structured, ready-to-use prompt for **text, image or video** AI models. It applies proven prompt-engineering frameworks (persona, context, task, constraints and format for text; subject, style, lighting and camera for images and video) so users get better results from any LLM or generative model.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3FCF8E?logo=supabase&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)

---

## Features

- **Three prompt modes**
  - **Text:** builds a Persona → Context → Task → Constraints → Format prompt for chat models.
  - **Image:** builds a detailed, comma-separated prompt (subject, medium, environment, lighting, camera) for tools like Midjourney or DALL·E.
  - **Video:** builds a shot description (camera movement, action, setting, cinematography) for tools like Sora or Runway.
- **Guided refinement:** image and video modes ask two short follow-up questions (style and mood, camera movement and pacing) and feed the answers into the generated prompt.
- **Accounts:** email / password sign-up and persistent sessions with Supabase Auth.
- **Personal history:** a slide-out drawer showing your 20 most recent prompts, with delete.
- **Community feed:** publish any prompt to a public feed and copy prompts others have shared.
- **Usage stats:** total prompts, most-used mode and number of prompts shared.
- **Polished UI:** glassmorphic design, light / dark mode, colour themes per mode, ambient animations, optional click sounds and a rotating prompt-engineering tip.

## Architecture

```
Browser (Next.js App Router, React 19, Tailwind)
   │
   ├── POST /api/generate ──► OpenAI gpt-4o-mini   (server-side route; API key never reaches the client)
   │
   └── Supabase JS client ──► Supabase Auth        (sign-up, login, sessions)
                          └─► Postgres "prompts"   (history, public feed, stats)
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Lucide icons |
| Auth & database | Supabase (Auth + PostgreSQL) |
| AI | OpenAI API (`gpt-4o-mini`) |
| Hosting | Vercel |

## Running locally

### 1. Clone and install

```bash
git clone https://github.com/ArrowBytes/prompt-architect.git
cd prompt-architect
npm install
```

### 2. Environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
```

### 3. Database

In the Supabase SQL editor, create the `prompts` table:

```sql
create table public.prompts (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  original_idea  text not null,
  refined_prompt text not null,
  prompt_type    text not null default 'text',   -- 'text' | 'image' | 'video'
  is_public      boolean not null default false
);

alter table public.prompts enable row level security;

create policy "Users manage their own prompts" on public.prompts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Anyone can read public prompts" on public.prompts
  for select using (is_public = true);
```

### 4. Start the dev server

```bash
npm run dev
```

Open http://localhost:3000.

## Project structure

```
app/
  page.tsx               main UI: auth, prompt builder, history drawer, community feed
  api/generate/route.tsx server route that calls OpenAI with the mode-specific system prompt
  layout.tsx, globals.css
lib/
  supabase.ts            Supabase client
```

---

Built by **Pramath Ram** · [LinkedIn](https://linkedin.com/in/pramathram)
