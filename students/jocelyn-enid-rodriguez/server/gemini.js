// Cliente de Gemini (diapositiva 55). Solo se ejecuta dentro del Worker: este
// archivo NUNCA se publica (build.mjs prohíbe la carpeta server/).
//
// Usa la Interactions API, la interfaz recomendada por la documentación oficial:
//   POST https://generativelanguage.googleapis.com/v1beta/interactions
//   cabecera x-goog-api-key = GEMINI_API_KEY (Secret de Cloudflare)
//
// Devuelve siempre un objeto { ok: true, text } o { ok: false, reason }, nunca
// lanza errores, y nunca incluye la clave ni la pregunta en los registros.

export const GEMINI_MODEL = 'gemini-3.8-flash';          // modelo pedido por el profesor
export const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const API_REVISION = '2026-05-20';                       // versión que usan los ejemplos oficiales
const DEFAULT_TIMEOUT_MS = 15000;                        // no dejar al visitante esperando más de 15 s

// Techo de seguridad de tokens. El límite real de 150 palabras lo aplica
// assistant.js con código; este número solo evita respuestas enormes. Es
// holgado para que el "pensamiento" (nivel low) no deje la respuesta vacía.
const MAX_OUTPUT_TOKENS = 1024;

/**
 * Envía UNA pregunta independiente a Gemini.
 * @param {object} options
 * @param {string} options.question           pregunta ya validada
 * @param {string} options.systemInstruction  instrucciones del asistente
 * @param {string} options.apiKey             env.GEMINI_API_KEY
 * @param {number} [options.timeoutMs]
 * @param {typeof fetch} [options.fetchImpl]  para las pruebas simuladas
 * @returns {Promise<{ok: true, text: string} | {ok: false, reason: 'config'|'quota'|'timeout'|'error'}>}
 */
export async function askGemini({ question, systemInstruction, apiKey, timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = fetch }) {
  if (!apiKey) {
    console.error('Chat: missing GEMINI_API_KEY');
    return { ok: false, reason: 'config' };
  }

  let response;
  try {
    response = await fetchImpl(GEMINI_URL, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
        'Api-Revision': API_REVISION,
      },
      body: JSON.stringify({
        model: GEMINI_MODEL,
        input: question,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',            // respuesta rápida para un chat en tiempo real
          max_output_tokens: MAX_OUTPUT_TOKENS,
        },
        store: false,                       // Google no guarda la conversación
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      console.error('Chat: Gemini timed out');
      return { ok: false, reason: 'timeout' };
    }
    console.error('Chat: could not reach Gemini');
    return { ok: false, reason: 'error' };
  }

  if (!response.ok) {
    console.error(`Chat: Gemini responded ${response.status}`);
    // 429 = se acabó la cuota gratuita (por minuto o por día).
    return { ok: false, reason: response.status === 429 ? 'quota' : 'error' };
  }

  let data;
  try {
    data = await response.json();
  } catch {
    console.error('Chat: Gemini sent an unreadable response');
    return { ok: false, reason: 'error' };
  }

  const text = extractText(data);
  if (!text) {
    console.error('Chat: Gemini returned no text');
    return { ok: false, reason: 'error' };
  }
  return { ok: true, text };
}

// Saca el texto de la respuesta. Según la documentación, la respuesta trae una
// lista de pasos (steps) y el texto final está en el último paso del modelo.
// Los pasos de "pensamiento" (thought) y los que no son texto se ignoran.
// Si la respuesta trae output_text, se usa directamente.
export function extractText(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();

  const steps = Array.isArray(data.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (!step || typeof step !== 'object') continue;
    const type = String(step.type || '');
    if (type.includes('thought') || type.includes('user')) continue;
    const parts = Array.isArray(step.content) ? step.content : [step.content];
    const text = parts
      .filter((part) => part && typeof part.text === 'string' && !String(part.type || '').includes('thought'))
      .map((part) => part.text)
      .join('')
      .trim();
    if (text) return text;
  }
  return '';
}
