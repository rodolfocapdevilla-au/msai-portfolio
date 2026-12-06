# Contexto del proyecto — Jocelyn Enid Rodriguez

Última actualización: 5 de diciembre de 2026

## Curso y tarea

- **Curso:** MAI 500
- **Módulo:** 6
- **Tarea:** 6.1
- **Nivel seleccionado:** avanzado
- **Ámbito de trabajo:** solo `students/jocelyn-enid-rodriguez/`. No se modifican archivos de otros estudiantes ni archivos compartidos de la raíz.

## Repositorio

- **Copia local:** `C:\Projects\msai-portfolio`
- **Carpeta de estudiante:** `students/jocelyn-enid-rodriguez`
- **Rama activa:** `student/jocelyn-enid-rodriguez`

### Remotos

- `origin` (fork propio): https://github.com/Jocelynenid/msai-portfolio.git
- `upstream` (repositorio del curso): https://github.com/rodolfocapdevilla-au/msai-portfolio.git

### Estado de sincronización (5 de diciembre de 2026)

- `HEAD` coincide con `upstream/main` en `5806290` (0 commits de diferencia). Se llegó por fast-forward desde `upstream/main`.
- La rama local está 116 commits por delante de `origin/student/jocelyn-enid-rodriguez`. Son commits del curso que aún no se han enviado al fork; ninguno toca esta carpeta.
- `origin/main` del fork sigue en `6e8e6f0` (desactualizado). Por eso el panel Changes muestra +6,371 / −88 al comparar contra él.
- Árbol de trabajo limpio antes de crear este archivo.

### Herramientas

- Node.js `v26.14.0`, npm `11.21.3` (en PowerShell se usa `npm.cmd`).
- Wrangler: no instalado. Pendiente de decidir si se usa `npx.cmd wrangler` o una instalación.

## Clase 6.1

### Mi dirección en vivo

- **Cloudflare:** https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev
  - La raíz redirige a la página: https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/
  - Primer deploy: 5 de diciembre de 2026, plan gratuito, versión `5f20263f-24a6-4ec3-9cee-0be0f5c417df`.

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
- Línea "Write to me, or ask my assistant ›" bajo mi nombre, solo en el sitio de la clase (diapositiva 31; ver "Sitio de la clase y dirección en vivo"). Verificada localmente; **todavía sin deploy ni commit**.

### El paso que sigue

Orden oficial del profesor:

1. ~~Preparación para Cloudflare (diapositiva 23).~~ Hecho el 5 de diciembre de 2026.
2. ~~Primer deploy del Worker `jocelyn-enid-rodriguez` (diapositiva 27).~~ Hecho el 5 de diciembre de 2026.
3. ~~Verificación de archivos excluidos en la dirección publicada.~~ Hecho el 5 de diciembre de 2026: `CONTEXT.md`, `finances/nota.md`, `knowledge/`, `wrangler.jsonc`, `build.mjs`, `.gitignore` y `_redirects` dan 404.
4. ~~Línea de contacto solo en el sitio de la clase (diapositiva 31).~~ Hecho localmente el 5 de diciembre de 2026; pendiente de revisión, commit, push y deploy.
5. **Siguiente:** crear el formulario de contacto (diapositiva 44), marcado `data-site="live" hidden` para que se esconda en el sitio de la clase.

## Carpeta privada

- `finances/` guarda notas privadas que **nunca** se suben al repositorio. Solo contiene `nota.md`, vacía, sin información financiera real.
- `students/jocelyn-enid-rodriguez/.gitignore` contiene la regla `/finances/`. La barra inicial la limita a esta carpeta de estudiante.
- Verificación (5 de diciembre de 2026):
  - `git check-ignore -v students/jocelyn-enid-rodriguez/finances/nota.md` → la ignora la regla de la línea 2 de `.gitignore` (`/finances/`).
  - `git ls-files students/jocelyn-enid-rodriguez/finances` → sin resultados: ningún archivo de `finances/` está bajo control de versiones.
  - `git status` no muestra `finances/`.

## Cloudflare

- **Worker:** `jocelyn-enid-rodriguez`, solo archivos estáticos (sin código de servidor ni secretos).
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

## Pendientes de verificación

- **Autenticación de GitHub:** pendiente de verificar.
- **Commit y push:** `index.html` (modificado), `.gitignore`, `CONTEXT.md`, `build.mjs` y `wrangler.jsonc`, pendientes de autorización.
- **Deploy:** la línea de contacto no cambia la dirección en vivo (se elimina allí), pero el nuevo `build.mjs` aún no se ha publicado.
