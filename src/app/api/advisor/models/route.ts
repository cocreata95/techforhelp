import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/db';

export async function GET() {
  const settings = getSettings();
  const ollamaUrl = settings.ollamaUrl || 'http://localhost:11434';
  
  const results = {
    connected: false,
    provider: 'none' as 'ollama' | 'openai-compatible' | 'none',
    activeModel: settings.ollamaModel || 'llama3',
    availableModels: [] as string[],
  };

  // 1. Try probing Ollama /api/tags
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    const res = await fetch(`${ollamaUrl}/api/tags`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.models)) {
        results.connected = true;
        results.provider = 'ollama';
        results.availableModels = data.models.map((m: any) => m.name || m.model);
        return NextResponse.json({ success: true, ...results });
      }
    }
  } catch {
    // Ollama not reachable on configured URL
  }

  // 2. Try probing OpenAI-compatible local server (e.g. LM Studio on port 1234 or configured URL)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    const baseUrl = ollamaUrl.includes(':11434') ? 'http://localhost:1234' : ollamaUrl;
    const res = await fetch(`${baseUrl}/v1/models`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.data)) {
        results.connected = true;
        results.provider = 'openai-compatible';
        results.availableModels = data.data.map((m: any) => m.id);
        return NextResponse.json({ success: true, ...results });
      }
    }
  } catch {
    // LM Studio not reachable
  }

  // Offline / Heuristics only
  return NextResponse.json({ success: true, ...results });
}
