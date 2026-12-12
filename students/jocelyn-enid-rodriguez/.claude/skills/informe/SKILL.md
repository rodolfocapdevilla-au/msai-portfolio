---
name: informe
description: Consolida los resultados de una o varias auditorías (inventario de servicios, verificación contra documentación oficial, revisión de contenido u otras) en un informe ejecutivo legible de una página, con prioridades, consecuencias, referencias verificables con URLs completas y limitaciones; lo guarda como documento de Google en una carpeta privada de Google Drive llamada «Revisiones», verifica sus permisos, confirma por exportación a PDF que ocupa una sola página y prepara un borrador de Gmail con el enlace, sin enviarlo. Úsala con /informe o cuando el usuario pida resumir, consolidar o presentar hallazgos de auditoría de un portafolio, sitio web, proyecto tecnológico u otro proyecto profesional en un informe ejecutivo, guardarlo en Drive o preparar un correo con el informe, aunque no diga «informe».
argument-hint: "[carpeta o proyecto auditado] [idioma del informe]"
---

# Informe ejecutivo de auditoría

Esta skill convierte los resultados de auditorías ya hechas en un informe ejecutivo de una página, lo guarda en un lugar privado y deja preparado un correo para que el usuario decida si lo comparte. No audita de nuevo ni corrige el proyecto: ordena, depura y comunica lo que ya se encontró.

Lo leerá alguien que decide qué hacer y quizá tiene poco tiempo: un responsable, un profesor, un cliente. Le sirve si el informe es exacto, cabe en una página y cada afirmación se puede comprobar. Un recuento que no cuadra, un enlace acortado o una página de más le restan confianza a todo el documento.

## 1. Entradas y evidencia

1. **Identifica los resultados disponibles.** Busca en la conversación los informes previos (por ejemplo, de `/inventario`, `/verificar`, `/revisar-pagina` u otras auditorías) y los documentos que el usuario indique. Anota qué auditorías hay, de qué fecha y sobre qué carpeta, sitio o versión.
2. **Comprueba que la evidencia basta.** Cada hallazgo necesita una prueba que se pueda abrir: archivo y línea, URL de una fuente oficial, página de un documento o respuesta observada de un sitio. Si un hallazgo no tiene evidencia, no entra como confirmado: va como riesgo no confirmado, como no verificable o a las limitaciones.
3. **Si falta una auditoría importante**, dilo y ofrece ejecutarla antes. No completes huecos con suposiciones ni inventes fuentes.
4. **Respeta el alcance autorizado.** Lee solo la carpeta y los documentos permitidos. No abras archivos privados ni credenciales, y no muestres valores de claves, tokens o contraseñas.
5. **Pregunta el idioma** si no está claro. El informe puede ir en un idioma distinto al de la conversación.

## 2. Consolidar

- **Elimina duplicados.** Un mismo problema detectado por dos auditorías es un solo hallazgo, con la evidencia de ambas.
- **Agrupa lo relacionado** cuando comparte causa o acción (por ejemplo, dos limitaciones del mismo proveedor). Indica cuántos elementos tiene cada grupo, como «Limitaciones técnicas (2)».
- **Conserva lo que está bien** en una frase del resumen: muestra que la auditoría fue equilibrada.
- **Vuelve a comprobar los puntos clave** si las auditorías son antiguas o el proyecto cambió desde entonces. Una línea de código o una página puede haber cambiado.

## 3. Clasificar

Cada hallazgo lleva **un** tipo:

| Tipo | Criterio |
|---|---|
| **Discrepancia confirmada** (error confirmado) | Hay evidencia directa de que algo incumple un requisito, contradice una fuente fiable o no funciona |
| **Riesgo no confirmado** | Puede fallar o causar daño, pero el efecto real no está demostrado (no se probó en vivo, la plataforma podría suplirlo o una prueba salió bien) |
| **Ambigüedad** | El texto o la configuración admite una lectura engañosa sin ser falso |
| **Limitación técnica** | Restricción documentada del proveedor o del diseño, conocida y quizá aceptable |
| **Mejora opcional** | Buena práctica o contenido que sumaría, sin ser un error |
| **No verificable** | No hay evidencia a favor ni en contra. No significa que sea falso |

No conviertas recomendaciones en errores ni fuerces discrepancias. Si una cifra o un límite no está respaldado por la fuente, no lo afirmes: di que la fuente no lo acota.

## 4. Prioridad, consecuencias y foco

