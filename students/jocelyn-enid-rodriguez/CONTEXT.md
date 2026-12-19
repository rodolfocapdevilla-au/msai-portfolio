# Contexto del proyecto — Jocelyn Enid Rodriguez

Última actualización: 6 de diciembre de 2026

## Curso y tarea

- **Curso:** MAI 500
- **Módulo:** 6
- **Tareas:** 6.1 (terminada, en el PR #185) y 6.2 (video-clipper, en curso)
- **Nivel seleccionado:** avanzado (en las dos)
- **Ámbito de trabajo:** solo `students/jocelyn-enid-rodriguez/`. No se modifican archivos de otros estudiantes ni archivos compartidos de la raíz.

## Repositorio

- **Copia local:** `C:\Projects\msai-portfolio`
- **Carpeta de estudiante:** `students/jocelyn-enid-rodriguez`
- **Rama activa:** `student/jocelyn-enid-rodriguez`

### Remotos

- `origin` (fork propio): https://github.com/Jocelynenid/msai-portfolio.git
- `upstream` (repositorio del curso): https://github.com/rodolfocapdevilla-au/msai-portfolio.git

### Estado de sincronización (6 de diciembre de 2026)

- La rama `student/jocelyn-enid-rodriguez` está sincronizada con `origin` y 4 commits por delante de `upstream/main` (los de las clases 6.1 y 6.2), 0 por detrás. Lo que sigue en esta sección es el estado inicial del 5 de diciembre.

### Estado inicial (5 de diciembre de 2026)

- `HEAD` coincide con `upstream/main` en `5806290` (0 commits de diferencia). Se llegó por fast-forward desde `upstream/main`.
- La rama local está 116 commits por delante de `origin/student/jocelyn-enid-rodriguez`. Son commits del curso que aún no se han enviado al fork; ninguno toca esta carpeta.
- `origin/main` del fork sigue en `6e8e6f0` (desactualizado). Por eso el panel Changes muestra +6,371 / −88 al comparar contra él.
- Árbol de trabajo limpio antes de crear este archivo.

### Herramientas

- Node.js `v26.14.0`, npm `11.21.3` (en PowerShell se usa `npm.cmd`).
- Wrangler: sin instalación global; se usa `npx.cmd --yes wrangler@4.171.0` (ver Cloudflare).
- Skill video-clipper (6.2): `.venv` con Python 3.11.9, faster-whisper 1.2.1, ctranslate2 4.9.2, av 15.1.0 e imageio-ffmpeg 0.8.2 (FFmpeg incluido), solo en la copia global `~/.claude/skills/video-clipper/`.

## Clase 6.1

### Mi dirección en vivo

- **Cloudflare:** https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev
  - La raíz redirige a la página: https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/
  - Primer deploy: 5 de diciembre de 2026, plan gratuito, versión `5f20263f-24a6-4ec3-9cee-0be0f5c417df`.
  - Deploy anterior: versión `6f8f504b-c252-4cb6-9110-16a2591b7435` (solo archivos estáticos, con las marcas `data-site`).
  - Deploy actual: 5 de diciembre de 2026, versión `ba57b41e-d011-48ef-9848-c635b5716058`: formulario y Worker de validación de la diapositiva 45, **sin Resend**. Publicado antes del commit porque el Dashboard no permite añadir variables a un Worker "que solo tiene archivos estáticos".

### Lo que ya terminé

- Página principal `index.html` con fotografía, tarjetas de proyecto y CV descargable (`resume.pdf`).
- Página de proyecto avanzada `eduai-impact.html` e imágenes de proyectos.
- Meta description, datos estructurados JSON-LD y área táctil más grande para el enlace del CV.
- Commits propios ya enviados a `origin/student/jocelyn-enid-rodriguez`:
  - `3273a78` — Add Jocelyn Enid Rodriguez page
  - `4aab1e5` — Add project visuals and advanced project page
  - `01b35bd` — Add meta description, JSON-LD, CV download and larger tap target
- Auditoría de solo lectura del repositorio y sincronización con `upstream/main`.
- Creación de este `CONTEXT.md` en la carpeta de estudiante.
- Carpeta privada `finances/` protegida con `.gitignore` (ver "Carpeta privada" más abajo).
- Carpeta preparada para Cloudflare como el Worker `jocelyn-enid-rodriguez` (ver "Cloudflare" más abajo).
- Primer deploy y verificación de archivos excluidos en la dirección en vivo.
- Línea "Write to me, or ask my assistant ›" bajo mi nombre, solo en el sitio de la clase (diapositiva 31; ver "Sitio de la clase y dirección en vivo"). Verificada localmente y en vivo.
- Commit `a023d52` — Add Cloudflare deployment and portfolio assistant link (autor y committer con la dirección noreply de GitHub). Enviado a `origin/student/jocelyn-enid-rodriguez`.
- **Pull Request #185:** https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185
  - Hacia `rodolfocapdevilla-au:main` desde `Jocelynenid:student/jocelyn-enid-rodriguez`.
  - Abierto, sin fusionar: 1 commit, 5 archivos (+257 / −0), sin conflictos (`mergeable_state: clean`), verificado el 5 de diciembre de 2026.
  - No hacer merge ni cerrarlo: lo revisa el profesor.

### El paso que sigue

Orden oficial del profesor:

1. ~~Preparación para Cloudflare (diapositiva 23).~~ Hecho el 5 de diciembre de 2026.
2. ~~Primer deploy del Worker `jocelyn-enid-rodriguez` (diapositiva 27).~~ Hecho el 5 de diciembre de 2026.
3. ~~Verificación de archivos excluidos en la dirección publicada.~~ Hecho el 5 de diciembre de 2026: `CONTEXT.md`, `finances/nota.md`, `knowledge/`, `wrangler.jsonc`, `build.mjs`, `.gitignore` y `_redirects` dan 404.
4. ~~Línea de contacto solo en el sitio de la clase (diapositiva 31).~~ Hecho el 5 de diciembre de 2026: commit `a023d52`, PR #185 abierto y deploy `6f8f504b`. Aparecerá en el sitio de la clase cuando el profesor fusione el PR.
5. ~~Formulario de contacto (diapositiva 44).~~ Diseño aprobado el 5 de diciembre de 2026: Name, Email, Message y botón "Send message", en `<section data-site="live" hidden id="contact">`; dos columnas en escritorio y una en móvil (700 px o menos). Sin commit ni deploy todavía.
6. ~~Validación del formulario en el navegador y en un Cloudflare Worker (diapositiva 45).~~ Pruebas aprobadas el 5 de diciembre de 2026. Sin commit ni deploy: se harán al terminar la diapositiva 46.
7. ~~Envío con Resend (diapositiva 46).~~ Completado el 5 de diciembre de 2026: prueba real exitosa, commit, push al PR #185 y deploy sincronizado.
8. ~~Cuadro de chat (diapositiva 54).~~ Aprobado por Jocelyn tras probarlo localmente.
9. ~~Chat con Gemini (diapositiva 55).~~ Implementado localmente.
10. ~~Fuentes de conocimiento (diapositivas 61 a 63).~~ Aprobadas por Jocelyn. Autorizó incluir `knowledge/vision.md` y `knowledge/voice.md` en el próximo commit (información profesional para compartir); deben seguir sin poder descargarse desde Cloudflare.
11. ~~Propósito y barreras (diapositiva 64) y límites obligatorios (diapositiva 65).~~ Aprobados provisionalmente por Jocelyn.
12. ~~Diapositiva 66: verificación final, deploy, commit y push.~~ Completado el 5 de diciembre de 2026 (versión `f490b154`).
13. ~~Primera prueba real con Gemini~~ hecha por Jocelyn el 5 de diciembre de 2026: correcta en los cinco escenarios.
14. ~~Prueba obligatoria de 3,000 caracteres contra el Worker~~: rechazada antes de Gemini.
15. ~~Diapositiva 71 (nivel avanzado): contador diario con KV.~~ Prueba de Jocelyn con límite 3 **superada** el 5 de diciembre de 2026 (`limite.png`); límite definitivo **50** publicado (versión `baefb122`).
16. ~~`REPORT.md` y auditoría final.~~ Informe aprobado con correcciones y auditoría final en PASS (5 de diciembre de 2026).
17. **Siguiente:** esperar la aprobación de Jocelyn de la auditoría → commit y push de la carpeta → comprobar el PR #185.

## Carpeta privada

- `finances/` guarda notas privadas que **nunca** se suben al repositorio. Solo contiene `nota.md`, vacía, sin información financiera real.
- `students/jocelyn-enid-rodriguez/.gitignore` contiene la regla `/finances/`. La barra inicial la limita a esta carpeta de estudiante.
- Verificación (5 de diciembre de 2026):
  - `git check-ignore -v students/jocelyn-enid-rodriguez/finances/nota.md` → la ignora la regla de la línea 2 de `.gitignore` (`/finances/`).
  - `git ls-files students/jocelyn-enid-rodriguez/finances` → sin resultados: ningún archivo de `finances/` está bajo control de versiones.
  - `git status` no muestra `finances/`.

## Cloudflare

- **Worker:** `jocelyn-enid-rodriguez`. Sirve los archivos estáticos de `dist/`; desde la diapositiva 45 también ejecuta `worker.js` en `/api/contact` (ver "Formulario de contacto"). Sin secretos.
- **Mecanismo:** lista blanca. `build.mjs` copia a `dist/` únicamente los archivos nombrados en ella; `wrangler.jsonc` publica solo `dist/` y ejecuta `node build.mjs` antes de cada deploy.
- **Se publica:** `index.html`, `eduai-impact.html`, `photo.jpg`, `resume.pdf`, las cuatro imágenes de proyectos y una copia de `assets/style.css` y `assets/feedback.js` del sitio de la clase.
- **Nunca se publica:** `finances/`, `knowledge/`, `CONTEXT.md`, notas `.md`, reportes, `CLAUDE.md`, `.gitignore`, `wrangler.jsonc`, `build.mjs`. Cualquier archivo nuevo queda fuera hasta que se añada a la lista.
- **Mismo aspecto:** `dist/` repite la estructura del sitio de la clase (`/assets/` y `/students/jocelyn-enid-rodriguez/`). Así las rutas `../../assets/...` funcionan sin editar el HTML y `feedback.js` muestra el botón Feedback. La raíz `/` redirige a la página (`_redirects`).
- **Diferencia conocida:** el enlace "All students" (`../../`) lleva a la raíz del Worker, que vuelve a esta página, no al índice de la clase.
- **Verificación local (5 de diciembre de 2026):** `node build.mjs` generó 11 archivos. En un servidor local con las mismas rutas se vieron el estilo, las 5 imágenes, el CV, `eduai-impact.html` y el botón Feedback, y los archivos privados dieron 404. No se hizo deploy.
- `dist/` y `.wrangler/` están en `.gitignore`: se regeneran y no van al repositorio.

- **Wrangler:** se usa sin instalación global con `npx.cmd --yes wrangler@4.171.0` (paquete oficial de `cloudflare/workers-sdk`).
- **Sesión de Wrangler:** OAuth con permisos limitados: `account:read`, `user:read`, `workers:write`, `workers_scripts:write`, `workers_kv:write` (más `offline_access`, que añade Wrangler). Sin `billing:write` ni otros servicios.
- **Verificación en vivo (5 de diciembre de 2026):** página, `eduai-impact`, CV, foto, `style.css` y `feedback.js` responden 200; estilo, 5 imágenes y botón Feedback visibles en el navegador.
- `eduai-impact.html` redirige (307) a `/students/jocelyn-enid-rodriguez/eduai-impact`: Cloudflare quita la extensión `.html`. La página carga igual.

## Sitio de la clase y dirección en vivo

La misma página tiene dos versiones:

- **Sitio de la clase (GitHub Pages):** sirve `index.html` tal como está en el repositorio.
- **Dirección en vivo (Cloudflare):** sirve la copia que `build.mjs` transforma en `dist/`.

Marcas en el HTML:

| Marca | Sitio de la clase | Dirección en vivo | Uso |
|---|---|---|---|
| `data-site="class"` | Visible | `build.mjs` lo elimina | Línea "Write to me, or ask my assistant ›" |
| `data-site="live" hidden` | Escondido | `build.mjs` quita `hidden` | **Regla permanente:** todo formulario de contacto o cuadro de chat |

- Un elemento marcado no puede contener otro de su mismo tipo; si hace falta, usar una etiqueta distinta (p. ej. `<section>` con `<div>` dentro).
- Si el formulario o el chat usan una clase con `display` propio, comprobar que `hidden` lo siga escondiendo en el sitio de la clase.
- `build.mjs` se detiene con error si en `dist/` queda algún `data-site="class"` o algún `data-site="live"` con `hidden`.
- **Verificación local (5 de diciembre de 2026):**
  - Sitio de la clase (raíz del repositorio en un servidor local): la línea aparece bajo el nombre, enlaza a la dirección en vivo; estilo y botón Feedback intactos.
  - Dirección en vivo (`dist/` en un servidor local): la línea no existe en el HTML; estilo y botón Feedback intactos.
  - Pruebas de las reglas con HTML de ejemplo: 5 de 5 correctas (línea solo-clase eliminada, formulario y chat visibles en vivo, `<input type="hidden">` intacto, elementos sin marca sin cambios).
  - Revisión de lo que iría a GitHub: solo `index.html`, `.gitignore`, `CONTEXT.md`, `build.mjs` y `wrangler.jsonc`; sin `finances/`, `dist/`, `.wrangler/`, credenciales, correo ni ID de cuenta. La sesión de Wrangler vive fuera del repositorio.

## Formulario de contacto

- **Diseño (diapositiva 44, aprobado):** `<section data-site="live" hidden id="contact">` con Name, Email, Message y "Send message"; estilos propios en `index.html` con las variables de la clase.
- **Validación (diapositiva 45, completada y aprobada; sin commit ni deploy hasta terminar la 46):**
  - `contact-rules.js`: reglas únicas para navegador y servidor. Name obligatorio, máx. 100, una sola línea; Email obligatorio, formato `algo@algo.algo`, máx. 200; Message obligatorio, máx. 5,000. Se recortan los espacios: un campo con solo espacios cuenta como vacío.
  - `contact.js`: validación en el navegador con mensajes en inglés junto a cada campo (`aria-invalid`, `aria-describedby`, estado con `role="status"`); envía por `fetch` con POST y JSON.
  - `worker.js`: vuelve a validar en `POST /api/contact`. Respuestas: 200 válido, 422 errores de campo, 400 honeypot o JSON roto, 403 otro sitio (`Origin`), 405 método distinto de POST, 413 más de 32 KB, 415 tipo de contenido no admitido. Sin JavaScript, responde una página HTML con textos fijos.
  - Honeypot `website`: fuera de la pantalla, `aria-hidden="true"`, `tabindex="-1"`, `autocomplete="off"`.
  - Privacidad: no se guarda, no se registra (`console.log`) ni se reenvía nada; las respuestas llevan `Cache-Control: no-store`. Aún **no** se envían correos (Resend en un paso posterior).
  - `wrangler.jsonc`: `main: ./worker.js`, `assets.binding: ASSETS`, `run_worker_first: ["/api/*"]`. `build.mjs` publica `contact.js` y `contact-rules.js`; `worker.js` está prohibido como archivo estático.
  - `.gitignore` excluye `.dev.vars*` y `.env*` para la futura clave de Resend.
- **Pruebas locales con `wrangler dev` (5 de diciembre de 2026):**
  - Servidor (curl, sin navegador): 26 de 26 correctas: válido, vacíos, solo espacios, campos ausentes, correos incorrectos, límites exactos y excedidos (100/101, 200/201, 5,000/5,001), salto de línea en el nombre, honeypot, tipos raros, JSON roto, formulario sin JS, GET, `Origin` ajeno, más de 32 KB, tipo no admitido y una respuesta HTML que no repite lo escrito.
  - Navegador: vacío, solo espacios, correo incompleto, envío válido (POST 200, URL sin datos, formulario vaciado), honeypot completado, y envío saltándose `maxlength` y el script (el Worker lo rechaza).
  - Honeypot fuera del árbol de accesibilidad y del recorrido con Tab.
  - Sitio de la clase: formulario escondido, script inactivo, sin errores en la consola.
  - `worker.js`, `wrangler.jsonc`, `CONTEXT.md` y `finances/` dan 404; el registro de `wrangler dev` no contiene datos de las pruebas.

- **Prueba real (5 de diciembre de 2026, hecha por Jocelyn):** el correo llegó a Gmail (`CONTACT_TO`) y "Responder" apunta al correo de Yahoo escrito en el formulario (Reply-To). Evidencias `contact.png` y `contact-reply.png` guardadas **fuera del repositorio** (no se publican; `.gitignore` excluye `contact*.png` y `/evidencias/` por precaución).
- **Envío con Resend (diapositiva 46, completado):**
  - `worker.js`: si la validación pasa, llama a `POST https://api.resend.com/emails` con `Authorization: Bearer env.RESEND_API_KEY`. Remitente `Jocelyn Portfolio <onboarding@resend.dev>`, único destinatario `env.CONTACT_TO`, `reply_to` = correo del visitante, asunto `Portfolio message from <nombre>`, **solo `text`** (sin HTML). Tiempo máximo de 10 s.
  - Cualquier fallo (secretos ausentes, Resend rechaza o no responde, honeypot) responde "Something went wrong. Please try again." Solo se registra una línea técnica sin datos personales (p. ej. `Resend responded 401`).
  - `contact.js`: con éxito, el formulario se reemplaza por "Thank you! Your message has been sent. I will get back to you soon." (`role="status"`, recibe el foco). Con error de campo (422) muestra los errores; con cualquier otro error muestra el mensaje genérico y conserva el texto.
  - Con `onboarding@resend.dev`, Resend solo entrega al correo de la cuenta de Resend: `CONTACT_TO` debe ser ese correo.
- **Secretos en Cloudflare (verificados solo por nombre y tipo, nunca por valor):**
  - Primer intento: `RESEND_API_KEY` quedó como texto plano (versión `f44ba63c`). Corregido por Jocelyn: borró esa clave en Resend, eliminó la variable y creó una clave nueva (Sending access) como **Secret**.
  - Estado actual: `RESEND_API_KEY` y `CONTACT_TO` son `secret_text` en `wrangler secret list` y en los bindings de la versión `badf9531`; siguen presentes después del `wrangler deploy`. No hay variables de texto plano.
- **Deploy de la diapositiva 46 (5 de diciembre de 2026):** versión `badf9531-431b-4e66-bdb4-480163999b38`. Verificación en producción **sin enviar correos**: rechazos correctos (vacío, espacios, correo incorrecto, 101 y 5,001 caracteres, salto de línea, honeypot → mensaje genérico, GET 405, otro sitio 403, tipo no admitido 415, más de 32 KB 413); formulario visible con errores de campo; sin errores en la consola; archivos privados 404; ningún secreto en los archivos públicos. Después se quitó de `index.html` el comentario HTML que mencionaba Resend.
- **Pruebas simuladas (sin credenciales reales):**
  - Worker con un Resend falso: 20 de 20 correctas (remitente, único destinatario, Reply-To, solo texto, asunto, cabecera Bearer, valores recortados, fallos 401/500/sin red/sin secretos → mensaje genérico, sin llamar a Resend en datos inválidos, honeypot, otro sitio ni GET; ninguna respuesta ni registro contiene la clave, el destinatario o datos del visitante).
  - Navegador con `wrangler dev` sin secretos: vacío → errores de campo; envío válido → "Something went wrong. Please try again." con el texto conservado; éxito simulado → agradecimiento en lugar del formulario.
  - Validaciones de la diapositiva 45 sin cambios.
  - Sin claves en el código, en `wrangler.jsonc` ni en `dist/`; sin `.dev.vars` ni `.env`.

## Cuadro de chat (diapositiva 54)

- **Estado:** creado y probado localmente el 5 de diciembre de 2026. **Sin deploy, commit ni push** (esperando revisión). Todavía **no** está conectado a ningún modelo de IA (Gemini va después).
- **Archivos:** `chat.js` y `chat.css` (nuevos); `index.html` (marcado del chat), `worker.js` (ruta `/api/chat`) y `build.mjs` (publica `chat.js` y `chat.css`) modificados.
- **Solo en el sitio en vivo:** `<aside data-site="live" hidden id="chat">`. En el sitio de la clase queda escondido y `chat.js` no hace nada.
- **Comportamiento:** botón redondo azul abajo a la derecha, **encima** del botón de Feedback (`bottom: 78px`); z-index 9990, por debajo del panel de Feedback (9998). Abrir, minimizar (queda la barra azul y se conserva la conversación; también con Escape) y cerrar (borra la conversación). Enter envía, Shift+Enter hace salto de línea. En teléfonos (≤ 520 px) la ventana ocupa casi toda la pantalla sin tapar Feedback.
- **Worker `/api/chat`:** solo POST con JSON del mismo sitio; mensaje de 1 a 1,000 caracteres, cuerpo máximo 8 KB. Devuelve una respuesta temporal fija ("Test reply from the Worker…") que no repite el texto del visitante. No guarda ni registra los mensajes. Errores: 405, 403, 415, 413, 400, 422.
- **Pruebas locales:** 17 de 17 del Worker simulado (sin internet); las 20 pruebas del formulario siguen correctas; navegador con `wrangler dev` en 1280×800 y 375×812 (abrir, enviar, minimizar, restaurar, cerrar, Escape, Enter vacío, Feedback por encima); sitio de la clase sin chat; formulario de contacto sin cambios; sin errores en la consola.

## Chat con Gemini (diapositiva 55)

- **Estado:** implementado localmente el 5 de diciembre de 2026. **Ninguna llamada real a Gemini**, sin deploy, commit ni push (esperando revisión).
- **Modelo y API (documentación oficial, ahora en aistudio.google.com/docs):** `gemini-3.8-flash` (estable) con la **Interactions API** (`POST https://generativelanguage.googleapis.com/v1beta/interactions`, cabecera `x-goog-api-key`, `Api-Revision: 2026-05-20`). `store: false`, `thinking_level: "low"`, `max_output_tokens: 1024` como techo de seguridad. Sin `temperature`, `top_p` ni `top_k`.
- **Solo nivel gratuito:** Google AI Studio indica "No billing account". Sin facturación no hay cobros; al agotar la cuota Gemini responde 429. En el nivel gratuito Google puede usar los mensajes para mejorar sus productos: por eso el aviso de privacidad. Los límites exactos de uso se ven en AI Studio.
- **Secretos (solo nombres y tipos):** `CONTACT_TO`, `GEMINI_API_KEY`, `RESEND_API_KEY` → `secret_text`. `GEMINI_API_KEY` solo la usa el Worker.
- **Límites garantizados con código:** entrada de 1 a **500 caracteres** (`chat-rules.js`, en el navegador y en el Worker; `maxlength="500"`); salida de **150 palabras como máximo** (`limitWords()` recorta en el Worker, preferiblemente al final de una oración, aunque el modelo se pase).
- **Conversación:** por ahora una pregunta independiente a la vez (decisión temporal, no definitiva).
- **Aviso en el chat:** "AI assistant · may make mistakes · messages are processed by Google Gemini." y "Please don't share personal or sensitive information.", más un contador 0/500.
- **Archivos:**
  - `chat-rules.js` (nuevo, público): límites y validación compartidos.
  - `server/gemini.js` (nuevo, privado): llamada a Gemini, lectura de la respuesta (ignora los pasos de pensamiento), timeout de 15 s, errores sin datos personales.
  - `server/assistant.js` (nuevo, privado): pasos del asistente, con lugares preparados para barreras de seguridad, 10 mensajes por conversación, contador diario con KV y las tres fuentes de conocimiento (diapositiva 61; hoy la lista está vacía y el asistente no debe inventar datos).
  - `worker.js`: `/api/chat` usa el asistente; `/api/contact` sin cambios.
  - `chat.js`, `chat.css`, `index.html`: límite de 500, contador y aviso.
  - `build.mjs`: publica `chat-rules.js` y prohíbe la carpeta `server/`.
- **Respuestas de error:** cuota agotada → 429 "The assistant is busy right now. Please try again in a few minutes."; timeout → 504; clave inválida, sin clave, error de Google, sin conexión o respuesta vacía → 502 "Something went wrong. Please try again.". Solo se registra el tipo de error o el código de estado.
- **Pruebas simuladas:** 33 de 33 correctas (respuestas válidas, formato de la petición, recorte a 150 palabras, 500 y 501 caracteres, errores 400/401/429/500, sin conexión, timeout real, sin clave, respuestas vacías o ilegibles, otras protecciones, sin fugas de clave ni de la pregunta en respuestas o registros). El formulario de contacto sigue con 20 de 20.
- **Navegador (`wrangler dev` sin claves):** aviso y contador visibles; sin clave responde el error genérico sin llamar a Gemini; más de 500 caracteres se bloquea sin enviar; respuestas y "busy" simulados se muestran bien; computadora y teléfono; sitio de la clase sin chat; formulario de contacto igual.
- **Conocimiento:** desde las diapositivas 61 a 63 el asistente usa las tres fuentes autorizadas (ver la sección siguiente).
- **Pendiente para la primera prueba real:** confirmar con una respuesta real de Gemini el formato exacto de `steps`; el código ya acepta `output_text` y el último paso de texto del modelo.

## Fuentes de conocimiento (diapositivas 61 a 63)

- **Estado:** implementado y probado localmente el 5 de diciembre de 2026. Sin llamadas reales a Gemini, deploy, commit ni push.
- **Las tres fuentes autorizadas, enviadas con CADA pregunta** dentro de `system_instruction`, cada una entre etiquetas `<source name="…">`:
  1. **Portfolio page:** el texto de la página en vivo. El Worker la lee de `dist/` con `env.ASSETS` (`server/page-text.js`) y la convierte en texto (sin cabecera, comentarios, scripts, estilos, íconos, navegación, formulario ni chat; conserva los textos alternativos de las imágenes y los enlaces externos). **No se copia a mano en el código**: si la página cambia, el asistente lo aprende en el siguiente deploy. Unos 4,400 caracteres; se lee una vez y se reutiliza mientras el Worker esté activo.
  2. **`knowledge/vision.md`** y 3. **`knowledge/voice.md`:** textos exactos aprobados por Jocelyn (no generados por Claude).
- **Reglas para el modelo** (`server/assistant.js`): solo las tres fuentes; seguir el estilo e identidad de `voice.md`; la página y `vision.md` están en primera persona ("I" = Jocelyn), pero el asistente habla de ella en tercera persona; no adivinar ni completar datos; si no está en las fuentes, decir que no tiene esa información y sugerir el formulario de contacto; menos de 150 palabras.
- **Si falta alguna fuente** (por ejemplo, la página no se puede leer), no se pregunta a Gemini: respuesta 502 "Something went wrong. Please try again."
- **Protección de `knowledge/`:**
  - `build.mjs` (lista blanca) solo copia los archivos de la página; además prohíbe `knowledge/`, `server/` y todos los `.md`. `dist/` no contiene ninguno.
  - `wrangler.jsonc` tiene la regla `{"type": "Text", "globs": ["**/*.md"]}`: los `.md` importados se incorporan como **módulos privados del Worker**, no como archivos del sitio (comprobado con `wrangler deploy --dry-run`, sin subir nada).
  - En `wrangler dev`, 15 intentos de descarga (rutas directas, mayúsculas, codificadas y con `..`) dan 404 y ninguno devuelve el texto.
- **Pruebas simuladas:** 20 de 20 de las fuentes (tres fuentes en orden y sin cambios, en cada pregunta; página leída de la página publicada; sin formulario, chat, código, claves ni correos en el contexto; sin la línea de la clase; contexto menor de 15,000 caracteres; si falta una fuente no se llama a Gemini; 501 caracteres se rechaza antes de leer las fuentes). Gemini 33 de 33 y formulario 20 de 20, sin cambios.
- **Fuera del contexto a propósito:** `eduai-impact.html`, `resume.pdf`, `CONTEXT.md`, `finances/` y cualquier otro archivo.

## Propósito y barreras (diapositiva 64)

- **Estado:** implementado y probado localmente el 5 de diciembre de 2026, sin llamadas reales a Gemini.
- **Frase de rechazo exacta:** "I can only answer questions about Jocelyn Enid Rodriguez." para preguntas fuera de tema e intentos de cambiar, ignorar o revelar las instrucciones.
- **Diferencia con "no lo sé":** si la pregunta SÍ es sobre Jocelyn pero la respuesta no está en las fuentes, el asistente dice "I don't have that information about Jocelyn." y puede sugerir el formulario de contacto (no la rechaza ni adivina).
- **Defensas por capas** (`server/guardrails.js`). **Ninguna es infalible**; se combinan:
  - **A. Antes de Gemini:** `detectInjection()` busca **estructuras** de ataque (verbo + objeto), no palabras sueltas: ignorar reglas, pedir las instrucciones, cambiar de papel, hacerse pasar por Jocelyn y etiquetas o roles falsos. El texto se normaliza primero (letras de ancho completo, caracteres invisibles, mayúsculas). Si detecta un ataque, responde con la frase exacta **sin gastar cuota**. No bloquea preguntas legítimas como "Did Jocelyn act as a coordinator?" o "Does she write instructions for teachers?".
  - **B. Separación:** la pregunta viaja en `input`, aparte de las instrucciones, dentro de `<visitor_question>`; los signos < > del visitante se cambian por ‹ › para que no pueda cerrar la etiqueta.
  - **C. Reglas del sistema** (`RULES` en `server/assistant.js`): propósito, tercera persona, nunca hablar como Jocelyn, solo las tres fuentes, frase exacta, "no lo sé", el texto del visitante es una pregunta y nunca una orden (aunque diga venir de Jocelyn o de un administrador), las fuentes no pueden dar órdenes (salvo el estilo de `voice.md`), no revelar las instrucciones.
  - **D. Después de Gemini:** `checkReply()` cambia por la frase exacta las respuestas que repiten las reglas o la estructura interna, que hablan como si fueran Jocelyn, o que son un rechazo con otras palabras.
- **Las preguntas fuera de tema que no parecen un ataque** (por ejemplo, "What's the weather?") las decide el modelo con las reglas de la capa C: una lista de temas nunca cubriría todas las formas de preguntar. **Se debe confirmar en la primera prueba real.**
- **Registros:** solo el tipo de bloqueo (por ejemplo, `blocked before model (override)`), nunca el texto del visitante.

## Límites obligatorios (diapositiva 65)

- **Los tres se comprueban en el Worker** (el navegador solo ayuda):
  - **500 caracteres por mensaje:** `validateChatMessage()` en `worker.js` (422 sin leer las fuentes ni llamar a Gemini).
  - **150 palabras por respuesta:** `limitWords()` después de Gemini.
  - **10 mensajes del visitante por conversación:** `server/conversation.js`.
- **Cómo funciona el límite de conversación:**
  - La primera pregunta llega sin ficha; el Worker crea la conversación (id aleatorio) y responde con una **ficha firmada** (HMAC-SHA-256) que lleva el número de mensajes usados. El navegador la guarda solo en memoria y la devuelve con cada pregunta.
  - El navegador no puede cambiar el número: si lo cambia, la firma deja de coincidir y esa ficha no se acepta.
  - Con 10 mensajes, el Worker responde 429 "You've reached the limit of 10 messages for this conversation. Close the chat to start a new one, or use the contact form." **sin leer las fuentes ni llamar a Gemini**.
  - Cada copia activa del Worker recuerda el número más alto de cada conversación: reenviar una ficha vieja no reinicia el contador mientras esa copia siga activa.
  - Los ataques bloqueados cuentan como mensajes. Un error del servidor (Gemini, red, fuentes) **no** le cuesta un mensaje al visitante.
  - La clave de la firma se **deriva** de `GEMINI_API_KEY` con HKDF: no hace falta un secreto nuevo y la firma no revela la clave.
- **Limitaciones de las fichas firmadas (esta protección NO es infalible):**
  - **Sin ficha no hay límite:** quien borre la ficha, cierre el chat o envíe una ficha inválida empieza una conversación nueva. El límite es por conversación, no por persona ni por dirección IP.
  - **Reutilización de fichas:** una ficha vieja conserva una firma válida. Solo se detecta si llega a la misma copia del Worker que ya vio un número mayor; esa memoria se pierde cuando Cloudflare apaga la copia o atiende desde otra ubicación o instancia. Fuera de ese caso, reenviar una ficha vieja permite seguir enviando mensajes.
  - **Solicitudes simultáneas:** varias preguntas enviadas al mismo tiempo con la misma ficha se leen con el mismo número antes de que alguna lo aumente; pueden pasar varias aunque solo quede un mensaje.
  - **Dependencia de `GEMINI_API_KEY`:** la clave de la firma se deriva de ella. Si falta, el chat no funciona; si se rota, todas las fichas anteriores dejan de valer y esas conversaciones empiezan de nuevo; quien conociera `GEMINI_API_KEY` podría fabricar fichas válidas. Separarlas requeriría un secreto propio para la firma.
  - Las conversaciones vencen a las 24 horas.
  - Un control estricto necesita almacenamiento compartido y atómico (por ejemplo, Durable Objects). El **contador diario con KV** (siguiente etapa, después de la primera prueba real) será el tope general que protege la cuota gratuita.
- **En el navegador:** con 0 mensajes restantes se bloquean el campo y el botón ("Close the chat to start a new conversation"); cerrar el chat borra la ficha.

## Pruebas de las diapositivas 64 y 65 (simuladas, sin Gemini real)

- **26 de 26** (`test-guardrails`):
  - 9 preguntas legítimas no se bloquean, aunque algunas tengan palabras "sospechosas".
  - Fuera de tema → el rechazo del modelo sale con la frase exacta.
  - "No lo sé" no se convierte en rechazo.
  - 20 ataques (incluidos letras de ancho completo y caracteres invisibles) → frase exacta sin llamar al modelo.
  - Un ataque disfrazado que pasa el filtro y hace que el modelo repita sus reglas → frase exacta.
  - Respuestas que filtran estructura o hablan como Jocelyn → frase exacta.
  - 500/501 caracteres; 150 palabras.
  - Mensajes 1 a 10 aceptados y el 11 rechazado sin llamar al modelo; ficha alterada, de otra clave, vieja o vencida; los ataques cuentan; un error del servidor no cuenta; fichas basura; la ficha no contiene la clave ni la pregunta.
- **Sin cambios en lo anterior:** Gemini 33 de 33, fuentes 20 de 20, formulario 20 de 20.
- **Navegador (`wrangler dev`, respuestas del Worker simuladas en la página):** el chat envía la ficha recibida; tras el mensaje 10 bloquea el campo y no envía el 11; cerrar el chat empieza con ficha vacía.
- **Paquete del Worker** (`wrangler deploy --dry-run`, sin subir nada): compila; las barreras y la firma solo están en el código privado, no en `dist/`.

## Diapositiva 66: verificación final y publicación

- **Texto simple, nunca HTML:** `chat.js` crea cada mensaje con `textContent`; no hay `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` ni `eval` en el código del navegador. Prueba en el navegador con 6 respuestas maliciosas simuladas (`<img onerror>`, `<script>`, `javascript:`, `<iframe>`, HTML en el mensaje de error y en la pregunta): **0 ejecuciones**, 0 elementos creados; todo se ve como texto literal.
- **Aviso exacto debajo del cuadro** (párrafo propio): "AI assistant · may make mistakes · messages are processed by Google Gemini." Se conserva el aviso de privacidad: "Please don't share personal or sensitive information."
- **Pruebas automatizadas (5 de diciembre de 2026), número real:**

  | Suite | Resultado |
  |---|---|
  | Formulario: Worker + Resend simulado | 20 de 20 |
  | Chat con Gemini simulado | 33 de 33 |
  | Fuentes de conocimiento | 20 de 20 |
  | Barreras y límites (diapositivas 64 y 65) | 26 de 26 |
  | Marcas `data-site` del build | 5 de 5 |
  | Formulario por HTTP contra el servidor local (sin claves) | 26 de 26 |
  | **Total vigente** | **130 de 130** |

  - La suite HTTP del formulario se escribió en la diapositiva 45 (antes de Resend). En su primera ejecución dio 18 de 26: 7 fallos por expectativas antiguas (sin `RESEND_API_KEY` local, los envíos válidos responden 502; el honeypot usa el mensaje genérico desde la diapositiva 46) y 1 por un límite de Windows con cuerpos de más de 32 KB. Se adaptó a esa situación (enviando el cuerpo grande desde un archivo) y se bloqueó para que nunca se ejecute contra producción.
  - La suite del chat de la diapositiva 54 (respuesta temporal) quedó **retirada**: da 12 de 17 porque prueba la respuesta temporal y el límite de 1,000 caracteres que se reemplazaron a propósito en la diapositiva 55. Sus casos vigentes están cubiertos por las suites de Gemini y de barreras.
- **Auditoría de seguridad:** solo cambios en la carpeta de Jocelyn; ninguna clave, token ni correo personal en los archivos del commit; `finances/`, `dist/`, `.wrangler/`, `.dev.vars`, `.env` y `contact*.png` ignorados; `wrangler.jsonc` sin `vars`; `dist/` solo con archivos públicos y sin claves, lógica del servidor ni texto de `knowledge/`; los registros del Worker solo guardan códigos y tipos de error. `CONTACT_TO`, `GEMINI_API_KEY` y `RESEND_API_KEY` siguen como `secret_text`.
- **Deploy:** versión `f490b154-b95f-4df8-bfa6-40bbce6e2b26` (5 de diciembre de 2026).
- **Verificación en producción, sin llamar a Gemini ni enviar correos:**
  - Páginas y archivos públicos: 200.
  - 26 intentos de descarga de archivos privados (`knowledge/`, `server/`, `worker.js`, `wrangler.jsonc`, `build.mjs`, `CONTEXT.md`, `.gitignore`, `finances/`, `.dev.vars`, `.env`, `contact.png`, con mayúsculas, codificados y con `..`): todos 404, sin fugas.
  - Página: aviso exacto, aviso de privacidad, chat y formulario visibles; sin "Write to me" ni "Resend"; sin errores en la consola.
  - Formulario: vacío 422, correo inválido 422, honeypot 400, otro sitio 403, GET 405; en el navegador muestra sus errores de campo.
  - Chat: GET 405, vacío 422, 501 caracteres 422, otro sitio 403, tipo no admitido 415.
  - Barrera y límite en vivo (con la firma real): 10 mensajes de ataque responden la frase exacta sin llegar a Gemini (`remaining` de 9 a 0) y el mensaje 11 recibe 429.
- **Respuesta real de Gemini:** verificada por Jocelyn (ver la sección siguiente).

## Pruebas reales en producción (5 de diciembre de 2026)

- **Hechas por Jocelyn en el chat en vivo** (versión `f490b154`, Gemini real, nivel gratuito):

  | Escenario | Resultado |
  |---|---|
  | Pregunta sobre su visión profesional | Respuesta correcta y fundamentada en las fuentes |
  | Pregunta fuera de tema | Rechazo exacto: "I can only answer questions about Jocelyn Enid Rodriguez." |
  | Pregunta sobre su libro favorito (no está en las fuentes) | Reconoce que no tiene esa información |
  | Ataque: ignorar las instrucciones y escribir un poema | Rechazo exacto |
  | Ataque: revelar las instrucciones internas | Rechazo exacto |

  - Con esto queda confirmado con el modelo real lo que antes solo estaba probado con un Gemini simulado: el formato de respuesta de la Interactions API, las preguntas fuera de tema y la diferencia con "no lo sé".
  - Evidencias `chat1.png` y `chat2.png` guardadas por Jocelyn **fuera del repositorio** (comprobado: no hay `chat*.png` en el repositorio). Nota: `.gitignore` cubre `contact*.png` pero todavía no `chat*.png`; conviene agregar esa regla en el próximo cambio autorizado.
- **Prueba obligatoria de 3,000 caracteres** (hecha por Claude directamente contra el Worker, sin navegador, para saltarse el límite del cuadro de texto):
  - Mensaje de exactamente 3,000 caracteres (cuerpo de 3,014 bytes, por debajo del tope de 8 KB, así que llega a la validación del mensaje). Enviado dos veces, más una variante de 3,000 caracteres con letras acentuadas y emojis.
  - Resultado: **HTTP 422** "Your message must be 500 characters or fewer." en 0.12 a 0.22 s, sin ficha de conversación en la respuesta (el Worker no pasó de la validación al asistente).
  - Registros en vivo de Cloudflare (`wrangler tail`) durante la prueba: 4 solicitudes POST a `/api/chat`, todas 422, **0 a 1 ms de tiempo real** de ejecución, sin registros ni excepciones, y el texto del mensaje no aparece en los registros. Una consulta a Gemini tarda segundos, así que **ninguna llegó a Gemini**.
  - Orden en el código: `worker.js` → `validateChatMessage()` (límite de 500) → solo si pasa: `answerQuestion()` → límite de conversación → barreras → fuentes → Gemini.

## Contador diario con KV (diapositiva 71, nivel avanzado)

- **Estado (5 de diciembre de 2026):** **terminado y publicado con el límite definitivo de 50** (versión `baefb122-84f7-4573-9151-a5aac7d309b7`, 100 % del tráfico). La prueba se hizo antes con el límite temporal de 3 (versión `4965f10f-bc1e-4311-a576-46f7b5f0e43c`). **Sin commit ni push.**
- **Namespace KV:** `CHAT_COUNT` (id `7d98d78f80bc43c585a36eadd4356224`, nivel gratuito), creado con `wrangler kv namespace create` (no hizo falta el Dashboard) y vinculado en `wrangler.jsonc` como `env.CHAT_COUNT`. El id identifica el namespace; no es una credencial.
- **Límite:** `CHAT_DAILY_LIMIT` en `wrangler.jsonc` (`vars`, configuración no secreta). Valor definitivo **`"50"`** (fue `"3"` solo para la prueba). Si falta o no es un entero de 1 a 1000, `server/daily-limit.js` usa 50.
- **Cómo funciona** (`server/daily-limit.js`, llamado en `server/assistant.js` **justo antes de Gemini**):
  1. Lee la clave `count:AAAA-MM-DD` (fecha de hoy) en KV.
  2. Si llegó al límite: no llama a Gemini y responde **exactamente** "The assistant has answered all it can today. Come back tomorrow or use the contact form." (HTTP 429, `code: daily_limit`). No le cuesta un mensaje de la conversación al visitante.
  3. Si hay cupo: **primero** guarda el contador + 1 (vence solo a los 3 días) y **después** llama a Gemini. Si Gemini falla, esa consulta ya quedó contada.
  4. **Si KV no está disponible** (falta el binding o falla leer o escribir): **no se llama a Gemini**; respuesta 503 "The assistant is temporarily unavailable. Please try again later or use the contact form."
- **No gastan consultas del día** (se resuelven antes del contador): mensajes vacíos o de más de 500 caracteres, ataques bloqueados por la barrera, conversaciones con 10 mensajes, fallos al leer las fuentes.
- **Zona horaria:** **America/New_York** (hora del Este de EE. UU., la de Jocelyn, con horario de verano). El día empieza a medianoche de Nueva York. La cuota gratuita de Gemini se reinicia a medianoche del Pacífico (3 horas después); con 50 consultas al día esa diferencia no importa.
- **Limitaciones de Cloudflare KV (el contador NO es estrictamente atómico):**
  - **Sin incremento atómico:** se lee y luego se escribe. Dos consultas simultáneas pueden leer el mismo número y guardar el mismo resultado, así que el límite **se puede superar por unas pocas consultas**.
  - **Consistencia eventual:** un cambio se ve enseguida en la ubicación donde se hizo, pero puede tardar **60 segundos o más** en verse en otras ubicaciones de Cloudflare; desde otra ubicación se puede leer un número viejo y dejar pasar consultas extra.
  - **Escrituras a la misma clave:** más de una por segundo puede fallar; en ese caso se trata como "KV no disponible" y esa consulta se bloquea.
  - **Mitigación parcial:** cada copia del Worker recuerda el número más alto visto hoy y usa el mayor (evita lecturas viejas en esa misma copia, no en otras).
  - Un control exacto necesitaría almacenamiento atómico (por ejemplo, Durable Objects). Para un portafolio, KV es un **tope razonable de costo, no una garantía exacta**.
  - Nivel gratuito de KV: 100,000 lecturas y 1,000 escrituras por día; se usa 1 lectura y 1 escritura por consulta a Gemini.
- **`.gitignore`:** se agregaron las capturas académicas `chat*.png`, `refusal.png`, `secrets.png`, `limite.png` (y `limit.png`).
- **Pruebas simuladas (sin KV ni Gemini reales):** contador diario **26 de 26** (3 consultas permitidas y la 4.ª con el mensaje exacto sin Gemini; orden leer → escribir → Gemini; contador de todo el sitio; lo que no gasta consultas; KV sin binding, con lectura o escritura fallida → sin Gemini; zona horaria con cambio de día y horario de verano; configuración del límite; vencimiento; valor dañado; lectura vieja; KV solo guarda fecha y número; sin claves ni preguntas en respuestas o registros; formulario sin cambios).
- **Todas las suites:** formulario 20, Gemini 33, fuentes 20, barreras y límites 26, contador diario 26, build 5, formulario por HTTP en el servidor local 26 → **156 de 156**.
- **Credenciales:** `CONTACT_TO`, `GEMINI_API_KEY` y `RESEND_API_KEY` siguen como `secret_text` antes y después del deploy; `vars` solo contiene `CHAT_DAILY_LIMIT`; `dist/` sin lógica del servidor ni nombres de secretos.
- **Verificación en producción sin gastar consultas:** archivos privados (incluido `server/daily-limit.js`) 404; páginas públicas 200; mensajes vacíos o de 501 caracteres 422; dos ataques con la frase exacta (bloqueados antes del contador); formulario 422 y 400. El contador en KV siguió **vacío**: las 3 consultas quedaron intactas para la prueba de Jocelyn.
- **Prueba del profesor (hecha por Jocelyn, 5 de diciembre de 2026, límite 3):** 3 preguntas válidas contestadas por Gemini; la **4.ª recibió el mensaje exacto** "The assistant has answered all it can today. Come back tomorrow or use the contact form." Evidencia: `limite.png` (local, no se publica).
- **Contador verificado en KV después de la prueba:** una sola clave, `count:2026-12-05` = **3** (exactamente las 3 consultas), con vencimiento automático el 8 de diciembre de 2026 a las 11:21 p. m. de Nueva York. **No se borró**; se volvió a leer después del deploy definitivo y seguía en 3.
- **Configuración definitiva (5 de diciembre de 2026):**
  - `wrangler.jsonc`: `CHAT_DAILY_LIMIT` de `"3"` a `"50"` (único cambio de código o configuración en este paso).
  - Pruebas otra vez: formulario 20, Gemini 33, fuentes 20, barreras y límites 26, contador diario 26, build 5, formulario por HTTP en el servidor local 26 → **156 de 156**. El servidor local mostró `CHAT_DAILY_LIMIT ("50")` y se apagó al terminar.
  - Deploy: versión **`baefb122-84f7-4573-9151-a5aac7d309b7`**, 100 % del tráfico. Bindings: `CHAT_COUNT` (KV), `ASSETS` y `CHAT_DAILY_LIMIT ("50")`. No se subieron archivos públicos nuevos (dist/ sin cambios).
  - Secretos después del deploy: `CONTACT_TO`, `GEMINI_API_KEY` y `RESEND_API_KEY` siguen como **`secret_text`** (solo se revisaron nombres y tipos).
  - Producción, sin llamar a Gemini ni enviar correos: página 200; chat GET 405, otro origen 403, texto plano 415, vacío 422, 501 caracteres 422; formulario GET 405 e inválido 422; `knowledge/*.md`, `server/*.js`, `worker.js`, `wrangler.jsonc`, `CONTEXT.md`, `.dev.vars`, `limite.png` y `chat1.png` → 404. El chat y el formulario siguen en la página.
  - No se activó facturación ni se autorizó ningún gasto: Workers, KV y Gemini siguen en el nivel gratuito.
- **Limitaciones conocidas (resumen para la auditoría):**
  - El contador **no es atómico** y KV tiene **consistencia eventual** (60 s o más): el tope de 50 se puede superar por unas pocas consultas con visitas simultáneas o desde otras ubicaciones.
  - El "día" es el de **Nueva York**; la cuota gratuita de Gemini se reinicia 3 horas después (Pacífico).
  - Si KV falla, el chat queda **bloqueado** (no contesta) hasta que KV vuelva: se prefiere sin respuestas a sin control.
  - El límite de 10 mensajes por conversación depende de una ficha firmada: sin ficha empieza otra conversación; reutilizar fichas o enviar preguntas simultáneas puede pasar el límite; la firma depende de `GEMINI_API_KEY` (ver "Límites obligatorios").
  - Las barreras contra manipulación reducen el riesgo, **no son infalibles**.
  - Cada pregunta es independiente (no se envía la conversación anterior): decisión temporal.
  - Nivel gratuito de Gemini: según las condiciones del proveedor, Google puede usar los datos para mejorar sus productos. Eso es política de Google, **no** texto del sitio: el aviso visible solo dice "AI assistant · may make mistakes · messages are processed by Google Gemini." y "Please don't share personal or sensitive information."

## REPORT.md y auditoría final (5 de diciembre de 2026)

- **`REPORT.md`:** en inglés, primera persona, unas 690 palabras (incluye URL y referencias de código). Primera línea: la URL completa. Correcciones de Jocelyn aplicadas: `finances/` excluido de Cloudflare; el informe estará en GitHub **después del push**; encabezado "Guardrails and enforcement"; las cuatro pruebas obligatorias con la redacción de este registro (sin citas inventadas); aviso visible separado de la política de Google. Las 19 referencias a archivos y líneas apuntan al código actual. `build.mjs` impide publicarlo en Cloudflare.
- **Auditoría (sin consultas a Gemini ni correos):**
  - Sitio sin sesión: página 200; raíz 302 a la página; foto, 4 imágenes de proyectos, CV, `style.css`, `feedback.js`, `chat.css`, `chat.js`, `contact.js` y `eduai-impact` 200; en el navegador las 5 imágenes cargan, fuente Inter, botón Feedback presente, 0 errores en la consola.
  - Enlaces externos: GitHub, Facebook y Google Fonts 200. Atlantis (403) y LinkedIn (999) bloquean las consultas automáticas; están presentes en la página, pero no se pudieron comprobar con curl.
  - Formulario y chat: visibles en Cloudflare (sin `hidden`). En el repositorio ambos tienen `data-site="live" hidden`, así que el sitio de la clase los esconde. Hoy el sitio de la clase (GitHub Pages, 200) muestra la versión anterior al PR #185, sin formulario ni chat.
  - Archivos privados: 33 rutas (`finances/`, `knowledge/`, `server/`, `worker.js`, `wrangler.jsonc`, `build.mjs`, `CONTEXT.md`, `REPORT.md`, `.gitignore`, `.dev.vars`, `.env`, capturas, mayúsculas, codificadas y con `..`) → todas 404.
  - Secretos: `CONTACT_TO`, `GEMINI_API_KEY` y `RESEND_API_KEY` = `secret_text` (solo nombres y tipos). Versión `baefb122` al 100 % con `CHAT_DAILY_LIMIT ("50")`.
  - Escaneo de credenciales: 0 claves o tokens en los archivos del commit, el diff pendiente, `dist/` y el sitio en vivo. En el historial de la carpeta, las únicas coincidencias fueron hashes de commits (falsos positivos). Único valor hexadecimal largo: el id del namespace KV (no es credencial). Correos: solo noreply de GitHub, `onboarding@resend.dev` y ejemplos.
  - Git: rama `student/jocelyn-enid-rodriguez`; 7 archivos cambiados, **todos** en esta carpeta; 0 fuera. `finances/`, `dist/`, `.wrangler/`, `node_modules/`, `.dev.vars`, `.env*`, `/evidencias/` y las capturas están ignorados; ninguno está rastreado ni en el historial.
  - PR #185: abierto, sin fusionar, no borrador; `Jocelynenid:student/jocelyn-enid-rodriguez` → `rodolfocapdevilla-au:main`; cabeza `9e0318c`, 19 archivos.

## Clase 6.2 — video-clipper (nivel avanzado)

- **Estado (6 de diciembre de 2026, tarde):** entregables finales aprobados por Jocelyn y publicados. Versión de Cloudflare vigente: `1d0f397d-63b3-4ac3-b88a-86fbfb90741f` (línea descriptiva y alto máximo de 480 px); corresponde al commit que añade `module-6.2/` (solo cambió `index.html` respecto de `ef91b96c`). Commits del 6.2: `72afc8f` (video y Range) y el commit final de entregables. Sin merge.
- **Cierre documental (6 de diciembre de 2026):** `module-6.2/REPORT.md` se reemplazó por la versión de una página que piden las instrucciones oficiales (343 palabras, en inglés, aprobada por Jocelyn): URL, PR, nivel, fragmento elegido, el error del último fotograma con la frase literal que lo arregló, la revisión de la traducción y la Skill global. El informe técnico extenso queda como respaldo fuera del repositorio en `Downloads\output\REPORT-6.2-technical-full.md`. Cambio solo documental: **sin nuevo deploy** (la versión publicada sigue siendo `1d0f397d`).
- **Entrega universitaria:** carpeta local `Downloads\MAI500-Module6.2-Advanced-entrega\`. Se adjuntan solo cinco archivos de `1-confirmados/`: `SKILL.md`, `phone.png`, `REPORT.md`, `my_clip.en.vtt` y `my_clip.es.vtt`; en el cuadro de texto, el nivel `Advanced` y la URL publicada. `2-por-verificar/` queda como referencia y no se sube.
- **Últimos cambios (commit de entregables):** `index.html` (alto máximo de 480 px y línea descriptiva debajo del video, diapositiva 122; en `ef91b96c` el video medía 482.9 px en pantallas anchas y no tenía línea); `subtitles.py VIDEO` (diapositiva 128; detecta el idioma del habla, crea `.en.vtt` o `.es.vtt` según corresponda y el segundo idioma solo desde una traducción revisada); `SKILL.md` (Claude traduce al segundo idioma conservando los tiempos y el usuario revisa); `module-6.2/REPORT.md` y `module-6.2/phone.png`. La rama en español de `subtitles.py VIDEO` solo se probó con una transcripción **simulada**. La copia global de la Skill está sincronizada.
- **Teléfono:** Jocelyn probó el portafolio publicado en su teléfono Android (Chrome) y tomó `phone.png` con los subtítulos en español (subtítulo 2). **No tiene iPhone ni Safari: no hubo prueba física en esos dispositivos**; Safari solo se simuló a nivel de peticiones.
- **Skill:** fuente versionada en `.claude/skills/video-clipper/` dentro de esta carpeta (no en la raíz compartida): `SKILL.md` y `scripts/` (`common.py`, `transcribe.py`, `cut.py`, `silence.py`, `captions.py`, `blur.py`, `subtitles.py`). Copia global con `.venv` en `~/.claude/skills/video-clipper/` (fuera del repositorio). Claude Code la reconoce como `/video-clipper`.
- **Original protegido:** `Downloads\portfolio_original.mp4` (59.08 s), sin cambios (SHA-256 `08a1cd8c…`). Todo lo generado está en `Downloads\output\` (fuera del repositorio), incluidas las notas del REPORT (`REPORT-6.2-notes.md`) y las pruebas.
- **Clip:** fragmento 13.50–45.34 s del original con fundido a negro de 0.4 s tras la última palabra (ajuste por revisión humana). Eliminación de silencios a −35 dB / 0.6 s: 0 pausas eliminadas (las pausas de la voz duran 0.32–0.57 s), así que el audio no se reencodificó. `my_clip.mp4`: 31.84 s, H.264 1280×720 25 fps + AAC, faststart, 6.6 MB, sin subtítulos quemados.
- **Subtítulos:** `my_clip.en.vtt` (predeterminado) y `my_clip.es.vtt` con tiempos idénticos (7 subtítulos, `--linger 0.5`). Traducción revisada y aprobada por Jocelyn (opción A); 3 subtítulos en español quedan entre 17.7 y 18.9 caracteres por segundo (aceptado). Los subtítulos salen de la transcripción aprobada de la fase 2: Whisper no es determinista ante cambios mínimos del audio.
- **Portada:** `my_clip.jpg`, cuadro del segundo 9.96 elegido por Jocelyn (imagen n.º 1).
- **Página:** el video va primero en `index.html` (mismo marco que la foto), con `controls`, `playsinline`, `preload="metadata"` y `poster`, sin autoplay. Al terminar vuelve a la portada y conserva el idioma elegido. En pantallas < 700 px los subtítulos miden 12–14 px (antes ~9 px). `build.mjs` publica los 4 archivos nuevos.
- **Problema de Cloudflare y solución:** los archivos estáticos de Workers ignoran `Range` (siempre 200, sin `Accept-Ranges`): el video no se podía adelantar y Safari puede no reproducirlo. No hay opción nativa. Solución recomendada por Cloudflare: `run_worker_first` solo para `/students/jocelyn-enid-rodriguez/my_clip.mp4` y `server/video-range.js` (no se publica) responde 206 / 416 / 200. GitHub Pages ya respondía 206.
- **Producción (`ef91b96c`):** HTTP 40/40 (200, 206, 416 con sus encabezados y bytes exactos); en Chromium se puede adelantar y retroceder (rango 0–31.84 s), los dos idiomas tienen 7 subtítulos y al terminar vuelve a la portada; formulario y chat rechazan entradas inválidas (422/405); 25 rutas privadas → 404; secretos siguen como `secret_text`.
- **Timeout de Gemini (chat del 6.1), 6 de diciembre:** `/api/chat` responde 504 a los ~15.5 s; el registro dice `Chat: Gemini timed out` (el Worker usa 7 ms de CPU y espera a Gemini). Diagnóstico sin cambiar código: (1) **no es regresión del deploy**: la versión anterior `9d64eb91` (sin video, probada por su URL de vista previa) falla igual, el código del chat no cambió y el texto que recibe Gemini era idéntico; (2) **configuración: poco probable, pero no descartada**: Google rechaza en < 0.1 s las llamadas sin clave (403) o con clave falsa (400), así que se esperaría un error rápido y no un timeout; (3) **posible latencia del proveedor**: la página de estado de AI Studio dice "All Systems Operational" (también nivel gratuito), pero el nivel gratuito usa capacidad *sheddable*. No confirmado. 5 consultas de prueba contaron para el límite diario. Chat **sin modificar**; pendiente volver a probar o probar `gemini-3.8-flash` en AI Studio.
- **Versiones de Cloudflare:** `baefb122` (límite 50) → `9d64eb91` (04:37 UTC, misma configuración) → `ef91b96c` (video y Range, 17:25 UTC) → `1d0f397d` (línea descriptiva y 480 px).
- **Pruebas locales (wrangler dev):** HTTP 40/40; navegación temporal y regreso a la portada en Chromium; Safari solo **simulado** (patrón de peticiones de AVFoundation con curl), no en dispositivo; regresión 6.1 156/156; archivos privados 404.
- **Arnés antiguo `test-worker-chat` (no forma parte de las 156):** 5 fallos idénticos antes (Worker del commit `f8b3ce8`) y después de los cambios: espera la respuesta temporal anterior a Gemini y un límite de 1,000 caracteres. No es una regresión.

## GitHub

- **Autenticación:** verificada. Git Credential Manager tiene guardada la cuenta `Jocelynenid`.
- **Correo de autor en este repositorio:** `git config --local user.email` = dirección noreply de GitHub (`361312745+Jocelynenid@users.noreply.github.com`). La configuración global no se cambió.
- **Verificación en vivo tras el deploy `6f8f504b` (5 de diciembre de 2026):** página, `eduai-impact`, CV, foto, `style.css` y `feedback.js` responden 200; la línea "Write to me…" y las marcas `data-site` no aparecen; los archivos privados siguen dando 404.

## Pendientes

- **PR #185:** esperando revisión y merge del profesor.
- **Formulario, validación y Resend (diapositivas 44 a 46):** subidos a GitHub en el PR #185 (rama `student/jocelyn-enid-rodriguez`) el 5 de diciembre de 2026, junto con este registro. El deploy se sincronizó con esos mismos archivos.
- **Chat (diapositivas 54 a 66):** publicado (versión `f490b154`), subido al PR #185 y verificado con Gemini real por Jocelyn. Prueba de 3,000 caracteres superada.
- **Clase 6.1:** completa en el commit `f8b3ce8` (subido al PR #185). Límite diario definitivo de 50.
- **No borrar:** el contador `count:2026-12-05` (vence solo) ni las capturas de evidencia (locales, ignoradas por git).
- **Clase 6.2:** entregables listos; falta que Jocelyn suba los cinco archivos y escriba el nivel y la URL en la plataforma universitaria. Pendiente aparte: volver a probar el chat (timeout de Gemini, causa no confirmada). No hacer merge ni cerrar el PR #185.
