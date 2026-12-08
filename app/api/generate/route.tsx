import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

const MODES = ['text', 'image', 'video'] as const;
type Mode = (typeof MODES)[number];
const MAX_PROMPT_CHARS = 2000;
const MAX_CONTEXT_CHARS = 1000;

// Only signed-in users may call the OpenAI-backed endpoint.
async function getUserFromRequest(req: Request) {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data, error } = await supabase.auth.getUser(token);
  return error ? null : data.user;
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // We now expect 'mode' and 'extraContext' from the frontend
    const body = await req.json().catch(() => null);
    const prompt: unknown = body?.prompt;
    const mode: unknown = body?.mode;
    const extraContext: unknown = body?.extraContext ?? '';

    if (
      typeof prompt !== 'string' || !prompt.trim() || prompt.length > MAX_PROMPT_CHARS ||
      typeof extraContext !== 'string' || extraContext.length > MAX_CONTEXT_CHARS ||
      !MODES.includes(mode as Mode)
    ) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    let systemPrompt = "";

    if (mode === 'text') {
      systemPrompt = `You are an elite Text AI Prompt Engineer. Transform the user's idea into a structured prompt.
Framework:
1. [PERSONA]: Assign a role.
2. [CONTEXT]: Background info.
3. [TASK]: Exact goal.
4. [CONSTRAINTS]: Strict rules.
5. [FORMAT]: Output format.
Output ONLY the final, usable prompt formatted nicely with Markdown bolding.`;
    } 
    else if (mode === 'image') {
      systemPrompt = `You are an elite Image AI Prompt Engineer (Midjourney/DALL-E expert). Transform the user's raw idea into a highly detailed, comma-separated image generation prompt.
Framework:
1. [SUBJECT]: What is the main focus?
2. [MEDIUM/STYLE]: (e.g., 3D render, oil painting, cyberpunk, photorealistic).
3. [ENVIRONMENT/BACKGROUND]: Where is it?
4. [LIGHTING/COLORS]: (e.g., cinematic lighting, neon glow, golden hour).
5. [CAMERA/LENS]: (e.g., wide angle, macro shot, 85mm lens).
Output ONLY the final image prompt. Do not use conversational filler.`;
    } 
    else if (mode === 'video') {
      systemPrompt = `You are an elite Video AI Prompt Engineer (Sora/Runway expert). Transform the user's raw idea into a highly detailed video generation prompt.
Framework:
1. [CAMERA MOVEMENT]: (e.g., slow pan right, drone flyover, static tracking shot).
2. [SUBJECT ACTION]: What is moving and how? Keep it continuous.
3. [ENVIRONMENT/SETTING]: Highly detailed background.
4. [LIGHTING & CINEMATOGRAPHY]: (e.g., cinematic, 24fps, grainy film stock, volumetric fog).
Output ONLY the final video prompt. Do not use conversational filler.`;
    }

    // Combine the user's main idea with the specific questions they answered
    const fullUserPrompt = `Main Idea: ${prompt}\nSpecific Details Provided: ${extraContext}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", 
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: fullUserPrompt }
      ],
      temperature: 0.6,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (error) {
    console.error("OpenAI Error:", error);
    return NextResponse.json({ error: "Failed to generate prompt" }, { status: 500 });
  }
}