import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/db';
import { computeFinancialHealth, buildLocalAdvisorPrompt, getLocalHeuristicsResponse } from '@/lib/advisorEngine';

export async function POST(request: Request) {
  try {
    const { message, model: customModel, stream = true } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ success: false, error: 'Valid message string is required' }, { status: 400 });
    }

    const settings = getSettings();
    const activeModel = customModel || settings.ollamaModel || 'llama3';
    const ollamaUrl = settings.ollamaUrl || 'http://localhost:11434';
    const metrics = computeFinancialHealth();
    const contextPrompt = buildLocalAdvisorPrompt(metrics, message);

    // If client does not want streaming, handle full response
    if (!stream) {
      // 1. Try Ollama (Non-streaming)
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: activeModel,
            messages: [
              { role: 'system', content: contextPrompt },
              { role: 'user', content: message }
            ],
            stream: false,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (ollamaRes.ok) {
          const data = await ollamaRes.json();
          if (data.message && data.message.content) {
            return NextResponse.json({
              success: true,
              provider: 'ollama',
              model: activeModel,
              response: data.message.content,
            });
          }
        }
      } catch {
        // Fall through
      }

      // 2. Fallback to Local Deterministic Heuristics
      const localResponse = getLocalHeuristicsResponse(message, metrics);
      return NextResponse.json({
        success: true,
        provider: 'heuristics',
        model: 'local-rules-engine',
        response: localResponse,
      });
    }

    // ----------------------------------------------------
    // STREAMING SSE IMPLEMENTATION (Zero Cloud, Local-First)
    // ----------------------------------------------------
    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(streamController) {
        // Helper to send SSE packet
        const sendEvent = (payload: object) => {
          streamController.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        };

        // 1. Attempt connection to Local Ollama
        let ollamaSucceeded = false;
        try {
          const abortCtrl = new AbortController();
          const connectTimeout = setTimeout(() => abortCtrl.abort(), 5000); // 5s connection initiation

          const ollamaRes = await fetch(`${ollamaUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: activeModel,
              messages: [
                { role: 'system', content: contextPrompt },
                { role: 'user', content: message }
              ],
              stream: true,
            }),
            signal: abortCtrl.signal,
          });

          clearTimeout(connectTimeout);

          if (ollamaRes.ok && ollamaRes.body) {
            ollamaSucceeded = true;
            sendEvent({ type: 'start', provider: 'ollama', model: activeModel });

            const reader = ollamaRes.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) continue;
                try {
                  const parsed = JSON.parse(trimmed);
                  if (parsed.message && parsed.message.content) {
                    sendEvent({ type: 'token', content: parsed.message.content });
                  }
                  if (parsed.done) {
                    sendEvent({ type: 'done', provider: 'ollama', model: activeModel });
                  }
                } catch {
                  // Ignore JSON parse chunk boundary
                }
              }
            }

            streamController.close();
            return;
          }
        } catch (ollamaErr) {
          // Ollama unavailable or errored out
        }

        // 2. Attempt OpenAI-Compatible Local Endpoint (e.g. LM Studio on port 1234)
        if (!ollamaSucceeded) {
          try {
            const lmStudioUrl = ollamaUrl.includes(':11434') ? 'http://localhost:1234' : ollamaUrl;
            const abortCtrl = new AbortController();
            const connectTimeout = setTimeout(() => abortCtrl.abort(), 3000);

            const lmRes = await fetch(`${lmStudioUrl}/v1/chat/completions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: activeModel,
                messages: [
                  { role: 'system', content: contextPrompt },
                  { role: 'user', content: message }
                ],
                stream: true,
              }),
              signal: abortCtrl.signal,
            });

            clearTimeout(connectTimeout);

            if (lmRes.ok && lmRes.body) {
              sendEvent({ type: 'start', provider: 'lm-studio', model: activeModel });

              const reader = lmRes.body.getReader();
              const decoder = new TextDecoder();
              let buffer = '';

              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed || !trimmed.startsWith('data: ')) continue;
                  const dataStr = trimmed.replace(/^data: /, '').trim();
                  if (dataStr === '[DONE]') {
                    sendEvent({ type: 'done', provider: 'lm-studio', model: activeModel });
                    break;
                  }
                  try {
                    const parsed = JSON.parse(dataStr);
                    const content = parsed.choices?.[0]?.delta?.content;
                    if (content) {
                      sendEvent({ type: 'token', content });
                    }
                  } catch {
                    // Ignore parse error
                  }
                }
              }

              streamController.close();
              return;
            }
          } catch {
            // LM Studio unavailable
          }
        }

        // 3. Deterministic Heuristics Stream (Instant Local Offline Fallback)
        sendEvent({ type: 'start', provider: 'heuristics', model: 'local-analytics-engine' });
        const heuristicText = getLocalHeuristicsResponse(message, metrics);

        // Stream heuristic text smoothly in word chunks
        const words = heuristicText.split(' ');
        for (let i = 0; i < words.length; i++) {
          const chunk = (i === 0 ? '' : ' ') + words[i];
          sendEvent({ type: 'token', content: chunk });
          // Micro delay for natural streaming feel
          await new Promise(r => setTimeout(r, 12));
        }

        sendEvent({ type: 'done', provider: 'heuristics', model: 'local-analytics-engine' });
        streamController.close();
      }
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('API Advisor POST error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
