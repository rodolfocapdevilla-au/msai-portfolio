---
name: verificar
description: Verifica la implementación de un proyecto autorizado contra la documentación oficial de sus proveedores y los estándares técnicos aplicables (RFC, W3C, WHATWG, OWASP…), partiendo del inventario que produce /inventario. Para cada servicio activo compara lo que hace el código, con archivo y línea, con lo que exige, recomienda o garantiza la fuente oficial, con URL exacta y sección, y reporta solo discrepancias verificables, clasificadas como error confirmado, riesgo, limitación técnica, recomendación opcional o documentación desactualizada, con impacto, probabilidad y prioridad. Úsala con /verificar o cuando el usuario pida contrastar su código con la documentación oficial, auditar si usa bien una API o servicio, revisar el cumplimiento de un estándar, o buscar discrepancias, riesgos o configuraciones incorrectas después de un inventario, aunque no diga «verificar».
argument-hint: "[carpeta del proyecto] [servicio o componente opcional]"
---

# Verificación contra documentación oficial

Esta skill toma el inventario de un proyecto (lo que produce `/inventario`) y comprueba, servicio por servicio, si la implementación real coincide con lo que dicen las fuentes oficiales. El resultado es una lista corta de **discrepancias que se pueden demostrar**, no una lista de sospechas.

Lo leerá alguien que va a decidir qué corregir, quizá sin conocimientos técnicos. Un falso positivo le hace perder tiempo y le resta confianza al informe; un requisito inventado puede llevarle a «corregir» algo que estaba bien. Por eso cada hallazgo necesita dos pruebas, una en el código y otra en la fuente, y un informe con pocos hallazgos o ninguno es un resultado válido.

## 1. Entrada: el inventario

- **Si en la conversación ya hay un resultado de `/inventario`** para la carpeta indicada, úsalo como punto de partida: la lista de servicios activos, sus archivos y sus líneas.
- **Si no lo hay**, dilo y ofrece ejecutar primero `/inventario` sobre esa carpeta. Si el usuario prefiere seguir sin él, haz un inventario mínimo de los servicios activos antes de verificar, siguiendo las mismas reglas de solo lectura.
- **Si el usuario nombra un servicio o componente**, verifica solo ese.
- **Vuelve a leer el código** de cada punto que vayas a reportar. El inventario orienta, pero las líneas pueden haber cambiado y la evidencia tiene que ser actual.
- Lo que el inventario marcó como enlace, referencia o herramienta de desarrollo normalmente no se verifica. La excepción es una herramienta de build o despliegue cuya configuración afecte a producción.

## 2. Límites de acceso, credenciales y pruebas

- **Solo lectura del proyecto.** No edites, crees ni borres archivos del proyecto auditado. No instales dependencias, no ejecutes builds, tests, servidores ni despliegues, y no hagas commits ni push. Las notas temporales van en un directorio temporal fuera del proyecto.
- **Lee solo dentro de la carpeta autorizada.** Lo que esté fuera se anota como «no verificado: fuera del alcance». Para abrirlo, pide permiso.
- **Credenciales.** Nombra las variables secretas (`*_API_KEY`, `*_TOKEN`) pero nunca muestres su valor, ni completo ni en parte. No abras `.env`, `.dev.vars`, llaves privadas ni archivos equivalentes. Si encuentras una credencial escrita en el código, repórtala como riesgo de seguridad con archivo y línea, sin reproducirla.
- **Sin pruebas con efectos.** No llames a las APIs del proyecto ni a las de sus proveedores, no envíes correos ni formularios, no consumas cuota, no generes costos y no cambies configuraciones, aunque tengas acceso. Si una prueba en vivo sería la única forma de confirmar algo, descríbela como «prueba sugerida» y deja que el usuario la autorice o la haga. Leer documentación pública en internet sí está permitido: es el núcleo de esta skill.
- **No envíes datos del proyecto** (código, nombres internos, URLs privadas) a servicios de terceros al buscar. Busca con términos genéricos del proveedor y de la función.

## 3. Fuentes: cuáles valen y cómo citarlas

**Orden de preferencia:**
1. **Documentación oficial del proveedor**: su dominio de documentación, la referencia de su API, sus páginas de límites y precios, su changelog.
2. **Estándares técnicos aplicables**: RFC del IETF (por ejemplo HTTP, cookies, JWT, HKDF), especificaciones de W3C y WHATWG (Fetch, HTML, Web Crypto), guías de OWASP para seguridad y documentación de los navegadores (MDN) como apoyo.
3. **Repositorios oficiales del proveedor**: SDK o ejemplos en su organización verificada. Solo como complemento, y aclarando que es código de ejemplo y no una especificación.

