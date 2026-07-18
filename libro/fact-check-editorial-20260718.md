# Registro de fact-check editorial · 18/07/2026

## Propósito

Este documento separa hechos confirmados, decisiones editoriales y afirmaciones pendientes de prueba antes de enviar la propuesta o cerrar el manuscrito. No sustituye las notas de fuentes de cada capítulo: funciona como lista de control de alto riesgo.

Estados:

- **Confirmado:** existe una fuente primaria o institucional localizable.
- **Matizado:** el hecho es defendible, pero una formulación absoluta lo deformaba.
- **Pendiente:** requiere fuente, permiso, métrica o documento aportado por el autor.
- **Hipótesis:** propuesta creativa o comercial; no debe presentarse como hecho consumado.

## Controles estructurales confirmados

| Afirmación | Estado | Evidencia o control |
|---|---|---|
| El grafo contiene 226 nodos y 350 relaciones | Confirmado | `data/graph.json` y `node scripts/sync-graph.mjs` |
| No hay IDs duplicados, extremos inexistentes, nodos huérfanos ni inversiones temporales injustificadas | Confirmado | Validador del grafo, revisión 18/07/2026 |
| Las 16 narrativas declaran el mismo número de hitos que contienen | Confirmado | `node scripts/check-content-consistency.mjs` |
| La bibliografía de la web contiene 222 IDs únicos | Confirmado | `node scripts/check-content-consistency.mjs` |
| El contenido se publica bajo CC BY-SA 4.0 | Confirmado | `LICENSE`; los materiales de terceros conservan sus derechos y excepciones |

## Hechos de alta sensibilidad revisados

| Afirmación | Estado | Decisión editorial y fuente |
|---|---|---|
| Nobel de Física 2024 “por backpropagation” | Matizado | Se sustituye por la cita oficial sobre descubrimientos e invenciones que permiten aprendizaje automático con redes neuronales. [Nobel Prize](https://www.nobelprize.org/prizes/physics/2024/summary/) |
| Nobel 2024 vinculado a IA | Matizado | Se presentan por separado Física y Química; se incluye a David Baker para no reducir el Nobel de Química a AlphaFold. [Nobel de Química](https://www.nobelprize.org/prizes/chemistry/2024/summary/) |
| Majorana 1 demuestra qubits topológicos operativos | Matizado | Se presenta como anuncio de Microsoft y se hace visible la controversia científica. [Microsoft](https://azure.microsoft.com/en-us/blog/quantum/2025/02/19/microsoft-unveils-majorana-1-the-worlds-first-quantum-processor-powered-by-topological-qubits/) · [Legg, *Nature*, 2026](https://doi.org/10.1038/s41586-026-10567-8) |
| Cosmos y “Genesis 2” son el mismo proyecto | Matizado | Se elimina la fusión: NVIDIA Cosmos y Genesis son proyectos distintos |
| Page y Brin intentaron vender PageRank a Yahoo por 1 M$ | Matizado | Se retira la anécdota. Se conserva el origen universitario, la patente de Stanford y la licencia a Google. [Stanford HAI](https://hai.stanford.edu/news/analyzing-50-years-stanford-patents) |
| La demo de Engelbart no fue ensayada | Matizado | Se corrige: fue una producción preparada y ensayada durante meses |
| Las GAN están detrás de toda imagen sintética | Matizado | Se limita su papel histórico y se distingue de la posterior hegemonía de los modelos de difusión |
| Linux ocupa porcentajes fijos de servidores y móviles | Matizado | Se eliminan porcentajes volátiles. Para supercomputación se usa la estadística reproducible de la familia Linux en TOP500. [TOP500](https://www.top500.org/statistics/details/osfam/1/) |
| ELIZA es de 1965 | Matizado | Se documenta desarrollo 1964–66 y publicación de 1966. [Weizenbaum, 1966](https://doi.org/10.1145/365153.365168) |

La auditoría completa de los 39 hechos recibidos y sus fuentes está en `data/research/ia-timeline-20260718.md`.

## Pendientes antes de circulación editorial

| Prioridad | Afirmación o activo | Acción necesaria |
|---|---|---|
| Alta | Escena doméstica de McCulloch y Pitts; infancia, alojamiento y relación personal | Citar una biografía o archivo fiable por cada detalle. Si no se consigue, convertir la escena en apertura documental sin reconstrucción íntima |
| Alta | Frases textuales atribuidas a protagonistas | Exigir fuente con página, audio o transcripción. No reconstruir citas de memoria |
| Alta | Biografía profesional del autor, clientes y cargos | Adjuntar CV abreviado, enlaces corporativos y, cuando proceda, autorización para citar clientes |
| Alta | Tráfico, audiencia, newsletter, preventa y conferencias | Anexar analítica con fecha, definición de cada métrica y periodo. Hasta entonces se describen como canales o pilotos, no como tracción |
| Alta | Derechos de fotografías, retratos, logotipos y capturas | Crear hoja de permisos por imagen antes de maquetación final |
| Media | Aproximación de 360 páginas, 24 ilustraciones y lámina desplegable | Mantener como especificación objetivo; validar costes, pliegos y encuadernación con la editorial |
| Media | Posiciones de competidores en la matriz | Mantener la nota de metodología cualitativa; retirar ventas no auditadas antes de circulación externa |
| Media | Accesibilidad | Completar auditoría WCAG antes de afirmar un nivel de conformidad |
| Media | Mirror y preservación del companion | Definir responsable, copias, dominio, frecuencia de prueba y horizonte de mantenimiento |

## Hipótesis que deben seguir visibles como hipótesis

- “Foundation Simulation 2027” es una hipótesis editorial de orquestación, no un producto anunciado.
- El lanzamiento Q4 2027 / Q1 2028 es una ventana de trabajo, sujeta al contrato y al calendario de la editorial.
- Adopción universitaria, corporativa y preventa son vías comerciales por validar, no acuerdos existentes.
- Las relaciones del grafo expresan una interpretación documentada; no todas equivalen a causalidad fuerte.

## Puerta de calidad antes del envío

1. Ejecutar los tres validadores del repositorio y conservar la salida.
2. Resolver todos los pendientes de prioridad alta o retirar la afirmación afectada.
3. Congelar una versión del grafo y exportar un inventario de fuentes con fecha.
4. Hacer fact-check independiente de la muestra y de dos capítulos con alta densidad factual.
5. Separar en la maqueta hechos, controversias, predicciones e hipótesis mediante recursos visuales constantes.
6. Revisar permisos, atribuciones y excepciones a la licencia abierta.
