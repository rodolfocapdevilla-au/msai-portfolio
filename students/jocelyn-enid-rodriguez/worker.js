// Worker de Cloudflare: recibe el formulario de contacto en POST /api/contact,
// lo valida en el servidor y, si es válido, lo envía por correo con Resend.
// También recibe las preguntas del chat en POST /api/chat y las contesta con
// Gemini (server/assistant.js y server/gemini.js).
// El video my_clip.mp4 pasa por server/video-range.js para admitir Range (206).
// Todo lo demás lo sirven los archivos de dist/.
//
// Secretos (solo en Cloudflare, nunca en este archivo):
//   env.RESEND_API_KEY  clave de Resend con permiso "Sending access"
//   env.CONTACT_TO      único destinatario (el correo de la cuenta de Resend)
//   env.GEMINI_API_KEY  clave de Google AI Studio (nivel gratuito) para el chat
//
// No secretos (wrangler.jsonc): env.CHAT_COUNT (KV del contador diario) y
// env.CHAT_DAILY_LIMIT (consultas a Gemini por día para todo el sitio).
//
// Privacidad: no guarda ni registra los datos del visitante; solo los reenvía
// a CONTACT_TO. Si Resend falla, se registra únicamente el código de estado.
// Este archivo NO se publica como archivo estático: Cloudflare lo ejecuta.

import { validateContact } from './contact-rules.js';
import { validateChatMessage } from './chat-rules.js';
import { answerQuestion } from './server/assistant.js';
import { VIDEO_PATH, serveVideo } from './server/video-range.js';

const MAX_BODY = 32 * 1024; // 32 KB: de sobra para 5,000 caracteres de mensaje.
const RESEND_URL = 'https://api.resend.com/emails';
const FROM = 'Jocelyn Portfolio <onboarding@resend.dev>';
// Resend exige User-Agent en todas las peticiones; sin ella responde 403.
// https://resend.com/docs/api-reference/introduction (sección "User-Agent")
const USER_AGENT = 'portfolio-contact-form/1.0';
const GENERIC_ERROR = 'Something went wrong. Please try again.';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, url, env);
    if (url.pathname === '/api/chat') return handleChat(request, url, env);
    if (url.pathname === VIDEO_PATH) return serveVideo(request, env); // 206 para el video (Módulo 6.2)
    return env.ASSETS.fetch(request);
  },
};

// Chat (diapositivas 54 y 55): valida la pregunta y se la pasa al asistente
// (server/assistant.js), que consulta a Gemini. No guarda ni registra el mensaje
// del visitante.
const CHAT_MAX_BODY = 8 * 1024;    // 8 KB: de sobra para 500 caracteres

async function handleChat(request, url, env) {
  if (request.method !== 'POST') {
    return json(405, { ok: false, error: 'Please use the chat box to send a message.' }, { Allow: 'POST' });
  }
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) {
    return json(403, { ok: false, error: 'This chat only works on this website.' });
  }
  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') {
    return json(415, { ok: false, error: GENERIC_ERROR });
  }
  if (Number(request.headers.get('Content-Length') || 0) > CHAT_MAX_BODY) {
    return json(413, { ok: false, error: 'Your message is too long.' });
  }
  const raw = await request.text();
  if (raw.length > CHAT_MAX_BODY) return json(413, { ok: false, error: 'Your message is too long.' });

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: GENERIC_ERROR });
  }
  const check = validateChatMessage(data?.message);
  if (!check.ok) return json(422, { ok: false, error: check.error });

  // La ficha de la conversación la creó y firmó este Worker (server/conversation.js);
  // el navegador solo la devuelve. Si falta o es falsa, empieza una conversación nueva.
  const conversationToken = typeof data?.conversation === 'string' ? data.conversation : '';
  const { status, body } = await answerQuestion(check.message, env, { conversationToken });
  return json(status, body);
}

async function handleContact(request, url, env) {
  const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
  const reply = (status, body, extraHeaders = {}) =>
    wantsJson ? json(status, body, extraHeaders) : html(status, body, url, extraHeaders);

  if (request.method !== 'POST') {
    return reply(405, { ok: false, error: 'Please use the contact form to send a message.' }, { Allow: 'POST' });
  }

  // Solo se aceptan envíos desde esta misma página, no desde otros sitios.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) {
    return reply(403, { ok: false, error: 'This form can only be sent from this website.' });
  }

  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > MAX_BODY) return reply(413, { ok: false, error: 'Your message is too large to send.' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { ok: false, error: 'Your message is too large to send.' });

  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  let data;
  if (type === 'application/json') {
    try {
      data = JSON.parse(raw);
    } catch {
      return reply(400, { ok: false, error: 'We could not read your message. Please try again.' });
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return reply(400, { ok: false, error: 'We could not read your message. Please try again.' });
    }
  } else if (type === 'application/x-www-form-urlencoded') {
    data = Object.fromEntries(new URLSearchParams(raw));
  } else {
    return reply(415, { ok: false, error: 'We could not read your message. Please try again.' });
  }

  const result = validateContact(data);

  // Honeypot completado: casi seguro un robot. Se rechaza sin dar pistas.
  if (result.isSpam) return reply(400, { ok: false, error: GENERIC_ERROR });

  if (!result.ok) {
    return reply(422, { ok: false, error: 'Please correct the highlighted fields.', errors: result.errors });
  }

  // Válido: se envía por correo. No se guarda nada.
  const sent = await sendWithResend(result.values, env);
  if (!sent) return reply(502, { ok: false, error: GENERIC_ERROR });

  return reply(200, { ok: true, message: 'Thank you! Your message has been sent.' });
}

// Envía un correo de texto simple a CONTACT_TO, con el visitante como Reply-To.
// Devuelve true solo si Resend confirma el envío.
async function sendWithResend(values, env) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) {
    console.error('Contact form: missing RESEND_API_KEY or CONTACT_TO');
    return false;
  }

  const text = [
    'New message from your portfolio contact form',
    '',
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    '',
    'Message:',
    values.message,
  ].join('\n');

  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
      },
      body: JSON.stringify({
        from: FROM,
        to: [env.CONTACT_TO],
        reply_to: values.email,
        subject: `Portfolio message from ${values.name}`,
        text,
      }),
      signal: AbortSignal.timeout(10000), // no dejar al visitante esperando más de 10 s
    });
    if (!response.ok) console.error(`Contact form: Resend responded ${response.status}`);
    return response.ok;
  } catch {
    console.error('Contact form: could not reach Resend');
    return false;
  }
}

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
};

function json(status, body, extraHeaders) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extraHeaders },
  });
}

// Respuesta para quien envía el formulario sin JavaScript. Solo muestra textos fijos:
// nunca repite lo que escribió el visitante.
function html(status, body, url, extraHeaders) {
  const lines = body.ok ? [body.message] : [body.error, ...Object.values(body.errors || {})];
  const items = lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Contact</title>
<link rel="stylesheet" href="/assets/style.css"></head>
<body><main class="wrap"><h1>${body.ok ? 'Message received' : 'Message not sent'}</h1>${items}
<p><a href="${url.origin}/students/jocelyn-enid-rodriguez/#contact">Back to the contact form</a></p></main></body></html>`;
  return new Response(page, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS, ...extraHeaders },
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
