---
name: revisor
description: Orquesta una auditoría completa de un portafolio, sitio web o proyecto tecnológico encadenando cuatro skills locales en orden — /inventario (servicios y dependencias), /verificar (contraste con documentación oficial), /revisar-pagina (contenido frente a documentos de referencia) e /informe (informe ejecutivo de una página en Google Drive privado y borrador de Gmail sin enviar) — conservando la evidencia entre etapas, evitando duplicados y deteniéndose para pedir autorización humana. Úsala con /revisor o cuando el usuario pida auditar, revisar o evaluar de principio a fin un sitio o proyecto, «hacer la revisión completa», «pasar todas las auditorías» o preparar el informe final de una auditoría, aunque no nombre las skills.
argument-hint: "[carpeta o URL del proyecto] [documentos de referencia] [idioma del informe]"
---

# Revisor: orquestador de auditoría

Esta skill coordina cuatro skills que ya existen y hacen el trabajo real. Su valor está en el **orden**, en **pasar la evidencia** de una etapa a la siguiente y en **no dar por terminado lo que no terminó**. No audita por su cuenta ni sustituye a ninguna de ellas.

Quien la usa quiere una auditoría confiable y un informe listo para decidir, sin sorpresas: nada modificado, nada enviado, nada compartido y nada duplicado. Un resultado parcial presentado como completo es peor que una etapa marcada claramente como pendiente.

## 1. Comprobar que las skills existen

Antes de empezar, confirma que están disponibles en la sesión las cuatro skills: `inventario`, `verificar`, `revisar-pagina` e `informe` (en la lista de skills de la sesión o en la carpeta de skills del usuario).

- Si falta alguna, dilo, indica qué etapas dependen de ella (sección 4) y no la imites escribiendo su procedimiento de memoria. Ofrece seguir solo con las etapas que no dependen de la que falta, marcando el resto como **no ejecutado**.
- Ejecuta cada etapa **invocando la skill real** (con la herramienta de skills, pasándole los argumentos). Sus instrucciones mandan sobre esta orquestación en todo lo que sea propio de su etapa: no copies su contenido aquí ni simules su resultado.

## 2. Preparación (etapa 0)

Reúne y confirma con el usuario, sin suponer:

| Dato | Para qué sirve |
|---|---|
| **Proyecto**: carpeta local, URL publicada o ambas | Entrada de todas las etapas |
| **Límites de acceso**: carpeta autorizada, qué queda fuera, archivos privados que no se abren | Todas las skills leen solo dentro de ese alcance |
| **Documentos de referencia** autorizados (CV, visión, folletos…) | Entrada de /revisar-pagina |
| **Idioma del informe** | Entrada de /informe |
| **Cuenta autorizada** para Drive y Gmail, y dirección del borrador | /informe. La cuenta conectada puede no coincidir con el correo del usuario: confírmala |
| **Versión del código** (commit o fecha) | Permite saber si los resultados previos siguen vigentes |

Si falta un dato imprescindible, pregúntalo. Si el usuario dice «usa lo de siempre», confírmalo igualmente leyendo el estado actual.

## 3. Resultados previos: reutilizar solo lo vigente

Puede haber resultados de una ejecución anterior en la conversación. Para reutilizarlos:

- Comprueba que se refieren al **mismo proyecto, alcance y versión**: compara el commit o los archivos citados (por ejemplo, que `git diff` entre la versión auditada y la actual esté vacío para esos archivos) y la fecha de las fuentes externas.
- Si cambió algo relevante, vuelve a ejecutar la etapa afectada y las que dependen de ella.
- En el resultado final, marca cada etapa como **nueva** (ejecutada ahora) o **reutilizada** (con la fecha o versión de origen y cómo se comprobó que sigue vigente).

## 4. Etapas y dependencias

```
Etapa 0  Preparación
   │
   ├─► Etapa 1  /inventario ──► Etapa 2  /verificar ──┐
   │                                                  ├─► Etapa 4  /informe ──► Etapa 5  Verificación final
   └─► Etapa 3  /revisar-pagina ──────────────────────┘
```

