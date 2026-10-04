import { GoogleGenAI } from '@google/genai';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Copilot answers come from Google Gemini (the default provider for this phase).
// Configure GEMINI_API_KEY, and optionally GEMINI_MODEL, in the server environment.
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

// The datasets that give Copilot enough context to answer about a client, kept small.
const CONTEXT_KEYS = ['KW', 'RK', 'ISSUES', 'ALERTS', 'PAGES', 'COMP2', 'ENGINES', 'GAPS', 'EVENTS', 'GOALS', 'TASKS0'];

type Msg = { role: 'user' | 'ai'; text: string };

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Copilot is not configured (GEMINI_API_KEY is missing).' }, { status: 503 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { question?: string; clientId?: string; client?: string; page?: string; history?: Msg[] } | null;
  const question = (body?.question || '').trim().slice(0, 2000);
  if (!question) return NextResponse.json({ error: 'Ask a question.' }, { status: 400 });

  // Row level security limits this to clients the person can see.
  let context = '';
  if (body?.clientId) {
    const { data } = await supabase.from('client_datasets').select('key, data').eq('client_id', body.clientId).in('key', CONTEXT_KEYS);
    const { data: tasks } = await supabase.from('tasks').select('title, owner, due_label, priority, done').eq('client_id', body.clientId);
    const { data: alerts } = await supabase.from('alerts').select('title, message, severity, resolved').eq('client_id', body.clientId);
    const parts = Object.fromEntries((data || []).map((r) => [r.key, r.data]));
    context = JSON.stringify({ ...parts, tasks, alerts }).slice(0, 24000);
  }

  const system =
    'You are Seofied Copilot, an AI analyst inside an enterprise SEO platform. Speak plainly, like a helpful senior strategist; ' +
    'avoid jargon or explain it. Answer only about this client project, using the project data provided. ' +
    'Reply in under 110 words, plain text, no markdown headers, with concrete numbers from the data.\n\n' +
    'Project: ' + (body?.client || 'this client') + '. Current page: ' + (body?.page || 'Home') + '.\n' +
    'Project data (JSON, field order follows the app’s tables): ' + context;

  const history = (body?.history || []).slice(-6).map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [...history, { role: 'user', parts: [{ text: question }] }],
      config: { systemInstruction: system },
    });
    const answer = (response.text || '').trim();
    if (!answer) return NextResponse.json({ error: 'No answer returned.' }, { status: 502 });
    return NextResponse.json({ answer });
  } catch (e) {
    console.error('copilot', e);
    return NextResponse.json({ error: 'The AI provider did not respond.' }, { status: 502 });
  }
}
