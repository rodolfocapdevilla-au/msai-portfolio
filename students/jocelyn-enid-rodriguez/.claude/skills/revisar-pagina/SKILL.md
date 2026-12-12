---
name: revisar-pagina
description: Auditoría de contenido, de solo lectura, de un sitio web (portafolio profesional, página de empresa, sitio institucional u otro) frente a documentos de referencia autorizados, como currículum, declaración de visión, folletos, informes o fichas de producto. Compara afirmaciones, credenciales, fechas, cargos, proyectos y declaraciones; revisa la coherencia entre páginas y documentos; comprueba enlaces internos y externos sin modificar nada; separa errores objetivos, contradicciones, ambigüedades, omisiones, información no verificable y preferencias de estilo, con evidencia y prioridad. Úsala con /revisar-pagina o cuando el usuario pida revisar, auditar o comparar el contenido de su página con su CV u otros documentos, buscar datos desactualizados o enlaces rotos, o comprobar que la web dice lo mismo que sus documentos, aunque no diga «auditoría».
argument-hint: "[carpeta o URL del sitio] [documentos de referencia]"
---

# Revisión de contenido de una página frente a sus documentos de referencia

Esta skill comprueba si lo que dice un sitio web coincide con lo que respaldan los documentos que su dueño considera fuente de verdad, y si sus enlaces funcionan. El resultado es un informe que ayuda a decidir qué corregir. No lo corrige.

Lo leerá la persona o la organización dueña del sitio. Le sirve si cada hallazgo es justo: un error real debe señalarse con claridad, pero acusar de falsedad algo que solo falta en un documento daña la confianza y puede llevar a borrar información legítima. Por eso la skill separa con cuidado lo que **contradice** la evidencia de lo que simplemente **no está respaldado** por ella.

## 1. Alcance y entradas

1. **Identifica la página o páginas.** Puede ser una carpeta local con HTML u otra fuente (Markdown, plantillas, CMS exportado), una URL publicada, o ambas. Si hay una carpeta, lista los archivos de contenido que se publican y no solo el principal: subpáginas, textos alternativos de imágenes, metadatos (`<title>`, `meta description`, datos estructurados JSON-LD), pies de página, subtítulos o transcripciones de video.
2. **Identifica los documentos de referencia** que el usuario autoriza: currículum, declaración de visión o misión, folletos, informes anuales, fichas técnicas, comunicados. Si no los nombra, busca candidatos dentro de la carpeta autorizada y **confirma con el usuario** cuáles cuentan como referencia antes de usarlos.
3. **Anota fecha y versión.** Indica la fecha de la revisión y, si se ve, la fecha de cada documento. La palabra «actual» depende del día en que se revisa: una fecha que hace meses era futura puede haber pasado ya.
4. **Límites de acceso.** Lee solo dentro de la carpeta autorizada y los documentos indicados. Lo que esté fuera (recursos compartidos, carpetas privadas) se anota como «fuera del alcance». No abras archivos privados (finanzas, notas personales, `.env`, credenciales) aunque estén cerca.

## 2. Reglas de seguridad y privacidad

- **No modifiques nada:** ni el sitio, ni sus archivos, ni los documentos de referencia. No hagas builds, despliegues, commits ni push. Las notas temporales van fuera del proyecto.
- **Solo procedimientos de lectura** para comprobar enlaces (ver sección 6). No envíes formularios, no inicies sesión, no aceptes cookies en nombre del usuario y no repitas peticiones de forma masiva.
- **Protege la información privada.** El informe puede citar lo que ya es público en la página. Del currículum u otros documentos, cita solo lo necesario para la evidencia. No reproduzcas datos de contacto, direcciones, números de identificación, salarios ni datos de terceros. No envíes contenido de los documentos a servicios externos.
- **No inventes trayectoria.** Si falta un dato, el informe dice que falta; no lo completa con suposiciones.

## 3. Extraer las afirmaciones comparables

Recorre la página y anota cada afirmación verificable, con su archivo y línea (o URL y sección si solo hay versión publicada):

