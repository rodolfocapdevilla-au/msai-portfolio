---
name: diagrama
description: Analiza, en modo de solo lectura, un proyecto autorizado (sitio web, portafolio, API, aplicación o servicio) y genera un diagrama de arquitectura profesional en SVG editable y PNG, con componentes, dependencias, flujos de solicitudes y datos, límites de confianza, ubicación de credenciales (solo nombres), entornos local, producción y servicios externos, y la distinción entre lo verificado en el código, lo confirmado en producción, lo inferido y los cambios pendientes de publicar. Elige herramientas ya instaladas sin instalar nada ni generar costos, y valida sintaxis, dimensiones, legibilidad y correspondencia con el código real. Úsala con /diagrama o cuando el usuario pida dibujar, mapear, documentar o visualizar la arquitectura, la infraestructura, el flujo de datos o el despliegue de un proyecto, o preparar un diagrama para un informe o una presentación, aunque no diga «diagrama».
argument-hint: "[carpeta del proyecto] [carpeta de salida opcional]"
---

# Diagrama de arquitectura de un proyecto

Esta skill dibuja cómo funciona de verdad un proyecto: qué partes tiene, dónde se ejecuta cada una, qué se comunica con qué, dónde viven las credenciales y qué está publicado frente a lo que solo existe en la computadora local. El resultado es un SVG editable y un PNG listos para un informe.

Lo mirará alguien que necesita entender el sistema de un vistazo, quizá sin conocimientos técnicos, y que puede tomar decisiones a partir de él. Un diagrama bonito pero inexacto es peor que ninguno: una flecha inventada o un cambio local dibujado como si estuviera en producción da una falsa seguridad. Por eso cada caja y cada flecha deben poder rastrearse hasta un archivo y una línea, o estar marcadas como inferidas.

## 1. Alcance, permisos y entradas

- **Carpeta autorizada.** Usa la que indique el usuario. Si no la indica, pregunta, salvo que el directorio de trabajo sea claramente el proyecto; en ese caso dilo en una línea.
- **Lee solo dentro de esa carpeta.** Lo que esté fuera (carpetas padre, recursos compartidos) se dibuja, si hace falta, como «fuera del alcance, no verificado».
- **No modifiques el proyecto.** No edites código, configuración ni documentos; no instales dependencias; no ejecutes builds, despliegues, commits ni push. Los únicos archivos que creas son los del diagrama, en la ruta de salida aprobada.
- **Ruta de salida.** Propón una carpeta dentro del proyecto que **no se publique** (comprueba el build, la lista de archivos publicados o el `.gitignore`) y confírmala con el usuario antes de escribir.
- **Archivos generados por el build.** Si una carpeta de salida del build (por ejemplo `dist/`, `build/`, `out/`) está dentro de la carpeta autorizada, examínala aunque Git la ignore: muestra lo que realmente se publica y puede contener copias de archivos cuyo origen está fuera del alcance. Distingue siempre en la evidencia si citas un **archivo fuente** o una **copia generada** (y de qué fuente procede), y ten en cuenta que la copia puede estar desactualizada respecto a la fuente.
- **Reutiliza auditorías previas.** Si en la conversación hay un inventario de servicios, una verificación contra documentación oficial u otra auditoría del mismo proyecto, úsala como punto de partida, pero **vuelve a leer los archivos actuales**: las líneas cambian y el diagrama debe reflejar el estado de hoy.

## 2. Credenciales y privacidad

- Nombra las variables secretas (`*_API_KEY`, `*_TOKEN`, destinatarios configurados como secreto) y dibuja **dónde viven** (panel del proveedor, gestor de secretos, variables del servidor). **Nunca** escribas su valor, ni completo ni en parte.
- No abras `.env`, `.dev.vars`, llaves privadas ni archivos equivalentes; basta con saber si existen y si están ignorados por Git.
- Los identificadores públicos (dominios, nombres de repositorio, nombres de bindings) pueden aparecer si aportan. Evita correos personales, IDs internos y datos de terceros que no sean necesarios.

## 3. Analizar la arquitectura

Recorre el proyecto de lo general a lo particular, igual que un inventario:

1. **Configuración de despliegue y build:** archivos de la plataforma (por ejemplo `wrangler.*`, `vercel.json`, `netlify.toml`, `Dockerfile`, `docker-compose.yml`, flujos de CI), scripts de build y listas de archivos publicados.
2. **Puntos de entrada:** el HTML principal, el servidor o worker, las rutas que atiende y sus importaciones.
3. **Llamadas salientes:** `fetch(`, SDKs, URLs, variables de entorno y bindings. Para cada una anota método, destino, autenticación y qué datos viajan.
4. **Recursos del navegador:** scripts, fuentes, formularios, video, subtítulos y cualquier recurso externo que cargue el cliente.
5. **Salida del build:** compara la lista de archivos publicados con lo que hay en la carpeta generada. Los scripts o recursos que el build copia desde fuera (librerías compartidas, widgets de terceros) también hacen peticiones desde el navegador y deben aparecer en el diagrama, citando la copia generada.
6. **Flujo de publicación:** control de versiones, ramas, pull requests, CI/CD, despliegues manuales con CLI. Consulta el historial de Git y, si el usuario lo autoriza, el estado público del repositorio o de los despliegues con peticiones de solo lectura.
7. **Cambios pendientes:** commits locales sin push, cambios sin commit, ramas sin fusionar, versiones desplegadas distintas del código actual.

Para cada componente, decide su **entorno**: local (computadora de desarrollo), desplegado o producción (indicando la plataforma) o servicio externo (un tercero que se llama). Si hay dos sitios publicados distintos (por ejemplo, un hosting estático y una plataforma con código de servidor), dibújalos como **componentes separados** y deja claro cuál ejecuta código. Confundirlos es un error frecuente.

## 4. Clasificar la evidencia de cada elemento

Distingue cuatro niveles, porque cada uno prueba algo distinto y confundirlos es el error más común:

| Nivel | Qué prueba | Ejemplo de evidencia |
|---|---|---|
| **Configuración** | Que algo está declarado | archivo de la plataforma, binding, variable, script de build |
| **Implementación** | Que el código lo usa de verdad | la llamada, la ruta o la cabecera en el código, con archivo y línea |
| **Despliegue** | Que esa versión está publicada | registro o panel del proveedor, historial de despliegues, versión publicada comparada con la local |
| **Funcionamiento confirmado** | Que responde como se espera ahora | petición de solo lectura en esta sesión con su código de estado y resultado |

Un despliegue que se hace a mano con una CLI y del que solo hay configuración es **configurado**, no desplegado ni verificado. Si además el resultado publicado coincide con la versión local, dilo así («configured · published result matches local build»), sin afirmar qué versión del servidor está activa.

**Los comentarios no son evidencia suficiente.** Un comentario o una nota del proyecto que afirma algo (un plan gratuito, un límite, una garantía, que algo «ya está desplegado») orienta, pero no prueba. Lo que solo respalda un comentario se rotula como *per code comment, not verified* o va al recuadro de no verificado.

**No atribuyas a un servicio externo lo que no se ha verificado.** Describe solo lo que el proyecto le envía y lo que recibe según el código (método, destino, datos). Qué hace el servicio con esos datos (almacenarlos, reenviarlos, entregarlos, su plan de facturación) es desconocido salvo que lo confirme una fuente oficial o una prueba autorizada, y así debe constar.

Cada caja y cada flecha pertenecen además a una de estas categorías visuales:

| Categoría | Criterio | Cómo se dibuja |
|---|---|---|
| **Verificado en el código** | Configuración o implementación leída en los archivos actuales, con archivo y línea | Línea continua |
| **Confirmado en producción** | Además se comprobó con una petición de solo lectura (respuesta en vivo, API pública, registro de despliegue) en esta sesión | Línea continua y mención en la leyenda («confirmado en producción: …») |
| **Documentado o inferido** | Lo dice la documentación del proyecto o se deduce, pero no se volvió a comprobar | Línea de puntos o punta hueca, con la palabra *inferred* o *documented* |
| **Pendiente** | Existe localmente pero no está publicado (commit sin push, cambio sin desplegar, PR sin fusionar) | Color de aviso y línea discontinua; nunca dentro de la zona de producción como si estuviera activo |

