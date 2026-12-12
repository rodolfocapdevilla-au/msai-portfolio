// Reglas del chat compartidas por el navegador (chat.js) y el Worker (worker.js).
// Igual que contact-rules.js: el navegador avisa rápido, pero el Worker vuelve a
// comprobar todo, porque el código del navegador se puede saltar.

export const CHAT_LIMITS = {
  inputChars: 500,     // máximo de caracteres por pregunta (requisito del profesor)
  outputWords: 150,    // máximo de palabras por respuesta (lo garantiza el Worker)
  conversationMessages: 10, // máximo de mensajes del visitante por conversación (lo controla el Worker)
};

// Cuenta caracteres reales (un emoji cuenta como 1, no como 2).
export const charCount = (text) => [...text].length;

export function validateChatMessage(value) {
  const message = typeof value === 'string' ? value.trim() : '';
  if (!message) return { ok: false, error: 'Please type a message.' };
  if (charCount(message) > CHAT_LIMITS.inputChars) {
    return { ok: false, error: `Your message must be ${CHAT_LIMITS.inputChars} characters or fewer.` };
  }
  return { ok: true, message };
}