- **Identidad y titulares:** nombre, cargo o eslogan, ubicación.
- **Credenciales académicas:** institución, nombre exacto del título, especialidad y fecha.
- **Licencias, certificaciones y formación:** emisor, nombre, vigencia.
- **Experiencia:** cargo, organización, lugar, fechas de inicio y fin, alcance (personas, presupuestos, cifras).
- **Proyectos, productos o servicios:** qué son, qué papel tuvo la persona u organización, en qué estado están y qué resultados declaran.
- **Declaraciones de propósito o valores**, para compararlas con la visión o misión.
- **Cifras y logros:** años de experiencia, clientes, premios.
- **Metadatos y material multimedia:** títulos de pestaña, descripciones, datos estructurados, textos alternativos, subtítulos. A menudo repiten afirmaciones con otras palabras y ahí aparecen las contradicciones.

## 4. Distinguir tipos de credencial

No es lo mismo un título obtenido que uno en curso. Comprueba que la página respete la distinción que hacen los documentos:

| Tipo | Señales | Errores típicos |
|---|---|---|
| **Título obtenido** | Fecha de grado pasada; «graduated», «earned» | Nombre del título inexacto respecto al oficial; fecha distinta |
| **Estudios en curso** | «Expected», «candidate», «in progress», fecha futura | Presentarlo como obtenido (por ejemplo, poner el título junto al nombre sin aclarar que está en curso) |
| **Licencia profesional** | La emite un organismo regulador y tiene vigencia | Licencia vencida mostrada como vigente; estado o ámbito distinto |
| **Certificación** | La emite una organización, a veces con vencimiento | Confundirla con un título; omitir el emisor |
| **Formación complementaria** | Cursos, talleres, academias | Presentarla como certificación o título |

Si una fecha de grado ya pasó pero el documento no confirma que el título se otorgó, es **no verificable**, no un error. Para comprobar el **nombre oficial** de un programa, puedes leer la página pública de la institución; cita su URL.

## 5. Comparar y clasificar

Coteja cada afirmación con los documentos y clasifica el resultado en **una** categoría:

| Categoría | Criterio |
|---|---|
| **Error objetivo** | Un hecho comprobable está mal: un dato contradice una fuente fiable (el documento de referencia o una fuente oficial pública), un enlace no lleva a donde promete o hay un dato técnico incorrecto |
| **Contradicción** | Dos fuentes autorizadas (dos páginas del sitio, o la página y un documento) dicen cosas incompatibles, y no se sabe cuál es la correcta |
| **Ambigüedad** | El texto admite una lectura engañosa aunque no sea falso (por ejemplo, un título en curso que parece obtenido) |
| **Omisión** | Algo importante de los documentos de referencia no aparece en la página |
| **Información no verificable** | La afirmación no aparece en los documentos y nada la contradice. **No es falsa por eso**: solo falta respaldo |
| **Preferencia de estilo** | Redacción, orden o nivel de detalle. Sin consecuencias sobre la exactitud |

Ten en cuenta que los documentos de referencia también pueden estar desactualizados o equivocados. Si la página es más precisa que el documento (por ejemplo, usa el nombre oficial de un título), dilo y no lo marques como error de la página.

**Coherencia con la visión o misión.** Comprueba que los mensajes centrales de la página reflejen los valores declarados y que no los contradigan. Las coincidencias también se reportan, en breve, para que el informe muestre lo que está bien.

## 6. Comprobar enlaces (solo lectura)

**Internos:** comprueba que los archivos y anclas (`#id`) existan en la carpeta y que las rutas relativas resuelvan bien. Hazlo tanto en la estructura local como, si existe, en la publicada: una ruta como `../../` puede llevar a sitios distintos según dónde esté desplegado el sitio.

**Externos:** usa peticiones de solo lectura (`HEAD` o `GET` con un tiempo límite, siguiendo redirecciones), una por enlace y sin reintentos agresivos. No incluyas datos personales en las peticiones. Clasifica cada resultado:

| Resultado | Cómo reconocerlo | Cómo reportarlo |
|---|---|---|
| **Funciona** | 2xx y el destino coincide con lo que promete el texto | Correcto |
| **Redirección correcta** | 3xx hacia el mismo recurso (http→https, barra final, nueva URL del mismo perfil) | Correcto; anota el destino final si cambia mucho |
| **Redirección incorrecta** | Responde 200 pero lleva a otra cosa: la página de inicio, a sí misma, una página de error «suave» o un sitio distinto | Error objetivo |
| **Roto** | 404 o 410, dominio que no existe, error de certificado | Error objetivo |
| **Requiere autenticación** | 401 o 403 con pantalla de acceso, o redirección a un login | No verificable; el enlace puede estar bien |
| **Bloquea automatizaciones** | 999 (LinkedIn), 403 o 429 con desafíos anti-bot, CAPTCHA | No verificable; **no es un enlace roto**. Sugiere revisarlo a mano |
| **No se pudo verificar** | Tiempo agotado, error de red, fuera del alcance | Indica el motivo |

Comprueba también que el **texto del enlace** corresponda al destino real: un enlace que dice «perfil» pero lleva a otra persona u otra organización es un error, aunque responda 200.

## 7. Local frente a publicado

El código local y lo que ven los visitantes pueden diferir: cambios sin desplegar, pasos de build que añaden o quitan contenido, varias versiones publicadas (de prueba y de producción).

- Si hay versión publicada, compara los elementos clave: que los documentos descargables (CV, folletos) sean idénticos, por ejemplo con un hash del archivo, y que los textos principales coincidan.
- Si el proyecto tiene un paso de build que transforma las páginas (elimina secciones, cambia enlaces), tenlo en cuenta al decidir qué ve el visitante.
- Si no puedes acceder a la versión publicada, dilo en las limitaciones.

## 8. Prioridad y consecuencias

Para cada hallazgo, explica en una frase la **posible consecuencia** para un lector real (un reclutador, un cliente, un socio) y asigna la prioridad:

- **Alta:** puede tomarse como información falsa sobre credenciales, licencias o datos legales; un enlace principal (contacto, CV, compra) no funciona; o hay un riesgo de privacidad.
- **Media:** una ambigüedad que puede inducir a error, una omisión importante (una credencial vigente que no se muestra), un enlace secundario que lleva a un sitio equivocado o una contradicción entre páginas.
- **Baja:** detalles menores de nombre o fecha, información no verificable sin riesgo aparente, o una omisión menor.

Las preferencias de estilo no llevan prioridad: van en su propia lista.

## 9. Formato del informe

Escribe en el idioma del usuario (por defecto, español) y con palabras sencillas.

```markdown
Resumen en 2-3 líneas: qué se revisó, cuántos hallazgos de cada tipo, si hay algo urgente.

## A. Errores objetivos
## B. Contradicciones y ambigüedades
## C. Omisiones
## D. Información no verificable (no significa que sea falsa)

### N. <título corto>
| Campo | Detalle |
|---|---|
| Texto actual | cita breve de la página |
| Archivo y línea | [archivo:línea](archivo:línea) o URL y sección |
| Evidencia | documento + página o sección, o URL de una fuente pública |
| Discrepancia | qué no coincide y por qué entra en esta categoría |
| Posible consecuencia | efecto en el lector |
| Prioridad | alta / media / baja |
| Recomendación | qué podría cambiarse. No se aplica |

## Coherencia con la visión o misión
Breve: qué coincide y qué no.

## Enlaces
Tabla: enlace → resultado (según la sección 6) → nota.

## Local frente a publicado

## Preferencias de estilo (no son errores)

## Limitaciones de la revisión
Lo que no se pudo comprobar y por qué: documentos que faltan, enlaces bloqueados, contenido fuera del alcance, enlaces dentro de PDFs que no se pueden leer, fechas que dependen del día de la revisión.
```

Omite una sección vacía con una línea («No se encontraron errores objetivos»). Cierra confirmando que no se modificó ningún archivo.

## 10. Al terminar

Presenta el informe y detente. Las recomendaciones son propuestas: no edites la página ni los documentos, aunque el cambio parezca obvio. La decisión es del usuario.
