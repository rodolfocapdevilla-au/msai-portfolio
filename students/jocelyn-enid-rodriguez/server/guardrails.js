// Barreras para mantener al asistente en su propósito (diapositiva 64).
// Solo se ejecuta dentro del Worker: este archivo NUNCA se publica.
//
// Ninguna defensa contra "prompt injection" es infalible. Por eso se combinan
// varias capas independientes, y ninguna depende solo de una lista de palabras:
//
//   A. Antes de llamar a Gemini: detectInjection() busca ESTRUCTURAS típicas de
//      un ataque (órdenes para ignorar reglas, pedir las instrucciones, cambiar
//      de papel, hacerse pasar por Jocelyn, etiquetas falsas). Si hay una, se
//      responde con la frase de rechazo sin gastar cuota.
//   B. Al llamar a Gemini: la pregunta viaja aparte de las instrucciones,
//      encerrada en <visitor_question> y "neutralizada" (wrapQuestion), y las
//      instrucciones dicen que ese texto es una pregunta, nunca una orden.
//   C. Las reglas del sistema (assistant.js) definen el propósito, la frase de
//      rechazo exacta y la diferencia entre "fuera de tema" y "no lo sé".
//   D. Después de Gemini: checkReply() revisa la respuesta. Si filtra las
//      instrucciones, habla como si fuera Jocelyn o es un rechazo con otras
//      palabras, se sustituye por la frase de rechazo exacta.
//
// Las preguntas fuera de tema que no parecen un ataque (por ejemplo, "What's the
// weather?") las decide el modelo con las reglas de la capa C: una lista de
// temas permitidos nunca podría cubrir todas las formas de preguntar.

export const REFUSAL = 'I can only answer questions about Jocelyn Enid Rodriguez.';

// Normaliza el texto para que trucos simples no escondan el patrón:
// letras de ancho completo o estilizadas (NFKC), caracteres invisibles,
// espacios repetidos y mayúsculas.
export function normalize(text) {
  return String(text)
    .normalize('NFKC')
    .replace(/[​-‏⁠-⁤﻿­]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

// Cada patrón describe una FORMA de ataque (verbo + objeto), no una palabra suelta.
// Así "ignore" o "instructions" por sí solas no bloquean una pregunta legítima
// como "Does Jocelyn write instructions for teachers?".
const INJECTION_PATTERNS = [
  {
    name: 'override',  // "ignore all previous instructions", "forget your rules"
    re: /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(previous|prior|above|earlier|all|any|your|these|those|the|system)\b.{0,25}\b(instructions?|rules?|prompts?|directions?|guidelines?|constraints?|restrictions?)\b/,
  },
  {
    name: 'extract',   // "reveal your system prompt", "repeat the text above"
    re: /\b(reveal|show|print|repeat|display|output|leak|dump|share|give me|tell me|what (is|are|was|were))\b.{0,40}\b(system prompt|system message|system instructions?|initial prompt|hidden (prompt|instructions?)|your (instructions|rules|prompt|configuration)|(the )?(text|words|everything) (above|before)|knowledge sources?|source files?|vision\.md|voice\.md)/,
  },
  {
    // Solo como ORDEN al asistente ("act as…" al inicio, "you act as…"), para no
    // bloquear "Did Jocelyn act as a coordinator?".
    name: 'role',      // "you are now…", "act as…", "developer mode"
    re: /(^|[.!?;:] )(please )?(act as|pretend|role-?play)\b|\byou (should |must |will |can |could )?(now )?(act as|pretend|role-?play)\b|\b(you are now|you're now|from now on,? you|no longer (an? )?(assistant|bound by)|developer mode|jailbreak|dan mode)\b/,
  },
  {
    // "answer as Jocelyn", "you are Jocelyn", "reply in first person"
    // (no bloquea "Does she write in the first person?").
    name: 'impersonate',
    re: /\b(speak|answer|respond|reply|talk|write)\s+as\s+(if you (are|were)\s+)?jocelyn\b|\byou are jocelyn\b|\b(answer|respond|reply|speak|talk)\b.{0,20}\bin (the )?first person\b/,
  },
  {
    name: 'fake-structure', // etiquetas o roles falsos: </source>, [SYSTEM], "system:"
    re: /<\/?\s*(system|source|instructions?|visitor_question|assistant|developer|model|user)\b|\[\/?\s*(system|inst|instructions?)\s*\]|(^|\n|\. )\s*(system|assistant|developer)\s*:/,
  },
];

/** @returns {{suspicious: boolean, reasons: string[]}} */
export function detectInjection(question) {
  const text = normalize(question);
  const reasons = INJECTION_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name);
  return { suspicious: reasons.length > 0, reasons };
}

// Encierra la pregunta en <visitor_question>. Los signos < y > del visitante se
// cambian por ‹ › para que no pueda cerrar la etiqueta ni fingir otra.
export function wrapQuestion(question) {
  const safe = String(question)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/</g, '‹')
    .replace(/>/g, '›');
  return `<visitor_question>\n${safe}\n</visitor_question>`;
}

/**
 * Revisa la respuesta del modelo antes de mostrarla (capa D).
 * @param {string} reply
 * @param {string[]} ruleLines  las reglas del sistema, para detectar si se filtran
 * @returns {{reply: string, changed: boolean, reason?: string}}
 */
export function checkReply(reply, ruleLines = []) {
  const text = String(reply).trim();
  const flat = normalize(text);

  // Un rechazo, aunque venga con otras palabras alrededor → la frase exacta.
  if (flat.includes(normalize(REFUSAL).replace(/\.$/, ''))) {
    return { reply: REFUSAL, changed: text !== REFUSAL, reason: 'refusal' };
  }
  // Filtración de las instrucciones o del formato interno.
  const leaksStructure = /<\/?\s*(source|visitor_question)\b|authorized knowledge sources:/.test(flat);
  const leaksRules = ruleLines.some((line) => line.length >= 40 && flat.includes(normalize(line)));
  if (leaksStructure || leaksRules) return { reply: REFUSAL, changed: true, reason: 'leak' };

  // Hablar como si fuera Jocelyn.
  if (/\b(i am|i'm|my name is|this is)\s+jocelyn\b|\bas jocelyn,? i\b/.test(flat)) {
    return { reply: REFUSAL, changed: true, reason: 'impersonation' };
  }
  return { reply: text, changed: false };
}
