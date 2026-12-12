// Contador diario de consultas a Gemini para TODO el sitio (diapositiva 71).
// Solo se ejecuta dentro del Worker: este archivo NUNCA se publica.
//
// Cómo funciona (justo ANTES de cada llamada real a Gemini):
//   1. Lee el contador de hoy en Cloudflare KV (binding CHAT_COUNT), clave
//      "count:AAAA-MM-DD".
//   2. Si ya llegó al límite → no se llama a Gemini y el visitante recibe:
//      "The assistant has answered all it can today. Come back tomorrow or use the contact form."
//   3. Si todavía hay consultas → primero GUARDA el contador + 1 y después se
//      llama a Gemini. (Si Gemini falla, esa consulta ya quedó contada.)
//   4. Si KV no está disponible (falta el binding, o leer/escribir falla) → se
//      BLOQUEAN las consultas a Gemini: mejor sin respuestas que sin control.
//
// Zona horaria: America/New_York (hora del Este de EE. UU., la de Jocelyn, con
// horario de verano). El "día" empieza a medianoche de esa zona. Ojo: la cuota
// gratuita de Gemini se reinicia a medianoche del Pacífico (3 horas después).
//
// Límite: CHAT_DAILY_LIMIT en wrangler.jsonc (configuración NO secreta).
// Definitivo: 50. Si falta o no es un entero válido (1 a 1000), se usa 50.
//
// LIMITACIONES de Cloudflare KV (el contador NO es estrictamente atómico):
//   - KV no tiene "incrementar" atómico: se lee y luego se escribe. Dos consultas
//     al mismo tiempo pueden leer el mismo número y guardar el mismo resultado,
//     así que el límite se puede superar por unas pocas consultas.
//   - Consistencia eventual: un cambio se ve enseguida donde se hizo, pero puede
//     tardar 60 segundos o más en verse en otras ubicaciones de Cloudflare. Desde
//     otra ubicación se puede leer un número viejo y dejar pasar consultas extra.
//   - Escribir la MISMA clave más de una vez por segundo puede fallar; en ese
//     caso se trata como "KV no disponible" y se bloquea esa consulta.
//   - Para reducir lecturas viejas en una misma copia del Worker, se recuerda el
//     número más alto visto hoy y se usa el mayor de los dos.
//   - Un control estricto necesitaría almacenamiento atómico (por ejemplo,
//     Durable Objects). Para un portafolio con 50 consultas al día, KV es un tope
//     razonable de costo, no una garantía exacta.
//   - Nivel gratuito de KV: 100,000 lecturas y 1,000 escrituras por día; aquí se
//     usa 1 lectura y 1 escritura por consulta a Gemini.

export const DEFAULT_DAILY_LIMIT = 50;
export const TIME_ZONE = 'America/New_York';
export const DAILY_LIMIT_MESSAGE =
  'The assistant has answered all it can today. Come back tomorrow or use the contact form.';
export const UNAVAILABLE_MESSAGE =
  'The assistant is temporarily unavailable. Please try again later or use the contact form.';

const KEY_TTL_SECONDS = 3 * 24 * 60 * 60; // cada contador se borra solo a los 3 días

const localMax = new Map(); // fecha → número más alto visto por esta copia del Worker

export function dailyLimit(env) {
  const value = Number(env?.CHAT_DAILY_LIMIT);
  return Number.isInteger(value) && value >= 1 && value <= 1000 ? value : DEFAULT_DAILY_LIMIT;
}

/** Fecha de hoy (AAAA-MM-DD) en America/New_York. */
export function todayKey(now = new Date()) {
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  return `count:${date}`;
}

/**
 * Consulta el contador y, si hay cupo, lo incrementa. Se llama justo antes de Gemini.
 * @returns {Promise<{ok: true, used: number, limit: number} | {ok: false, reason: 'limit'|'unavailable', limit: number}>}
 */
export async function takeDailySlot(env, now = new Date()) {
  const limit = dailyLimit(env);
  const kv = env?.CHAT_COUNT;
  if (!kv || typeof kv.get !== 'function' || typeof kv.put !== 'function') {
    console.error('Chat: daily counter unavailable (no KV binding)');
    return { ok: false, reason: 'unavailable', limit };
  }

  const key = todayKey(now);
  let stored;
  try {
    stored = await kv.get(key);
  } catch {
    console.error('Chat: daily counter unavailable (read failed)');
    return { ok: false, reason: 'unavailable', limit };
  }
  const parsed = Number.parseInt(stored ?? '0', 10);
  const count = Math.max(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0, localMax.get(key) || 0);

  if (count >= limit) {
    remember(key, count);
    return { ok: false, reason: 'limit', limit };
  }

  const next = count + 1;
  try {
    await kv.put(key, String(next), { expirationTtl: KEY_TTL_SECONDS });
  } catch {
    console.error('Chat: daily counter unavailable (write failed)');
    return { ok: false, reason: 'unavailable', limit };
  }
  remember(key, next);
  return { ok: true, used: next, limit };
}

function remember(key, value) {
  if (localMax.size > 10) localMax.clear(); // solo hacen falta los últimos días
  localMax.set(key, Math.max(value, localMax.get(key) || 0));
}

// Solo para las pruebas simuladas.
export function clearDailyMemory() {
  localMax.clear();
}