Blogs, foros, Stack Overflow o respuestas generadas por IA **no sirven como fuente de un hallazgo**. Como mucho, te dan pistas para encontrar la página oficial.

**Cómo citar:**
- Da la **URL exacta de la página que realmente leíste**. Si hubo una redirección, da la URL final e indica de dónde venía.
- Indica la **sección**: el título del apartado, el ancla (`#...`) o el número de sección del estándar. Si la página muestra la fecha de actualización o la versión de la API, anótala.
- Parafrasea lo que dice la fuente. Si citas literalmente, que sea una frase corta y sin copiar bloques largos.
- **No inventes URLs ni secciones.** Si no pudiste abrir una página (error, acceso restringido, contenido truncado), ese punto queda «no verificado». Una URL que «debería existir» no es una fuente.

**Cómo investigar:** usa las herramientas de búsqueda y lectura web disponibles. Si el entorno permite lanzar subagentes de lectura web, puedes repartir los proveedores entre varios en paralelo. Pídeles las URLs exactas que leyeron, frases cortas de respaldo y que informen qué páginas fallaron, y no des por buena ninguna afirmación suya sin URL. Lo que cuente como fuente debe venir de una página leída en esta sesión, no de tu memoria: las APIs cambian y tu conocimiento puede estar desactualizado.

## 4. Nivel de exigencia de la fuente

Antes de llamar error a algo, determina qué tan obligatoria es la regla:

| Nivel | Cómo reconocerlo | Si el código no lo cumple |
|---|---|---|
| **Requisito obligatorio** | MUST, MUST NOT, REQUIRED o SHALL (RFC 2119/8174); «obligatorio», «debe», «se rechazará», un campo marcado como *required*; un límite que el servicio impone (cuota, tamaño máximo) | Puede ser **error confirmado** si además el código lo incumple de forma demostrable |
| **Recomendación** | SHOULD, RECOMMENDED, «recomendamos», «buena práctica», «considere» | **Recomendación opcional** o, como mucho, **riesgo** si incumplirla tiene una consecuencia concreta. Nunca error |
| **Opción permitida** | MAY, OPTIONAL, «puede», «opcionalmente» | No es un hallazgo. Si el código elige otra opción permitida, está bien |
| **Ejemplo o tutorial** | Código de muestra o fragmentos de guía sin lenguaje normativo | No crea obligaciones. Que el código difiera de un ejemplo no es un hallazgo |
| **Limitación o garantía del proveedor** | «no garantiza», «eventualmente consistente», «puede tardar», límites de uso | Base para una **limitación técnica** o un **riesgo**, según cómo dependa de ello el código |

Cuando la fuente sea ambigua, dilo y elige la lectura menos severa.

## 5. Qué comparar en cada servicio activo

Para cada servicio, contrasta la implementación con la fuente en los puntos que apliquen:

- **Contrato de la API:** endpoint, método, versión, autenticación, cabeceras obligatorias, nombres y formato de los campos, forma de la respuesta y códigos de error.
- **Configuración:** sintaxis y semántica de los archivos de configuración, valores mínimos y máximos, opciones obsoletas.
- **Límites y cuotas:** tamaños, peticiones por segundo o por día, memoria, tiempo de CPU, y qué pasa al superarlos.
- **Garantías:** **no asumas que una configuración garantiza un comportamiento que el proveedor no garantiza.** Si el código o sus comentarios dan por hecho consistencia inmediata, atomicidad, entrega exactamente una vez, orden, privacidad o disponibilidad, comprueba que la fuente lo prometa. Si solo dice que «suele» pasar, el código depende de algo no garantizado.
- **Concurrencia**, cuando aplique: contadores o límites implementados con leer y luego escribir, condiciones de carrera, escrituras a la misma clave, reintentos que duplican efectos (y si el proveedor ofrece claves de idempotencia), caches con datos viejos.
- **Privacidad**, cuando aplique: qué datos personales viajan a terceros, si se registran en logs, qué retención declara el proveedor, si la opción de «no guardar» hace lo que el código cree.
- **Seguridad**, cuando aplique: dónde viven los secretos, permisos mínimos de las claves, validación del origen, firmas y comparación de firmas, cabeceras de seguridad, manejo de entradas no confiables, exposición de archivos que no deberían publicarse.
- **Estándares de protocolo:** si el código implementa una parte de un protocolo (HTTP Range, CORS, cookies, caché, tokens), compáralo con la sección exacta del estándar.
- **Comentarios y documentación del proyecto:** si afirman algo sobre el proveedor que la fuente contradice o ya no dice, es **documentación desactualizada**, aunque el código funcione.

Si un punto coincide con la fuente, no lo conviertas en hallazgo. Anótalo en la lista de lo que coincide con la documentación.

## 6. Contradicciones entre fuentes oficiales

