// Límite de 10 mensajes del visitante por conversación (diapositiva 65).
// Solo se ejecuta dentro del Worker: este archivo NUNCA se publica.
//
// Cómo funciona:
//   - La PRIMERA pregunta de una conversación llega sin ficha. El Worker crea una
//     conversación nueva (id aleatorio) y responde con una ficha firmada:
//         c1.<id>.<inicio>.<mensajes usados>.<firma>
//   - El navegador guarda la ficha en memoria y la devuelve con cada pregunta.
//   - El Worker comprueba la FIRMA (HMAC-SHA-256). El navegador no puede cambiar
//     el número de mensajes: si lo cambia, la firma deja de coincidir.
//   - Con 10 mensajes usados, el Worker rechaza el siguiente (429) sin leer las
//     fuentes ni llamar a Gemini.
//   - Además, cada copia activa del Worker recuerda el número más alto que vio de
//     cada conversación: reenviar una ficha vieja (con menos mensajes) no sirve
//     mientras esa copia siga activa.
//
// La clave de la firma se DERIVA de GEMINI_API_KEY con HKDF (no se guarda ni se
// envía en ningún sitio; conocer la firma no revela la clave de Gemini).
//
// LIMITACIONES (esta protección NO es infalible):
//   - Sin ficha no hay límite: quien borre la ficha, cierre el chat o envíe una
//     ficha inválida empieza una conversación nueva. El límite es por
//     conversación, no por persona ni por dirección IP.
//   - Reutilización de fichas: una ficha vieja sigue teniendo una firma válida.
//     Solo se detecta si llega a la MISMA copia del Worker que ya vio un número
//     mayor, y esa memoria se pierde cuando Cloudflare apaga la copia o atiende
//     desde otra (otra ubicación u otra instancia). Fuera de eso, reenviar una
//     ficha vieja permite seguir enviando mensajes.
//   - Solicitudes simultáneas: dos o más preguntas enviadas al mismo tiempo con
//     la misma ficha se leen con el mismo número antes de que alguna lo aumente,
//     así que pueden pasar varias aunque solo quede un mensaje.
//   - Dependencia de GEMINI_API_KEY: la clave de la firma se deriva de ella. Si
//     falta, el chat no funciona; si se cambia (rotación), todas las fichas
//     anteriores dejan de valer y esas conversaciones empiezan de nuevo; y
//     quien conociera GEMINI_API_KEY podría fabricar fichas válidas. Separarla
//     requeriría un secreto propio para la firma.
//   - Las conversaciones vencen a las 24 horas (después empieza una nueva).
//   - Un control estricto necesita almacenamiento compartido y atómico (por
//     ejemplo, Durable Objects). El contador diario con KV de la próxima etapa
//     será el tope general que protege la cuota gratuita.

import { CHAT_LIMITS } from '../chat-rules.js';

const VERSION = 'c1';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_TOKEN_LENGTH = 200;
const MEMORY_LIMIT = 5000; // conversaciones recordadas por cada copia del Worker

export const LIMIT_REACHED_MESSAGE =
  `You've reached the limit of ${CHAT_LIMITS.conversationMessages} messages for this conversation. ` +
  'Close the chat to start a new one, or use the contact form.';

const seen = new Map(); // id → número más alto de mensajes visto
let keyCache = { source: null, key: null };

async function signingKey(apiKey) {
  if (keyCache.source === apiKey) return keyCache.key;
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(apiKey), 'HKDF', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: new TextEncoder().encode('portfolio-chat-conversation-v1') },
    material,
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    false,
    ['sign', 'verify'],
  );
  keyCache = { source: apiKey, key };
  return key;
}

const toBase64Url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function sign(payload, apiKey) {
  const sig = await crypto.subtle.sign('HMAC', await signingKey(apiKey), new TextEncoder().encode(payload));
  return toBase64Url(sig);
}

async function verify(payload, signature, apiKey) {
  try {
    return await crypto.subtle.verify('HMAC', await signingKey(apiKey), fromBase64Url(signature), new TextEncoder().encode(payload));
  } catch {
    return false;
  }
}

function remember(id, used) {
  if (seen.size >= MEMORY_LIMIT && !seen.has(id)) seen.delete(seen.keys().next().value);
  seen.set(id, Math.max(used, seen.get(id) || 0));
}

/**
 * Lee la ficha que envía el navegador.
 * @returns {Promise<{id: string, started: number, used: number, isNew: boolean}>}
 * Una ficha ausente, falsa, alterada o vencida → conversación nueva (used = 0).
 */
export async function readConversation(token, apiKey, now = Date.now()) {
  const fresh = () => ({ id: crypto.randomUUID(), started: now, used: 0, isNew: true });
  if (!apiKey || typeof token !== 'string' || !token || token.length > MAX_TOKEN_LENGTH) return fresh();

  const parts = token.split('.');
  if (parts.length !== 5 || parts[0] !== VERSION) return fresh();
  const [, id, startedText, usedText, signature] = parts;
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^\d{1,15}$/.test(startedText) || !/^\d{1,3}$/.test(usedText)) return fresh();
  if (!(await verify(parts.slice(0, 4).join('.'), signature, apiKey))) {
    console.error('Chat: invalid conversation token');
    return fresh();
  }
  const started = Number(startedText);
  if (now - started > MAX_AGE_MS || started > now + 60_000) return fresh();

  // Si esta copia del Worker ya vio más mensajes de esta conversación, manda ese número.
  const used = Math.max(Number(usedText), seen.get(id) || 0);
  return { id, started, used, isNew: false };
}

/** Crea la ficha firmada para `used` mensajes y lo recuerda. */
export async function issueToken(conversation, used, apiKey) {
  remember(conversation.id, used);
  const payload = `${VERSION}.${conversation.id}.${conversation.started}.${used}`;
  return `${payload}.${await sign(payload, apiKey)}`;
}

export const limitReached = (conversation) => conversation.used >= CHAT_LIMITS.conversationMessages;

// Solo para las pruebas simuladas.
export function clearConversationMemory() {
  seen.clear();
}
