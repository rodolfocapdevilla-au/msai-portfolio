// Fuente 1 de conocimiento: el contenido de la página profesional (diapositiva 61).
// Solo se ejecuta dentro del Worker: este archivo NUNCA se publica.
//
// Para no copiar a mano la información de la página en el código, el Worker lee
// la MISMA página que ven los visitantes (la versión en vivo de dist/, servida
// por env.ASSETS) y la convierte en texto simple. Si la página cambia, el
// asistente aprende el cambio en el siguiente deploy, sin tocar este código.

export const PAGE_PATH = '/students/jocelyn-enid-rodriguez/';
const MAX_PAGE_CHARS = 20000; // techo de seguridad para el contexto

// Se guarda en memoria mientras el Worker siga activo, para no releerla en cada pregunta.
let cached = null;

/** Devuelve el texto de la página, o '' si no se pudo leer. */
export async function loadPageText(env) {
  if (cached) return cached;
  try {
    const response = await env.ASSETS.fetch(new Request(`https://portfolio.internal${PAGE_PATH}`));
    if (!response.ok) {
      console.error(`Chat: portfolio page responded ${response.status}`);
      return '';
    }
    const text = htmlToText(await response.text());
    if (text) cached = text;
    return text;
  } catch {
    console.error('Chat: could not read the portfolio page');
    return '';
  }
}

// Solo para las pruebas simuladas.
export function clearPageCache() {
  cached = null;
}

/**
 * Convierte el HTML de la página en texto legible para el modelo.
 * Se queda solo con lo que un visitante LEE en la página: quita la cabecera
 * (<head>), los comentarios del código, los scripts, los estilos, los íconos,
 * la barra de navegación, el formulario de contacto y el cuadro de chat.
 * Conserva los textos alternativos de las imágenes y la dirección de los
 * enlaces externos (por ejemplo, LinkedIn).
 */
export function htmlToText(html) {
  let s = String(html);
  const body = s.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  if (body) s = body[1];

  s = s
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|svg|noscript|template|form|nav)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<aside\b[^>]*\bid="chat"[^>]*>[\s\S]*?<\/aside>/gi, ' ');

  // Imágenes: su descripción (alt) es parte del contenido de la página.
  s = s.replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/gi, (_, alt) => (alt.trim() ? `\n[Image: ${alt}]\n` : ' '));

  // Enlaces externos: "LinkedIn profile (https://…)". Los internos quedan solo como texto.
  s = s.replace(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi,
    (_, href, text) => `${text} (${href})`);

  // Las etiquetas de bloque se convierten en saltos de línea; las demás desaparecen.
  s = s
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/?(h[1-6]|p|div|li|ul|ol|article|section|aside|main|footer|header|br)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  s = decodeEntities(s)
    .split('\n')
    .map((line) => line.replace(/[ \t ]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');

  return s.length > MAX_PAGE_CHARS ? s.slice(0, MAX_PAGE_CHARS) : s;
}

function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', eacute: 'é' };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return named[code.toLowerCase()] ?? match;
  });
}
