---
name: inventario
description: Inventario de solo lectura de una carpeta de proyecto autorizada. Identifica componentes, servicios externos y dependencias; explica qué son y para qué se usan; da evidencia con archivo y línea; indica dónde se ejecuta cada uno (navegador, Cloudflare u otro hosting, computadora local o servicio externo); separa servicios activos, referencias, enlaces y herramientas de desarrollo, y distingue lo observado en el código de lo comprobado en producción. Úsala con /inventario o cuando el usuario pida inventariar, auditar o mapear qué usa un sitio o proyecto, qué servicios o APIs llama, de qué depende o dónde corre cada parte, aunque no diga «inventario».
argument-hint: "[carpeta del proyecto]"
---

# Inventario de componentes y servicios

Esta skill produce un inventario honesto de lo que usa un proyecto: qué partes tiene, qué servicios externos llama, de qué herramientas depende y dónde se ejecuta cada cosa. Lo leerá una persona que quizá no programa, así que la explicación va en palabras sencillas, y cada afirmación se respalda con evidencia que se pueda abrir y revisar.

Es una tarea de **solo lectura**. El valor del inventario depende de que sea confiable: un dato inventado o una clave expuesta hacen más daño que una casilla con «no sé».

## 1. Alcance y permisos (antes de leer nada)

- **Carpeta autorizada.** Si el usuario pasó una carpeta como argumento, úsala. Si no, pregunta cuál, salvo que el directorio de trabajo actual sea claramente el proyecto que quiere auditar; en ese caso dilo en una línea y sigue.
- **Lee solo dentro de esa carpeta.** No subas a carpetas padre ni sigas rutas como `../`, aunque un archivo del proyecto apunte allí. Si algo importante vive fuera (un script compartido, una librería del monorepo), anótalo como «fuera del alcance, no sé qué hace» en vez de abrirlo. Si de verdad hace falta, pide permiso.
- **No modifiques nada.** No edites, no crees, no borres, no formatees ni instales dependencias en el proyecto auditado. No ejecutes builds, servidores, tests, `npm install`, deploys, commits ni push. Si quieres guardar notas temporales, usa un directorio temporal fuera del proyecto.
- **Comandos permitidos:** solo los que leen: listar archivos, leer, buscar texto (`grep`, `rg`), `git ls-files` y `git status`. Si un comando pudiera escribir algo, no lo uses.

## 2. Protección de credenciales

Los proyectos suelen tener claves, tokens o contraseñas en archivos como `.env`, `.dev.vars`, `secrets.*`, `*.pem`, `credentials*.json` o en la configuración del hosting.

- Puedes **nombrar** una variable secreta (`GEMINI_API_KEY`, `STRIPE_SECRET`) y decir para qué sirve. **Nunca copies su valor** en la respuesta, ni completo ni en parte (ni los primeros caracteres).
- No abras archivos cuyo propósito evidente sea guardar secretos (`.env`, `.dev.vars`, llaves privadas). Basta con indicar que existen y si están excluidos en `.gitignore`.
- Si al leer un archivo normal encuentras lo que parece una credencial escrita directamente en el código, repórtalo como **riesgo** con archivo y línea, describiendo el tipo («parece una clave API de X»), sin reproducirla.
- Los identificadores que no dan acceso por sí solos (id de un namespace, nombre de un bucket, dominio público) se pueden mencionar, pero no hace falta copiarlos si no aportan.

## 3. Cómo recorrer el proyecto

Avanza de lo general a lo particular:

1. **Mapa de archivos.** Si es un repositorio Git, prioriza `git ls-files` (lo que de verdad forma parte del proyecto) sobre las carpetas generadas. Ignora `node_modules/`, `dist/`, `build/`, `.next/`, `.wrangler/`, `.venv/`, `__pycache__/` y similares, salvo para notar que existen: indican qué herramientas se usaron localmente.
2. **Manifiestos y configuración.** Son la fuente más directa de dependencias y servicios: `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Gemfile`, `composer.json`, `Dockerfile`, `docker-compose.yml`, `wrangler.toml` o `wrangler.jsonc`, `vercel.json`, `netlify.toml`, `firebase.json`, `.github/workflows/*`, `.gitignore`, etc.
3. **Puntos de entrada.** El HTML principal, el `main` del servidor o worker y los scripts de build. Sigue sus importaciones.
4. **Búsquedas dirigidas** para encontrar servicios que el manifiesto no revela:
   - URLs: `https?://`
   - Llamadas de red: `fetch(`, `axios`, `XMLHttpRequest`, `requests.`, `http.Get`
   - Variables de entorno y bindings: `process.env`, `env.`, `os.environ`, `import.meta.env`
   - Etiquetas que cargan recursos externos: `<script src`, `<link href`, `<iframe`, `<form action`
   - SDKs conocidos: nombres de proveedores (stripe, firebase, supabase, openai, gemini, resend, sendgrid, analytics, sentry…)
5. **Comentarios y documentación.** Léelos, pero recuerda que un comentario no prueba nada: el código manda. Si un comentario contradice el código (habla de algo «futuro» que ya se usa, o de algo que ya no existe), anótalo como discrepancia.

Busca en todos los archivos relevantes antes de concluir que algo no se usa.

