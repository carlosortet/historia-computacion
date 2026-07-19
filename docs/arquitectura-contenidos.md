# Arquitectura de contenidos y publicación

## Principio rector

Cada dato se mantiene en un único lugar canónico. La página pública sigue siendo un HTML autocontenido —útil para archivo, SEO y despliegue estático—, pero es una salida generada y nunca una fuente editorial.

## Fuentes canónicas

| Contenido | Fuente | Salida |
|---|---|---|
| Nodos y relaciones del grafo | `data/graph.json` | Grafo JavaScript y 15 tablas principales |
| Orden y metadatos de las tablas principales | `data/editorial-tables.json` | Secciones 1–15 |
| Tablas complementarias | `data/extra-tables.json` | Secciones 16–22 |
| Referencias | `data/bibliography.json` | Bibliografía completa |
| Estructura, estilos y texto no tabular | `src/historia-computacion.template.html` | Documento HTML |
| Narrativas largas | `narrativas/*.md` | `narrativas/*.html` |

Los esquemas `data/*.schema.json` documentan los contratos. `scripts/build-site.mjs` aplica además validaciones semánticas: IDs únicos, categorías conocidas, aristas válidas, nodos sin duplicar, URLs seguras, orden de secciones y presencia de todas las columnas.

## Incorporación de un hito

1. Registrar la evidencia y la decisión editorial en `data/research/`.
2. Añadir o corregir el nodo y sus relaciones en `data/graph.json`.
3. Actualizar la narrativa Markdown de su categoría y el recuento declarado.
4. Añadir las fuentes a `data/bibliography.json` con un ID estable y el campo `usedIn` preciso.
5. Regenerar las narrativas si han cambiado y ejecutar `node scripts/build-site.mjs`.
6. Pasar los tres controles: salida reproducible, enlaces narrativos y consistencia global.
7. Revisar el diff antes de publicar.

No se copia el hito en la tabla principal: el compilador lo proyecta automáticamente desde el grafo. Esto evita que una corrección quede aplicada en la visualización pero no en la tabla, o al revés.

## Comandos de calidad

```sh
node scripts/build-site.mjs
node scripts/check-generated-site.mjs
node scripts/check-site-links.mjs
node scripts/check-narrative-links.mjs
node scripts/check-content-consistency.mjs
```

La compilación debe ser idempotente: ejecutarla dos veces no puede producir un nuevo diff. `scripts/check-generated-site.mjs` compara byte a byte la salida publicada con una reconstrucción en memoria.

## Política editorial de evidencia

- Las fuentes primarias, publicaciones revisadas y organismos institucionales tienen prioridad.
- Un anuncio corporativo acredita el contenido del anuncio, no el consenso científico.
- Los hitos futuros deben llevar `(esp.)`, fechas explícitas y lenguaje probabilístico.
- Las afirmaciones discutidas o provisionales permanecen identificadas en el texto y en el registro de fact-check.
- Una corrección factual debe propagarse primero a la fuente canónica; nunca se parchea solo el HTML generado.