- **Prioridad Alta, Media o Baja** en una columna propia. Alta: afecta a muchos lectores o usuarios, a una función principal, a la seguridad o a datos personales. Media: degrada una función o puede inducir a error. Baja: casos raros, detalles menores o mejoras.
- **Consecuencia de no atenderlo**, en una frase concreta para el lector real.
- **Acción recomendada**, breve. No se aplica: es una propuesta.
- **Separa dos ideas distintas:**
  - **El hallazgo más importante:** el de mayor impacto, aunque su solución dependa de otra persona. Si depende de un tercero (el dueño de un repositorio, un profesor, un proveedor), dilo y no des por hecha la causa.
  - **La corrección prioritaria dentro del control del usuario:** la acción más valiosa que el usuario puede hacer con su propio acceso. Explica por qué queda por debajo del hallazgo principal, si es el caso.

## 5. Redactar el informe de una página

**Estructura:**

1. **Título, fecha, proyecto y método** en dos o tres líneas, más el enlace base del código si existe (un permalink a un commit concreto es mejor que una rama, porque no cambia).
2. **Resumen ejecutivo** de tres o cuatro frases: el hallazgo principal, lo que está bien y el recuento exacto por tipo.
3. **Tabla consolidada**, ordenada por prioridad, con columnas: #, Prioridad, Tipo, Hallazgo, Evidencia, Consecuencia, Acción recomendada.
4. **Prioridades:** hallazgo más importante y corrección prioritaria dentro del control del usuario.
5. **Limitaciones:** qué no se probó, qué no se sabe, qué quedó fuera del alcance y la fecha de consulta de las fuentes.
6. **Fuentes** numeradas ([S1], [S2]…) con **URLs completas y clicables**. No acortes URLs de forma que impidan comprobarlas.

**Legibilidad en una página:**