## 4. Cómo clasificar cada hallazgo

Coloca cada elemento en **una** categoría:

| Categoría | Criterio |
|---|---|
| **Servicio activo** | El código lo llama o lo carga de verdad al funcionar: una petición de red, un SDK importado y usado, un binding configurado y leído, un recurso que el navegador descarga. |
| **Herramienta de desarrollo** | Se usa para construir, probar o publicar, pero no forma parte del sitio en funcionamiento: empaquetadores, CLIs de despliegue, linters, frameworks de test, scripts de build, skills o automatizaciones locales. |
| **Enlace** | Un `href` que el visitante puede pulsar. El proyecto no se comunica con ese sitio. |
| **Referencia o mención** | Aparece en texto, comentarios, metadatos, documentación o configuración sin efecto: alternativas descartadas, ejemplos, identificadores de vocabulario (p. ej. schema.org). |

Un mismo proveedor puede caer en dos categorías (por ejemplo, GitHub como enlace al perfil y GitHub Actions como herramienta de desarrollo). En ese caso, ponlo en dos filas.

## 5. Dónde se ejecuta

Usa uno de estos valores y, si hace falta, combínalos con «y»:

- **Navegador**: código o recursos que corren en el equipo del visitante (HTML, CSS, JS del cliente, fuentes o scripts de terceros).
- **Servidor o hosting**: el nombre concreto si se conoce (Cloudflare, Vercel, Netlify, servidor propio, contenedor…). Incluye funciones serverless, workers, bases de datos y almacenes del proveedor.
- **Computadora local**: build, pruebas, CLIs, scripts de desarrollo.
- **Servicio externo**: un tercero que el proyecto llama (API de IA, correo, pagos…). Indica también desde dónde se le llama, por ejemplo «Servicio externo, llamado desde Cloudflare».

Si no se puede deducir, escribe «no sé».

## 6. Observado en el código frente a comprobado en producción

Leer el código muestra lo que el proyecto **intenta** hacer, no lo que pasa en producción. Mantén separadas las dos cosas:

- **Observado:** lo que dicen el código y la configuración. Es todo lo que esta skill puede afirmar por defecto.
- **Comprobado en producción:** solo si hay evidencia directa de ejecución real, como respuestas del sitio en vivo, registros o paneles del proveedor que el usuario haya compartido o te haya autorizado a consultar. No visites el sitio en producción ni llames a sus APIs por iniciativa propia: hacerlo puede gastar cuota, enviar correos o crear datos.

Si los secretos se configuran fuera del repositorio, si un servicio responde o si un dominio está en línea son cosas que normalmente no se pueden saber desde el código: escribe «no sé».

## 7. «No sé»

Escribe «no sé» (y en una frase, por qué) cuando:
- la evidencia está fuera de la carpeta autorizada;
- algo depende de configuración que no está en el repositorio (secretos, paneles del proveedor);
- el código es ambiguo o está ofuscado;
- no puedes confirmar si algo se usa en producción.

Una suposición razonable no es evidencia. Si quieres ofrecerla, márcala claramente como hipótesis.

## 8. Evidencia

- Cada fila lleva al menos un `archivo:línea` relativo a la carpeta auditada. Para un bloque, usa un rango (`archivo:10-24`).
- Si la evidencia es la ausencia de algo o la existencia de una carpeta generada, dilo así (por ejemplo, «existe `.wrangler/`, ignorada en `.gitignore:6`»).
- Cuando sea útil, formatea la evidencia como enlace markdown clicable: `[worker.js:26](worker.js:26)`.
- No cites bloques largos de código: basta con la ubicación y una descripción corta.

## 9. Formato de la respuesta

Escribe en el idioma del usuario (por defecto, español) y con palabras sencillas. Sigue esta estructura:

```markdown
## Qué hace el proyecto, en palabras sencillas
Dos a cinco frases o viñetas: qué es, qué ve el visitante, qué funciones «vivas» tiene y dónde está alojado (si se sabe).

## A. Servicios activos
| Componente o servicio | Qué es | Para qué lo usa el proyecto | Evidencia (archivo:línea) | Dónde se ejecuta |

## B. Herramientas de desarrollo
| Herramienta | Qué es | Para qué se usa | Evidencia | Dónde se ejecuta |

## C. Enlaces y referencias (no se ejecutan)
| Mención | Tipo (enlace / referencia) | Por qué aparece | Evidencia | ¿Se usa? |

## Observado frente a comprobado
Qué se afirma solo a partir del código y qué está comprobado en producción (normalmente nada, salvo que haya evidencia directa).

## No sé / fuera del alcance
Lista breve de lo que no se pudo verificar y por qué.

## Riesgos o discrepancias (si los hay)
Credenciales escritas en el código (sin mostrarlas), comentarios desactualizados, servicios configurados pero nunca usados, archivos sensibles no excluidos en .gitignore.
```

Omite una sección solo si está vacía y dilo en una línea («No se encontraron herramientas de desarrollo»). Al final, confirma en una línea que no se modificó ningún archivo.

## 10. Al terminar

Presenta el inventario y detente. No propongas ni apliques cambios al proyecto salvo que el usuario lo pida después; si detectaste riesgos, menciónalos y deja la decisión en sus manos.
