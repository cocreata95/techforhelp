import { financialService } from './FinancialService';
import { defaultSupervisorAgent } from '../agents';
import { buildSystemContextPrompt } from '../prompts';
import { getStorageProvider } from '../storage';

export class AdvisorService {
  private static instance: AdvisorService;

  private constructor() {}

  public static getInstance(): AdvisorService {
    if (!AdvisorService.instance) {
      AdvisorService.instance = new AdvisorService();
    }
    return AdvisorService.instance;
  }

  public async handleNonStreamingChat(message: string, customModel?: string): Promise<{ success: boolean; provider: string; model: string; response: string }> {
    const storage = getStorageProvider();
    const settings = storage.getSettings();
    const activeModel = customModel || settings.ollamaModel || 'llama3';
    const ollamaUrl = settings.ollamaUrl || 'http://localhost:11434';
    const metrics = financialService.getFinancialHealthMetrics();
    const contextPrompt = buildSystemContextPrompt(metrics, message);

    // 1. Try local Ollama
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch(`${ollamaUrl}/api/chat`, {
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

      if (res.ok) {
        const data = await res.json();
        if (data.message && data.message.content) {
          return {
            success: true,
            provider: 'ollama',
            model: activeModel,
            response: data.message.content,
          };
        }
      }
    } catch {
      // Fall through to supervisor agent
    }

    // 2. Supervisor Agent Fallback (Deterministic Multi-Agent Execution)
    const dbData = financialService.getDatabaseSnapshot();
    const agentResponse = await defaultSupervisorAgent.execute(message, { dbData, metrics });

    return {
      success: true,
      provider: 'heuristics',
      model: 'local-analytics-engine',
      response: agentResponse.markdownContent,
    };
  }

  public createStreamingChatResponse(message: string, customModel?: string): Response {
    const storage = getStorageProvider();
    const settings = storage.getSettings();
    const activeModel = customModel || settings.ollamaModel || 'llama3';
    const ollamaUrl = settings.ollamaUrl || 'http://localhost:11434';
    const metrics = financialService.getFinancialHealthMetrics();
    const contextPrompt = buildSystemContextPrompt(metrics, message);
    const dbData = financialService.getDatabaseSnapshot();

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(streamController) {
        const sendEvent = (payload: object) => {
          streamController.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        };

        // 1. Attempt connection to Local Ollama
        let ollamaSucceeded = false;
        try {
          const abortCtrl = new AbortController();
          const connectTimeout = setTimeout(() => abortCtrl.abort(), 5000);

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
                  // Buffer boundary
                }
              }
            }

            streamController.close();
            return;
          }
        } catch {
          // Fall through
        }

        // 2. Attempt OpenAI-compatible local server (e.g. LM Studio on port 1234)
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
                    // Buffer boundary
                  }
                }
              }

              streamController.close();
              return;
            }
          } catch {
            // Fall through
          }
        }

        // 3. Supervisor Agent Stream (Deterministic Multi-Agent Fallback)
        sendEvent({ type: 'start', provider: 'heuristics', model: 'local-analytics-engine' });
        const agentResponse = await defaultSupervisorAgent.execute(message, { dbData, metrics });

        const words = agentResponse.markdownContent.split(' ');
        for (let i = 0; i < words.length; i++) {
          const chunk = (i === 0 ? '' : ' ') + words[i];
          sendEvent({ type: 'token', content: chunk });
          await new Promise(r => setTimeout(r, 10));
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
  }
}

export const advisorService = AdvisorService.getInstance();