- **Diseña las columnas en proporción a su contenido.** Las columnas cortas (#, Prioridad, Tipo) deben ser estrechas y las de texto (Hallazgo, Evidencia, Consecuencia, Acción) más anchas. Si el formato no permite fijar anchos, una tabla con columnas iguales desperdicia espacio y suele ocupar dos páginas.
- **No dejes filas vacías** en la tabla: la primera fila debe ser la de encabezados.
- Frases cortas, letra pequeña pero legible (unos 8 pt para la tabla y 9–10 pt para el texto) y márgenes moderados. Reduce texto antes que legibilidad.
- Prepara el contenido como HTML o Markdown en una carpeta temporal fuera del proyecto, y muéstralo al usuario antes de guardarlo en Drive si el usuario quiere revisarlo.

## 6. Comprobar la coherencia antes de guardar

- **El resumen coincide con la tabla:** cuenta los hallazgos por tipo en la tabla y compara con lo que dice el resumen. Los grupos cuentan como un hallazgo con N elementos, y así debe decirlo el texto.
- Cada número de referencia ([S#], #N) existe y apunta a lo correcto.
- Los enlaces de código usan el mismo commit y las líneas citadas siguen diciendo lo que el informe afirma. Que un enlace responda HTTP 200 no basta: lee las líneas en ese commit (por ejemplo, con `git show <commit>:<ruta>`) y confirma también las ausencias que el informe afirma (una cabecera que falta, una sección que no existe) buscando en el archivo completo.
- Ningún hallazgo afirma más de lo que prueba su evidencia.

## 7. Verificar las herramientas antes de usarlas

Comprueba qué conectores y herramientas hay **de verdad** en la sesión antes de prometer un resultado:

- **Google Drive** suele poder crear archivos, convertir HTML en documento de Google, leerlos, exportarlos a PDF y consultar permisos. **No asumas que puede editar** un documento después de crearlo: normalmente no puede.
- **Google Docs** (conector de edición) permite ajustar el mismo documento sin cambiar su enlace. Puede no estar disponible.
- **Gmail** suele permitir crear borradores. No necesita ni debe usarse para enviar.
- **Navegador** (integrado o extensión): puede servir para editar un documento, pero requiere que el usuario haya iniciado sesión. Tú no escribes contraseñas.
- **Identifica la cuenta conectada.** La cuenta de Google de los conectores puede ser distinta del correo del usuario en la sesión. Dilo antes de usarla y confirma qué dirección está autorizada.

Si una herramienta falta, usa una alternativa autorizada o pide intervención humana (activar un conector, iniciar sesión, ajustar el formato a mano). No improvises un rodeo que cree archivos duplicados ni cambie lo que el usuario no pidió.

## 8. Guardar en Drive

1. **Busca la carpeta «Revisiones»** (en Drive se busca por `title`). Si existe y pertenece al usuario, reutilízala. Si no, créala en la raíz de Mi unidad, sin compartir.
2. **Evita duplicados:** antes de crear el documento, comprueba si ya existe uno con el mismo título en esa carpeta. Si existe, pregunta si se reemplaza, se edita o se crea otro. No borres ni envíes a la papelera nada sin permiso explícito.
3. **Crea el documento** subiendo el HTML convertido a documento de Google, con un título claro que incluya la fecha.
4. **Confirma que el contenido llegó:** léelo de nuevo y compara con lo que preparaste (resumen, número de filas, fuentes).

## 9. Verificar permisos

Consulta los permisos de **la carpeta y del documento**:

- Solo debe aparecer el propietario (la cuenta autorizada del usuario). Visibilidad privada.
- **Permisos heredados:** revisa de qué carpeta cuelga la carpeta «Revisiones». Si está en la raíz de Mi unidad, no hereda accesos de otros. Si está dentro de otra carpeta o en una unidad compartida, revisa los permisos de esa carpeta padre también.
- No concedas acceso a nadie. Si encuentras un acceso inesperado, no lo cambies sin permiso: repórtalo.

## 10. Confirmar que ocupa una página

Exporta el documento a PDF y cuenta las páginas. Debe ser **exactamente una**.

Si ocupa más:
- Con un conector o navegador que permita editar: ajusta el ancho de las columnas, quita filas vacías, y reduce letra o márgenes solo lo necesario. Mantén el mismo documento y el mismo enlace.
- Sin herramienta de edición: **detente y explica la limitación**. Ofrece opciones: activar el conector de edición, que el usuario ajuste el formato a mano, o crear una versión nueva (solo si el usuario lo elige, avisando de que habrá dos documentos).

Después de cualquier ajuste, vuelve a exportar a PDF y repite las comprobaciones de contenido, citas, enlace y permisos. Si el usuario hizo el ajuste a mano, verifícalo igual: contenido intacto, mismas citas, mismo enlace, permisos privados y una página.

## 11. Borrador de Gmail

- **Destinatario:** solo la dirección que el usuario haya autorizado expresamente. Si hay más de una posible (por ejemplo, la cuenta conectada y el correo de la sesión), pregunta cuál.
- **Contenido:** asunto con el nombre del informe y la fecha; un mensaje breve y profesional en el idioma del informe con el enlace completo, una frase con el número de hallazgos y el principal, y una nota de que el documento es privado.
- **Evita duplicados:** si ya creaste un borrador para este informe, no crees otro; ofrece actualizarlo.
- **Nunca lo envíes.** Crea solo el borrador.
- **Comprueba el enlace guardado.** Después de crear el borrador, léelo de nuevo (mejor en formato RAW) y compara el enlace con el que escribiste. Gmail o el conector pueden reescribirlo como una redirección de Google (`https://www.google.com/url?q=<enlace>&...`).
- **Redirecciones legítimas.** Una redirección así no es un error si se cumplen las tres condiciones: el dominio es el de Google (`www.google.com/url`), el parámetro `q` contiene exactamente el enlace del documento (mismo identificador) y, al consultarla con una petición de solo lectura, la respuesta lleva a ese documento (una redirección directa o una página de «aviso de redireccionamiento» con ese único enlace). En ese caso, clasifícala como **PASS con observación** e indica que el lector puede ver un aviso intermedio antes de abrir el documento. Si el destino es otro, el identificador no coincide o no puedes consultarla, es **FAIL** o **NOT VERIFIED**, respectivamente. No modifiques el borrador para «limpiar» el enlace sin autorización.
- Que el documento final responda 401 o pida iniciar sesión es lo esperado en un documento privado: no indica un enlace roto.

## 12. Reglas que no cambian

- No envíes correos, no compartas documentos con terceros y no modifiques el proyecto auditado sin autorización explícita del usuario para esa acción concreta.
- No hagas commits, push ni despliegues.
- No afirmes que una acción se completó sin haberla verificado: un documento creado se lee de nuevo, un permiso se consulta, una página se cuenta en el PDF y un borrador se confirma con su identificador. Si una verificación no fue posible, dilo como limitación en lugar de dar el paso por hecho.

## 13. Volver a ejecutar sobre recursos existentes

Si el informe y el borrador ya existen (por ejemplo, en una prueba de idempotencia), no crees nada nuevo. Búscalos siguiendo todas las páginas de resultados, verifícalos con las mismas comprobaciones (contenido, recuentos, referencias, una página, permisos, borrador y enlace) y presenta una tabla de pruebas con **PASS**, **PASS con observación**, **FAIL** o **NOT VERIFIED**, cada una con su evidencia. Distingue lo que se probó en esa ejecución de lo que no se ejecutó.

## 14. Respuesta final al usuario

Escribe en el idioma de la conversación y en palabras sencillas:

- **Documento:** título como enlace y carpeta.
- **Verificaciones:** tabla con una página (sí/no y cómo se comprobó), contenido, citas, enlace, permisos de documento y carpeta, permisos heredados.
- **Borrador:** estado (creado, sin enviar), destinatario, asunto y enlace al borrador.
- **Lo que no se hizo** y por qué, si algo falló.

Luego detente y espera la autorización del usuario para cualquier paso siguiente.