A veces dos páginas oficiales del mismo proveedor, o el proveedor y un estándar, dicen cosas distintas (una versión marcada como beta en una página y como estable en otra, o un límite con dos valores).

- No elijas en silencio la que conviene. Repórtalo como **contradicción entre fuentes**, con las dos URLs.
- Si el código sigue cualquiera de las dos lecturas, no es un error confirmado. Como mucho es un riesgo de prioridad baja, hasta que el proveedor aclare.
- Si hay fechas, indica cuál es más reciente, sin dar por hecho que la más reciente es la correcta.

## 7. Clasificación de cada hallazgo

**Naturaleza** (una sola):
- **Error confirmado:** el código incumple un requisito obligatorio, y tanto el incumplimiento como el requisito están demostrados con evidencia.
- **Riesgo:** algo que puede fallar o causar daño bajo ciertas condiciones, o un requisito obligatorio que no se cumple de forma explícita pero cuyo efecto real no se puede confirmar desde el código (por ejemplo, porque la plataforma podría suplirlo, o porque una prueba documentada salió bien).
- **Limitación técnica:** una restricción conocida y documentada del proveedor que afecta al proyecto. Puede estar bien gestionada; se reporta para que se conozca.
- **Recomendación opcional:** una buena práctica que la fuente sugiere y el código no sigue.
- **Documentación desactualizada:** comentarios, README o notas del proyecto que no coinciden con la fuente actual.

**Impacto** (qué pasa si ocurre):
- **Alto:** la función deja de servir, hay pérdida o exposición de datos, una brecha de seguridad o costos inesperados.
- **Medio:** una función se degrada, hay errores visibles para algunos usuarios o hace falta intervenir a mano.
- **Bajo:** es cosmético, afecta solo a casos raros o a quien lee el código.

**Probabilidad** (qué tan fácil es que ocurra):
- **Alta:** ocurre en el uso normal o ya está ocurriendo.
- **Media:** requiere condiciones plausibles (picos de tráfico, un cambio del proveedor ya anunciado, varias peticiones simultáneas).
- **Baja:** requiere condiciones raras o clientes poco comunes.

**Prioridad:** combina las dos con esta guía y ajústala explicando por qué si el caso lo pide:

| Impacto \ Probabilidad | Alta | Media | Baja |
|---|---|---|---|
| **Alto** | Alta | Alta | Media |
| **Medio** | Alta | Media | Baja |
| **Bajo** | Media | Baja | Baja |

## 8. Qué se excluye

- Lo que no tenga evidencia en el código **y** en una fuente oficial leída va a «No verificado», no a los hallazgos.
- No rellenes el informe: si un servicio está bien implementado, dilo. Si no hay hallazgos, el informe dice «no se encontraron discrepancias verificables» y enumera lo comprobado.
- Las preferencias de estilo, las mejoras de rendimiento sin base en la fuente y las opiniones de diseño no son hallazgos.
- Una hipótesis («quizá la plataforma añade esta cabecera») puede mencionarse, siempre marcada como hipótesis y nunca como base de un error confirmado.

## 9. Formato del informe

Escribe en el idioma del usuario (por defecto, español), con palabras sencillas y explicando cualquier término técnico la primera vez.

```markdown
Resumen en 2-3 líneas: cuántos hallazgos, de qué tipo, y si hay algo urgente.

## Hallazgos
### N. <Servicio>: <título corto del problema>
| Campo | Detalle |
|---|---|
| Qué hace el código | descripción + [archivo:línea](archivo:línea) |
| Qué dice la fuente | paráfrasis + nivel (requisito obligatorio / recomendación / limitación / garantía) |
| Fuente | URL exacta + sección (+ fecha o versión si la hay) |
| Naturaleza | error confirmado / riesgo / limitación técnica / recomendación opcional / documentación desactualizada |
| Impacto · Probabilidad | alto/medio/bajo · alta/media/baja |
| Posible consecuencia | qué le pasaría al usuario o al negocio |
| Prioridad | alta / media / baja (con el porqué si se aparta de la tabla) |

(Ordena los hallazgos de mayor a menor prioridad.)

## Recomendaciones opcionales
Lista breve, cada una con su fuente. No son errores.

## Contradicciones entre fuentes (si las hay)

## Lo que coincide con la documentación
Tabla corta: componente → qué se comprobó → fuente.

## No verificado
Qué no se pudo comprobar y por qué (fuente inaccesible, fuera del alcance, requiere una prueba en vivo no autorizada). Incluye las pruebas sugeridas.
```

Cierra con una línea que confirme que no se modificó ningún archivo ni se hicieron pruebas con efectos.

## 10. Al terminar

Presenta el informe y detente. No corrijas el código ni propongas parches salvo que el usuario lo pida después. La decisión sobre qué arreglar y cuándo es suya.
