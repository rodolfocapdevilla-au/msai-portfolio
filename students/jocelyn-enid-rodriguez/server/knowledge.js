// Las tres fuentes de conocimiento autorizadas (diapositivas 61 a 63).
// Solo se ejecuta dentro del Worker: este archivo NUNCA se publica.
//
//   1. El contenido de la página profesional (se lee de la página en vivo).
//   2. knowledge/vision.md
//   3. knowledge/voice.md
//
// Los dos archivos .md se incorporan DENTRO del código del Worker al hacer el
// deploy (regla "Text" de wrangler.jsonc). No existen como archivos en el sitio:
// build.mjs prohíbe la carpeta knowledge/ y todos los .md.
//
// Son las ÚNICAS fuentes: no se agrega ningún otro archivo, nota ni credencial.

import vision from '../knowledge/vision.md';
import voice from '../knowledge/voice.md';
import { loadPageText } from './page-text.js';

export const SOURCE_NAMES = ['Portfolio page', 'vision.md', 'voice.md'];

/**
 * @returns {Promise<{ok: true, sources: {name: string, text: string}[]} | {ok: false}>}
 * Si alguna fuente falta, no se contesta: sin las tres fuentes el asistente
 * podría responder con información incompleta.
 */
export async function loadKnowledge(env) {
  const page = await loadPageText(env);
  const sources = [
    { name: SOURCE_NAMES[0], text: page },
    { name: SOURCE_NAMES[1], text: String(vision || '').trim() },
    { name: SOURCE_NAMES[2], text: String(voice || '').trim() },
  ];
  if (sources.some((source) => !source.text)) return { ok: false };
  return { ok: true, sources };
}
