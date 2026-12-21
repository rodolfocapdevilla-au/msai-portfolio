// Entrega por partes (HTTP Range, 206) del video de presentación (Módulo 6.2).
//
// Problema: los archivos estáticos de Cloudflare Workers no atienden el encabezado
// Range: siempre devuelven 200 con el archivo completo, sin Accept-Ranges ni
// Content-Range (documentado en "Static Assets > Billing and limitations > Range
// requests"). Sin eso el navegador no puede adelantar ni retroceder el video, y
// Safari (iPhone, iPad, Mac) puede negarse a reproducirlo.
//
// Solución (la que recomienda Cloudflare): wrangler.jsonc envía SOLO la ruta del
// video al Worker (run_worker_first) y aquí se arma la respuesta 206 a partir del
// archivo que entrega env.ASSETS. No hay otro origen ni otro archivo involucrado:
// el resto de la página sigue sirviéndose directamente desde dist/.
//
// Alcance deliberadamente pequeño: un solo rango por petición (lo que piden los
// navegadores para video). Varios rangos o un encabezado mal formado reciben el
// archivo completo (200), como permite RFC 9110 §14.2.

export const VIDEO_PATH = '/students/jocelyn-enid-rodriguez/my_clip.mp4';

// Devuelve { start, end } (ambos incluidos), 'unsatisfiable' o null (ignorar el Range).
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(header || '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;    // sintaxis inválida o varios rangos
  if (m[1] === '') {                                       // sufijo: bytes=-N (los últimos N)
    const n = Number(m[2]);
    if (n === 0 || size === 0) return 'unsatisfiable';
    return { start: Math.max(0, size - n), end: size - 1 };
  }
  const start = Number(m[1]);
  const end = m[2] === '' ? size - 1 : Number(m[2]);
  if (m[2] !== '' && end < start) return null;             // inválido (p. ej. 50-10): se ignora
  if (start >= size) return 'unsatisfiable';               // empieza después del final: 416
  return { start, end: Math.min(end, size - 1) };
}

export async function serveVideo(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);

  const range = request.headers.get('Range');
  if (!range) return withAcceptRanges(await env.ASSETS.fetch(request)); // conserva 304, ETag, caché

  // Archivo completo, sin encabezados condicionales ni de compresión.
  const asset = await env.ASSETS.fetch(new Request(request.url, { method: 'GET' }));
  if (asset.status !== 200) return asset;

  // If-Range: si el archivo cambió desde que el navegador guardó el trozo, va completo.
  const ifRange = request.headers.get('If-Range');
  const etag = asset.headers.get('ETag');
  if (ifRange && (ifRange.startsWith('W/') || ifRange !== etag)) return fullResponse(asset, request);

  const body = await asset.arrayBuffer();
  const size = body.byteLength;
  const parsed = parseRange(range, size);
  const headers = baseHeaders(asset);

  if (parsed === null) return fullResponse(new Response(body, asset), request);
  if (parsed === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${size}`);
    headers.set('Content-Length', '0');
    return new Response(null, { status: 416, headers });
  }
  const { start, end } = parsed;
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(request.method === 'HEAD' ? null : body.slice(start, end + 1), { status: 206, headers });
}

function baseHeaders(asset) {
  const headers = new Headers(asset.headers);
  headers.delete('Content-Length');
  headers.delete('Content-Encoding');
  headers.set('Accept-Ranges', 'bytes');
  return headers;
}

function withAcceptRanges(response) {
  const out = new Response(response.body, response);
  if (response.status === 200 || response.status === 304) out.headers.set('Accept-Ranges', 'bytes');
  return out;
}

function fullResponse(asset, request) {
  const out = withAcceptRanges(asset);
  return request.method === 'HEAD' ? new Response(null, out) : out;
}