| Etapa | Skill | Necesita | Si falla, no puede continuar |
|---|---|---|---|
| 1 | `/inventario` | Etapa 0 | 2, y 4 queda incompleta |
| 2 | `/verificar` | Resultado de la etapa 1 | 4 queda incompleta |
| 3 | `/revisar-pagina` | Etapa 0 y documentos de referencia | 4 queda incompleta |
| 4 | `/informe` | Resultados de 2 y 3 (y 1) | 5 |
| 5 | Verificación final | Etapa 4 | Resumen final |

- **Paralelo solo si el entorno lo permite:** las ramas 1→2 y 3 son independientes. Si la sesión puede lanzar subagentes y el usuario no lo ha descartado, pueden ejecutarse a la vez; cada subagente debe invocar la skill real y devolver su informe completo con la evidencia. Si no, ejecútalas en orden: 1, 2, 3.
- **Si una etapa falla** (herramienta ausente, acceso denegado, fuente inaccesible), detente en esa rama, explica el motivo y lista las etapas que dependen de ella. No avances a /informe con una rama incompleta salvo que el usuario lo autorice; en ese caso, el informe debe decir en sus limitaciones qué auditoría falta.
- Las demás ramas pueden terminar, pero el resultado se presenta como **auditoría incompleta**, nunca como finalizada.

## 5. Transferir la evidencia

Cada etapa recibe el resultado completo de la anterior, no un resumen:

- A `/verificar`, pásale el inventario íntegro: servicios activos con archivo y línea.
- A `/informe`, pásale los informes de `/verificar` y `/revisar-pagina` (y el inventario como contexto), con sus URLs exactas, archivos y líneas, y la versión del código auditada.
- Conserva los identificadores que aparezcan (commit, rutas, URLs de fuentes, ids de documento y de borrador) para usarlos en la verificación final y en ejecuciones posteriores.

## 6. Idempotencia

Antes de crear cualquier recurso, `/informe` busca lo existente. Asegúrate de que lo hace:

- **Carpeta «Revisiones»:** reutilizar la que exista.
- **Documento:** si ya hay un informe del mismo proyecto y fecha, no crear otro sin preguntar; verificarlo y reutilizarlo si sigue siendo correcto.
- **Borrador:** si ya hay uno con el enlace a ese documento, no crear otro; verificarlo.
- Recorre todas las páginas de resultados al buscar. Si aparecen duplicados de una ejecución anterior, repórtalos y no los borres sin permiso.

## 7. Verificación final (etapa 5)

Comprueba, leyendo de nuevo y no de memoria:

- El documento existe en «Revisiones», el contenido coincide con los resultados consolidados y el resumen cuadra con la tabla.
- La exportación a PDF tiene exactamente una página.
- Documento y carpeta tienen solo al propietario autorizado, sin permisos heredados de otras carpetas.
- El borrador existe, no se envió (sigue como borrador y no aparece en enviados), va solo a la dirección autorizada y su enlace lleva al documento (una redirección legítima de Google cuenta como «PASS con observación», según `/informe`).

Resultados posibles: **PASS**, **PASS con observación**, **FAIL** o **NOT VERIFIED**, cada uno con su evidencia.

## 8. Límites que no cambian

- No modifiques el proyecto auditado ni apliques correcciones, aunque sean evidentes.
- No envíes correos ni compartas documentos con nadie.
- No hagas commits, push ni despliegues.
- No expongas valores de credenciales.
- No instales dependencias.
- Cualquier acción con efectos fuera de las etapas descritas necesita autorización explícita del usuario para esa acción concreta.

## 9. Resultado final

Escribe en el idioma de la conversación y en palabras sencillas:

1. **Estado global:** «Auditoría completa» solo si todas las etapas terminaron y la verificación final no tiene FAIL; si no, «Auditoría incompleta» y por qué.
2. **Tabla de etapas:**

| Etapa | Acción | Nueva / reutilizada | Resultado | Evidencia | Limitaciones | Pendiente |
|---|---|---|---|---|---|---|

3. **Hallazgo más importante** y **corrección prioritaria dentro del control autorizado del usuario**, tal como los identificó `/informe` (con su número de hallazgo).
4. **Enlaces** al documento y al borrador.
5. **Acciones pendientes** que requieren decisión del usuario.

Después, detente y espera autorización humana. No ejecutes correcciones, envíos ni publicaciones.
