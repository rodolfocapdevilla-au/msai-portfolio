# Módulo 7.2: auditoría con skills propias

**Nivel elegido:** avanzado.

**Mis seis skills.**
1. **`/inventario`**: identifica en solo lectura los servicios del proyecto, con archivo y línea.
2. **`/verificar`**: contrasta cada servicio con la documentación oficial y reporta solo discrepancias demostrables.
3. **`/revisar-pagina`**: compara la página con el currículum y la visión, y comprueba los enlaces.
4. **`/informe`**: resume los hallazgos en un informe privado de una página y un borrador de Gmail sin enviar.
5. **`/revisor`**: encadena las cuatro anteriores y se detiene para pedir autorización.
6. **`/diagrama`**: dibuja la arquitectura y separa lo verificado de lo inferido ([`diagrama.png`](diagrama.png)).

**Resultados.** De nueve hallazgos, tres fueron **discrepancias confirmadas** (#1, #4, #7) y dos **riesgos no confirmados**: el `User-Agent` de Resend (#2) y el nivel gratuito de Gemini (#3). El #8 reúne dos **limitaciones técnicas**: el contador en KV no es atómico y el correo usa el dominio de prueba de Resend.

**Mi mejor hallazgo.** GitHub Pages sirve una versión antigua de mi página, sin el video ni el enlace al sitio en vivo ([`my_clip.mp4` da 404](https://rodolfocapdevilla-au.github.io/msai-portfolio/students/jocelyn-enid-rodriguez/my_clip.mp4)). La causa probable es que el [pull request #185](https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185) sigue sin fusionarse.

**Lo que el modelo afirmó y la documentación contradijo.** En el módulo 6.1, el modelo escribió en `server/gemini.js:54`, junto a `store: false,`, el comentario `// Google no guarda la conversación`. Lo generó sin citar fuentes, aunque no puedo demostrar que lo escribiera de memoria. Los [términos de Google («Unpaid Services»)](https://aistudio.google.com/docs/terms) y su página de [retención de datos](https://aistudio.google.com/docs/interactions-overview#data-storage-retention) indican que, en el nivel gratuito, Google puede usar las entradas para mejorar sus productos. Como no pude confirmar qué nivel usa el proyecto, quedó como riesgo no confirmado (#3).

**Qué arreglé.** Corregí el #2 y no el #1 porque la fusión del pull request depende del dueño del repositorio; el #2 estaba bajo mi control, protegía el contacto y no tenía costo. No observé ningún fallo: una prueba del 5 de diciembre había funcionado, pero la [documentación de Resend](https://resend.com/docs/api-reference/introduction#user-agent) exige la cabecera.
- **Commit:** [`bac78ce`](https://github.com/Jocelynenid/msai-portfolio/commit/bac78ce65558db2c8cf5e28c10128994f4668b66), con `User-Agent` explícito. Pruebas locales: 8 PASS y 1 FAIL antes; 9/9 después.
- **Despliegue:** versión de Cloudflare `af207068` (12 de diciembre de 2026, 01:43 UTC).
- **Producción:** un único envío autorizado devolvió HTTP 200 y llegó un solo mensaje.
- **Pull request:** <https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185>