Reglas que evitan los errores más comunes:
- **No dibujes como desplegado lo que solo está en local.** Si el código actual tiene un cambio que no se ha desplegado, márcalo como pendiente junto al componente afectado.
- **No conviertas un comentario en garantía.** Si el código depende de algo que el proveedor no garantiza (consistencia inmediata, operaciones atómicas, entrega asegurada), la etiqueta lo dice («best-effort», «not atomic»).
- **Nombra bien los mecanismos de seguridad.** Una firma HMAC da autenticidad e integridad, no confidencialidad; un hash no es cifrado; HTTPS protege el transporte, no el almacenamiento.
- **Precisa qué verifica cada fuente.** El flujo de publicación (push, PR, merge, despliegue) no se verifica en el código, sino en Git y en la plataforma. Dilo así en la leyenda.
- Si no puedes confirmar algo, añádelo a un recuadro «Not verified / inferred» en el propio diagrama.

## 5. Diseñar el diagrama

**Idioma:** el que pida el usuario. Si no dice nada, usa el de la conversación.

**Estructura recomendada:**
- **Límites de confianza explícitos.** Cada zona es un límite de confianza y se rotula como tal («trust boundary · …») con un subtítulo que diga quién la controla y cuánto se confía en ella: dispositivo del visitante (no confiable), plataforma desplegada (donde viven los secretos), servicios externos (terceros), hosting de código y laptop local. La leyenda incluye el símbolo de «trust boundary». Adapta las zonas al proyecto real; no fuerces zonas vacías.
- **Título neutro.** No pongas en el título nombres de personas, direcciones web que identifiquen al cliente, nombres de empresa ni otros datos del cliente salvo que el usuario lo autorice. Usa un título descriptivo («Portfolio architecture», «Web app architecture») y, si hace falta identificar el proyecto, pregunta antes.
- **Colores funcionales**, uno por entorno (local, desplegado, externo) más un color de aviso para lo pendiente y otro para las credenciales. Que se entiendan también en blanco y negro gracias a la forma de las líneas.
- **Flechas numeradas por familia:** por ejemplo R1… para peticiones en ejecución, P1… para la publicación y D1… para lo documentado o inferido. La punta indica la **dirección de la solicitud**. Las respuestas se explican una vez («responses return along the same path») en lugar de duplicar flechas.
- **Leyenda** con colores, tipos de línea, símbolos y qué significa «verificado en el código» frente a «confirmado en producción».
- **Pie** con las fuentes (archivos y commit) y la fecha.

**Legibilidad antes que cantidad:**
- Texto mínimo de 12 px en el lienzo; títulos de 15 a 18 px. Si algo no cabe, quita detalle antes que reducir la letra.
- Evita los cruces de flechas: ordena las zonas siguiendo el flujo y usa recorridos en L por los espacios libres.
- Las etiquetas de las flechas van en los huecos entre zonas, sin tocar bordes ni otras líneas. Si el hueco es estrecho, usa una etiqueta corta y pon el detalle dentro de la caja de destino.
- Ninguna flecha debe atravesar un título o un texto.

## 6. Herramientas: primero lo que ya está instalado

Antes de elegir, comprueba qué hay disponible (`command -v`, rutas habituales de los navegadores, módulos de Python o de Node ya instalados). Orden de preferencia:

1. **SVG escrito a mano + un navegador basado en Chromium sin ventana** (Chrome o Edge) para convertirlo a PNG. Casi siempre está disponible, no requiere instalar nada y el SVG queda editable en cualquier editor o en draw.io.
2. Graphviz, Mermaid CLI, D2 o PlantUML, **solo si ya están instalados**, conservando el archivo fuente correspondiente además del SVG y el PNG.
3. Si no hay ningún conversor a PNG, entrega el SVG y explica qué haría falta. No instales paquetes, no uses servicios en línea que reciban el diagrama y no generes costos sin autorización expresa.

