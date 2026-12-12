// Prepara dist/ para Cloudflare con una LISTA BLANCA: solo se copian los
// archivos nombrados aquí. Cualquier archivo nuevo de la carpeta (notas,
// finances/, knowledge/, reportes, configuración) queda fuera por defecto.
//
// Uso:  node build.mjs     (Wrangler lo ejecuta solo antes de cada deploy)

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SLUG = 'jocelyn-enid-rodriguez';
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');
const DIST = join(HERE, 'dist');

// 1. Archivos de mi página (se copian, no se mueven).
const PAGE_FILES = [
  'index.html',
  'eduai-impact.html',
  'photo.jpg',
  'resume.pdf',
  'eduai-impact.jpg',
  'impact-method.jpg',
  'ahavora-records.jpg',
  'instructional-coaching.jpg',
  'contact.js',        // formulario: validación en el navegador
  'contact-rules.js',  // reglas compartidas con el Worker
  'chat.js',           // cuadro de chat (diapositiva 54)
  'chat.css',          // estilos del cuadro de chat
  'chat-rules.js',     // límites del chat compartidos con el Worker
  'my_clip.mp4',       // video de presentación (Módulo 6.2)
  'my_clip.jpg',       // portada del video
  'my_clip.en.vtt',    // subtítulos en inglés (predeterminados)
  'my_clip.es.vtt',    // subtítulos en español
];

// 2. Archivos que la página toma prestados del sitio de la clase (solo lectura).
const SHARED_FILES = ['assets/style.css', 'assets/feedback.js'];

// 3. Segunda barrera: aunque alguien los añada a la lista, estos nunca salen.
const FORBIDDEN = /(^|\/)(finances|knowledge|server|dist|node_modules)(\/|$)|(^|\/)\.|\.md$|REPORT|CONTEXT|CLAUDE|wrangler|build\.mjs|worker\.js|\.dev\.vars|\.(jsonc?|toml|env)$/i;

function fail(msg) {
  console.error('ERROR: ' + msg);
  process.exit(1);
}

rmSync(DIST, { recursive: true, force: true });

const pageDir = join(DIST, 'students', SLUG);
mkdirSync(pageDir, { recursive: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });

// Dos versiones de la misma página:
//  - Sitio de la clase (GitHub Pages) sirve los archivos originales tal cual.
//  - La dirección en vivo (Cloudflare) recibe esta copia transformada:
//      data-site="class" → el elemento se elimina (p. ej. la línea "Write to me…").
//      data-site="live"  → se le quita `hidden` (formulario de contacto, chat):
//                          escondido en la clase, visible en vivo.
// Regla: un elemento marcado no puede contener otro de su mismo tipo (p. ej.
// <div data-site="class"> con otro <div> dentro); usa una etiqueta distinta.
function forLiveSite(html, name) {
  const out = html
    .replace(/[ \t]*<!--[^>]*data-site="class"[^>]*-->\r?\n?/g, '')
    .replace(/[ \t]*<(\w+)\b[^>]*\bdata-site="class"[^>]*>[\s\S]*?<\/\1>\r?\n?/g, '')
    .replace(/<(\w+)\b([^>]*\bdata-site="live"[^>]*)>/g, (_, tag, attrs) =>
      `<${tag}${attrs.replace(/\s+hidden(?:="[^"]*")?(?=[\s>]|$)/g, '')}>`);
  if (/data-site="class"/.test(out)) fail(`${name}: quedó un elemento data-site="class" sin quitar.`);
  if (/<\w+\b[^>]*\bdata-site="live"[^>]*\shidden\b/.test(out)) fail(`${name}: un elemento data-site="live" sigue escondido.`);
  return out;
}

for (const f of PAGE_FILES) {
  if (FORBIDDEN.test(f)) fail(`"${f}" está prohibido y no puede publicarse.`);
  const src = join(HERE, f);
  if (!existsSync(src)) fail(`falta "${f}" en la carpeta de estudiante.`);
  if (f.endsWith('.html')) writeFileSync(join(pageDir, f), forLiveSite(readFileSync(src, 'utf8'), f));
  else cpSync(src, join(pageDir, f));
}

for (const f of SHARED_FILES) {
  const src = join(REPO, f);
  if (!existsSync(src)) fail(`falta el archivo compartido "${f}".`);
  cpSync(src, join(DIST, f));
}

// La raíz del Worker lleva a la página; así feedback.js reconoce /students/SLUG/.
writeFileSync(join(DIST, '_redirects'), `/ /students/${SLUG}/ 302\n`);

// Comprobación: cada href/src relativo de las páginas existe en dist/.
const published = new Set();
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else published.add('/' + relative(DIST, p).split(sep).join('/'));
  }
})(DIST);

for (const html of PAGE_FILES.filter((f) => f.endsWith('.html'))) {
  const text = readFileSync(join(pageDir, html), 'utf8');
  const base = `/students/${SLUG}/`;
  for (const [, ref] of text.matchAll(/(?:href|src)="([^"#?]+)/g)) {
    if (/^[a-z]+:|^\/\//i.test(ref)) continue;           // externo (https:, mailto:)
    const target = posix.normalize(posix.join(base, ref));
    if (target.endsWith('/')) continue;                    // carpeta: la resuelve Cloudflare
    if (!published.has(target)) fail(`${html} usa "${ref}" (${target}), que no está en dist/.`);
  }
}

for (const p of published) {
  if (FORBIDDEN.test(p.replace(/^\//, '')) && p !== '/_redirects') fail(`se colaría "${p}".`);
}

console.log(`dist/ listo con ${published.size} archivos:`);
for (const p of [...published].sort()) console.log('  ' + p);
