# Prompt Architect

**Turn a rough idea into a structured, ready-to-use prompt for text, image and video AI models.**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=flat-square&logo=openai&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**[Live demo →](https://prompt-architect-eta.vercel.app/)**

---

## Overview

Prompt Architect applies proven prompt-engineering frameworks to whatever the user types. Text prompts follow *Persona → Context → Task → Constraints → Format*; image and video prompts are built from subject, style, lighting and camera direction. Users sign in, keep a history of their prompts, and can publish the best ones to a shared community feed.

## Features

- **Three modes:** text (chat models), image (Midjourney, DALL·E) and video (Sora, Runway), each with its own system prompt.
- **Guided refinement:** image and video modes ask two follow-up questions (style and mood, camera and pacing) and work the answers into the result.
- **Accounts:** email / password sign-up and persistent sessions with Supabase Auth.
- **History:** a slide-out drawer with your 20 most recent prompts; delete any of them.
- **Community feed:** publish a prompt publicly and copy prompts others have shared.
- **Usage stats:** total prompts, most-used mode and prompts shared.
- **Interface:** glassmorphic design, light / dark mode, per-mode colour themes, ambient animation, optional click sounds and rotating prompt-engineering tips.

## How it works

```
Browser (Next.js App Router · React 19 · Tailwind)
   │
   ├── POST /api/generate  ──►  OpenAI gpt-4o-mini
   │     server-side; verifies the Supabase session, validates mode and input length;
   │     the OpenAI key never reaches the client
   │
   └── Supabase JS client  ──►  Supabase Auth       sign-up, login, sessions
                           └─►  Postgres "prompts"  history, community feed, stats (row-level security)
```

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Lucide icons |
| Auth & database | Supabase Auth, PostgreSQL |
| AI | OpenAI API, `gpt-4o-mini` |
| Hosting | Vercel |

## Getting started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Installation

```bash
git clone https://github.com/ArrowBytes/prompt-architect.git
cd prompt-architect
npm install
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
```

Create the `prompts` table in the Supabase SQL editor:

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

Run the dev server and open http://localhost:3000:

```bash
npm run dev
```

## Project structure

```
app/
  page.tsx                 UI: auth, prompt builder, history drawer, community feed
  api/generate/route.tsx   authenticated route that calls OpenAI
  layout.tsx, globals.css
lib/
  supabase.ts              Supabase client
```

---

<sub>Built by <a href="https://github.com/ArrowBytes">Pramath Ram</a> · <a href="https://linkedin.com/in/pramathram">LinkedIn</a> · <a href="mailto:rampramath@gmail.com">Email</a></sub>