Conversión con Chromium sin ventana: usa un perfil temporal fuera del proyecto, un factor de escala de 2 para que el PNG sea nítido y una ventana del mismo tamaño que el `viewBox` del SVG (flags `--headless=new`, `--hide-scrollbars`, `--force-device-scale-factor=2`, `--window-size=<ancho>,<alto>`, `--screenshot=<png>` y la URL `file:///` del SVG).

## 7. Detalles técnicos del SVG que suelen fallar

- **Comentarios XML:** no pueden contener dos guiones seguidos. Si documentas los flags del comando dentro del SVG, escríbelos sin los guiones; si no, el navegador muestra un error en lugar del diagrama.
- **Orden de dibujo:** lo que se dibuja después tapa a lo anterior. Una flecha que cruza una zona con relleno debe ir **después** de esa zona en el archivo, o su línea y su punta quedarán ocultas.
- **Caracteres especiales:** escapa `&` como `&amp;` y `<` como `&lt;` dentro del texto.
- **Fuentes:** usa una pila de fuentes del sistema (por ejemplo `Segoe UI, Arial, Helvetica, sans-serif`) para no depender de internet al convertir.
- **Fondo:** un rectángulo blanco de lienzo completo, para que el PNG no salga transparente.
- **Marcadores de flecha:** define uno por estilo de línea para que el color de la punta coincida con el de la línea.

## 8. Validar antes de entregar

1. **Sintaxis:** analiza el SVG con un parser XML (por ejemplo `xml.dom.minidom` de Python o el del navegador) y confirma que no hay errores.
2. **Dimensiones:** lee el tamaño real del PNG (la cabecera del archivo) y comprueba que coincide con el `viewBox` multiplicado por la escala.
3. **Revisión visual:** abre el PNG completo y busca texto recortado, superpuesto o cortado por bordes, flechas que crucen títulos, puntas ocultas y etiquetas lejos de su flecha. Para las zonas densas, como la leyenda, recorta la imagen y revísala ampliada. Corrige y vuelve a generar hasta que no quede ningún problema.
4. **Correspondencia con el código:** para cada caja y flecha, vuelve a buscar en los archivos la evidencia que la respalda (`grep` del endpoint, del binding, del modelo, de la cabecera). Si algo no aparece, cámbialo a inferido o quítalo.
5. **Niveles de evidencia:** confirma que nada configurado se presenta como desplegado, que nada sostenido solo por comentarios se presenta como hecho, que no se atribuyen a servicios externos funciones no verificadas, que todas las zonas llevan su rótulo de límite de confianza y que el título no contiene datos del cliente sin autorización.
6. **Afirmaciones de la leyenda:** comprueba que cada afirmación del tipo «verificado» o «confirmado» sea literalmente cierta para todos los elementos a los que se refiere.
7. **Secretos:** busca en el SVG patrones de claves o tokens y confirma que solo aparecen nombres.
8. **Git y publicación:** confirma con `git check-ignore` y `git status` si los archivos pueden versionarse, y con el script de build o la lista de archivos publicados que **no** se publicarán como parte del sitio.
9. **Vista previa:** si muestras el SVG en un panel del navegador y luego lo regeneras, recarga la vista. Una pestaña abierta puede seguir mostrando la versión anterior.

## 9. Formato de la respuesta

Escribe en el idioma del usuario, con palabras sencillas:

```markdown
Una o dos frases: qué se generó y dónde.

## Archivos
- <ruta>/<nombre>.svg — fuente editable
- <ruta>/<nombre>.png — <ancho>×<alto> px (escala)

## Qué muestra el diagrama
Tabla corta: zona o elemento → qué representa → evidencia (archivo:línea).

## Verificado, confirmado, inferido y pendiente
Qué elementos están en cada categoría.

## Validación
Sintaxis, dimensiones, revisión visual (y qué se corrigió), correspondencia con el código, ausencia de secretos.

## Git y publicación
Si se pueden versionar y por qué no se publicarán.

## No verificado
Lo que no se pudo comprobar y por qué.
```

Cierra confirmando que no se modificó el código del proyecto ni se hicieron commits, push o despliegues.

## 10. Al terminar

Abre el PNG para que el usuario lo revise y detente. Los cambios de diseño, el commit de los archivos y cualquier publicación son decisiones del usuario.
