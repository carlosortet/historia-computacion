import fs from 'node:fs';
import path from 'node:path';

export const EDGE_TYPES = new Set(['causal', 'enables', 'continues', 'parallel', 'bridges']);
export const CATEGORIES = new Set([
  'LOG', 'ALG', 'ARQ', 'ELE', 'SOF', 'POO', 'PC', 'ROBOT',
  'NET', 'DATA', 'IA', 'GPU', 'CUA', 'SUP', 'SIM',
]);

const GRAPH_START_MARKER = '// === BEGIN GENERATED GRAPH DATA ===';
const GRAPH_END_MARKER = '// === END GENERATED GRAPH DATA ===';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`${filePath}: JSON no válido (${error.message})`);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderInline(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

function replaceOnce(content, marker, rendered) {
  const first = content.indexOf(marker);
  const second = content.indexOf(marker, first + marker.length);
  assert(first !== -1, `Falta el marcador ${marker}`);
  assert(second === -1, `Marcador duplicado ${marker}`);
  return `${content.slice(0, first)}${rendered}${content.slice(first + marker.length)}`;
}

function htmlText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&nbsp;', ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function validateTemplateMetadata(template, editorial, extra) {
  for (const section of editorial.sections) {
    const marker = `<!-- GENERATED:MAIN_TABLE:${section.category} -->`;
    const markerIndex = template.indexOf(marker);
    const sectionStart = template.lastIndexOf('<details class="section">', markerIndex);
    const sectionEnd = template.indexOf('</details>', markerIndex);
    assert(markerIndex !== -1 && sectionStart !== -1 && sectionEnd !== -1, `${section.id}: sección ausente en la plantilla`);
    const sectionHtml = template.slice(sectionStart, sectionEnd);
    const summary = htmlText(sectionHtml.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] ?? '');
    const narrative = sectionHtml.match(/<a\b[^>]*class="narrativa-link"[^>]*href="([^"]+)"/i)?.[1];
    assert(summary === section.summary, `${section.id}: el título de la plantilla no coincide con editorial-tables.json`);
    assert(narrative === section.narrative, `${section.id}: la narrativa de la plantilla no coincide con editorial-tables.json`);
  }
  for (const table of extra.tables) {
    const marker = `<!-- GENERATED:EXTRA_TABLE:${table.id} -->`;
    const markerIndex = template.indexOf(marker);
    const sectionStart = template.lastIndexOf(`<details class="section" id="${table.sectionId}">`, markerIndex);
    const sectionEnd = template.indexOf('</details>', markerIndex);
    assert(markerIndex !== -1 && sectionStart !== -1 && sectionEnd !== -1, `${table.id}: sección extra ausente en la plantilla`);
    const summary = htmlText(template.slice(sectionStart, sectionEnd).match(/<summary>([\s\S]*?)<\/summary>/i)?.[1] ?? '');
    assert(summary === table.summary, `${table.id}: el título de la plantilla no coincide con extra-tables.json`);
  }
}

function classForBibliographyKey(key) {
  if (key === 'year') return 'f-year';
  if (['authors', 'organization', 'inventors', 'type'].includes(key)) return 'f-author';
  if (['title', 'document', 'patentTitle', 'description'].includes(key)) return 'f-title';
  if (['publication', 'publisher', 'standard'].includes(key)) return 'f-pub';
  if (key === 'link') return 'f-link';
  if (key === 'usedIn') return 'f-used';
  return '';
}

function renderMainTable(section, columns, graph) {
  const nodes = graph.nodes.filter((node) => node.cat === section.category);
  assert(nodes.length > 0, `${section.category}: no hay nodos para la tabla principal`);
  const headers = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
  const rows = nodes.map((node) => {
    const cells = columns.map((column) => {
      const value = column.key === 'year' ? String(node.year) : node[column.key];
      return `<td>${renderInline(value)}</td>`;
    }).join('');
    return `      <tr data-node-id="${escapeHtml(node.id)}">${cells}</tr>`;
  }).join('\n');
  return [
    '<table>',
    `    <thead><tr>${headers}</tr></thead>`,
    '    <tbody>',
    rows,
    '    </tbody>',
    '  </table>',
  ].join('\n');
}

function renderExtraTable(table) {
  const headers = table.columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
  const rows = table.rows.map((row) => {
    const cells = table.columns.map((column) => `<td>${renderInline(row[column.key])}</td>`).join('');
    return `      <tr>${cells}</tr>`;
  }).join('\n');
  return [
    '<table>',
    `    <thead><tr>${headers}</tr></thead>`,
    '    <tbody>',
    rows,
    '    </tbody>',
    '  </table>',
  ].join('\n');
}

function renderBibliographyCell(key, value) {
  if (key === 'link') {
    if (value.url) {
      return `<a href="${escapeHtml(value.url)}" target="_blank" rel="noopener">${escapeHtml(value.label)}</a>`;
    }
    return `<code>${escapeHtml(value.label)}</code>`;
  }
  if (key === 'number') return `<code>${escapeHtml(value)}</code>`;
  return escapeHtml(value);
}

function renderBibliography(bibliography, nodeCount) {
  const referenceCount = bibliography.categories.reduce((total, category) => total + category.entries.length, 0);
  const intro = [
    '  <div class="fuentes-intro">',
    '    Bibliografía exhaustiva de las fuentes que sustentan este proyecto: papers seminales, libros, white papers, estándares (RFC/IEEE/ISO/NIST), manuales técnicos oficiales, patents y repositorios digitales. Cada entrada indica <strong>dónde se usa</strong> en el proyecto (narrativas largas y/o secciones del grafo). Formato académico inspirado en IEEE/APA. URLs preferentemente DOI estables → arXiv → archive.org → bitsavers.org → sitios oficiales (.edu, .gov, .org institucional).',
    '    <br><br>',
    `    <strong>Total:</strong> ${referenceCount} entradas únicas. Cobertura de los ${nodeCount} hitos del grafo y las 16 narrativas. Algunas entradas marcadas <span class="fuentes-confidence-medium">(confidence: medium/low)</span> para hitos proyectados (2026-2027) o sin paper primario claro. Las decisiones de las auditorías de IA se documentan en <code>data/research/ia-timeline-20260718.md</code> y <code>data/research/ai-history-crosscheck-20260719.md</code>.`,
    '  </div>',
  ];
  const sections = bibliography.categories.flatMap((category) => {
    const headers = category.columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
    const rows = category.entries.map((entry) => {
      const cells = category.columns.map(({ key }) => {
        const className = classForBibliographyKey(key);
        const classAttribute = className ? ` class="${className}"` : '';
        return `<td${classAttribute}>${renderBibliographyCell(key, entry[key])}</td>`;
      }).join('');
      return `<tr>${cells}</tr>`;
    }).join('\n');
    return [
      `  <h3 class="fuentes-cat">${escapeHtml(category.title)}</h3>`,
      '<div class="table-scroll"><table class="fuentes-table"><thead><tr>',
      headers,
      '</tr></thead><tbody>',
      rows,
      '</tbody></table></div>',
    ];
  });
  return [...intro, ...sections].join('\n');
}

function serializeForScript(value) {
  return JSON.stringify(value, null, 2)
    .replace(/<\/script/gi, '<\\/script')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function renderGraphData(graph) {
  return [
    GRAPH_START_MARKER,
    '// Fuente canónica: data/graph.json. No editar este bloque a mano.',
    `const NODES = ${serializeForScript(graph.nodes)};`,
    '',
    `const EDGES = ${serializeForScript(graph.edges)};`,
    GRAPH_END_MARKER,
  ].join('\n');
}

function replaceGraphBlock(html, rendered) {
  const start = html.indexOf(GRAPH_START_MARKER);
  const endMarkerIndex = html.indexOf(GRAPH_END_MARKER, start);
  assert(start !== -1 && endMarkerIndex !== -1, 'La plantilla no contiene los marcadores del grafo');
  const end = endMarkerIndex + GRAPH_END_MARKER.length;
  return `${html.slice(0, start)}${rendered}${html.slice(end)}`;
}

function updateHtmlCounts(html, nodeCount, edgeCount, referenceCount) {
  return html
    .replace(/\b\d+ hitos documentados/g, `${nodeCount} hitos documentados`)
    .replace(/\b\d+ relaciones tipificadas/g, `${edgeCount} relaciones tipificadas`)
    .replace(
      /Línea temporal interactiva: \d+ hitos documentados y \d+ relaciones/g,
      `Línea temporal interactiva: ${nodeCount} hitos documentados y ${edgeCount} relaciones`,
    )
    .replace(/Historia de la Computación · \d+ hitos/g, `Historia de la Computación · ${nodeCount} hitos`)
    .replace(
      /\d+ hitos documentados y \d+ relaciones tipificadas de la historia/g,
      `${nodeCount} hitos documentados y ${edgeCount} relaciones tipificadas de la historia`,
    )
    .replace(/\b\d+ hitos verificados/g, `${nodeCount} hitos verificados`)
    .replace(/\b\d+ relaciones causales/g, `${edgeCount} relaciones causales`)
    .replace(/Cobertura de los \d+ hitos del grafo/g, `Cobertura de los ${nodeCount} hitos del grafo`)
    .replace(/Fuentes y bibliografía completa · \d+ referencias/g, `Fuentes y bibliografía completa · ${referenceCount} referencias`)
    .replace(/<strong>Total:<\/strong>\s*\d+ entradas únicas/g, `<strong>Total:</strong> ${referenceCount} entradas únicas`);
}

export function validateGraph(graph) {
  const errors = [];
  const warnings = [];
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
    return { errors: ['graph.json debe contener arrays nodes y edges'], warnings };
  }
  const ids = new Set();
  const labels = new Map();
  const nodeById = new Map();
  for (const [index, node] of graph.nodes.entries()) {
    const where = `nodes[${index}]`;
    for (const field of ['id', 'cat', 'year', 'label', 'desc', 'rel']) {
      if (node[field] === undefined || node[field] === null || node[field] === '') errors.push(`${where}: falta ${field}`);
    }
    if (typeof node.id !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(node.id)) errors.push(`${where}: id no estable o inválido (${node.id})`);
    if (ids.has(node.id)) errors.push(`${where}: id duplicado (${node.id})`);
    ids.add(node.id);
    nodeById.set(node.id, node);
    if (!CATEGORIES.has(node.cat)) errors.push(`${where}: categoría desconocida (${node.cat})`);
    if (!Number.isInteger(node.year) || node.year < 1500 || node.year > 2100) errors.push(`${where}: año inválido (${node.year})`);
    const normalizedLabel = String(node.label).trim().toLocaleLowerCase('es');
    if (labels.has(normalizedLabel)) warnings.push(`${where}: etiqueta repetida con ${labels.get(normalizedLabel)} (${node.label})`);
    else labels.set(normalizedLabel, node.id);
  }
  const edgeKeys = new Set();
  const degree = new Map(graph.nodes.map((node) => [node.id, 0]));
  for (const [index, edge] of graph.edges.entries()) {
    const where = `edges[${index}]`;
    if (!ids.has(edge.a)) errors.push(`${where}: origen inexistente (${edge.a})`);
    if (!ids.has(edge.b)) errors.push(`${where}: destino inexistente (${edge.b})`);
    if (edge.a === edge.b) errors.push(`${where}: auto-relación (${edge.a})`);
    if (!EDGE_TYPES.has(edge.t)) errors.push(`${where}: tipo inválido (${edge.t})`);
    const key = `${edge.a}|${edge.b}|${edge.t}`;
    if (edgeKeys.has(key)) warnings.push(`${where}: relación duplicada (${key})`);
    edgeKeys.add(key);
    if (degree.has(edge.a)) degree.set(edge.a, degree.get(edge.a) + 1);
    if (degree.has(edge.b)) degree.set(edge.b, degree.get(edge.b) + 1);
    const source = nodeById.get(edge.a);
    const target = nodeById.get(edge.b);
    if (source && target && source.year > target.year && !['parallel', 'bridges'].includes(edge.t)) {
      warnings.push(`${where}: posible inversión temporal ${edge.a} (${source.year}) → ${edge.b} (${target.year})`);
    }
  }
  for (const [id, count] of degree) if (count === 0) warnings.push(`nodo huérfano: ${id}`);
  return { errors, warnings };
}

function validateEditorialTables(editorial, graph) {
  assert(editorial?.version === 1, 'editorial-tables.json: version debe ser 1');
  assert(Array.isArray(editorial.columns) && editorial.columns.length === 4, 'editorial-tables.json: se requieren cuatro columnas');
  assert(Array.isArray(editorial.sections) && editorial.sections.length === CATEGORIES.size, 'editorial-tables.json: se requieren 15 secciones');
  const categories = new Set();
  for (const [index, section] of editorial.sections.entries()) {
    assert(section.order === index + 1, `${section.id}: orden principal no consecutivo`);
    assert(CATEGORIES.has(section.category), `${section.id}: categoría inválida ${section.category}`);
    assert(!categories.has(section.category), `${section.id}: categoría repetida ${section.category}`);
    assert(typeof section.summary === 'string' && section.summary.length > 0, `${section.id}: falta summary`);
    assert(typeof section.narrative === 'string' && section.narrative.endsWith('.html'), `${section.id}: narrativa inválida`);
    assert(graph.nodes.some((node) => node.cat === section.category), `${section.id}: categoría sin nodos`);
    categories.add(section.category);
  }
  for (const column of editorial.columns) assert(['year', 'label', 'desc', 'rel'].includes(column.key), `Columna principal inválida: ${column.key}`);
}

function validateExtraTables(extra) {
  assert(extra?.version === 1, 'extra-tables.json: version debe ser 1');
  assert(Array.isArray(extra.tables) && extra.tables.length === 7, 'extra-tables.json: se requieren 7 tablas');
  const ids = new Set();
  for (const [index, table] of extra.tables.entries()) {
    assert(!ids.has(table.id), `Tabla extra duplicada: ${table.id}`);
    assert(table.order === index + 16, `${table.id}: orden extra no consecutivo`);
    assert(Array.isArray(table.columns) && table.columns.length === 4, `${table.id}: se requieren cuatro columnas`);
    assert(Array.isArray(table.rows) && table.rows.length > 0, `${table.id}: no contiene filas`);
    for (const [rowIndex, row] of table.rows.entries()) {
      for (const { key } of table.columns) assert(typeof row[key] === 'string' && row[key].length > 0, `${table.id}[${rowIndex}]: falta ${key}`);
    }
    ids.add(table.id);
  }
}

function validateBibliography(bibliography) {
  assert(bibliography?.version === 1, 'bibliography.json: version debe ser 1');
  assert(Array.isArray(bibliography.categories) && bibliography.categories.length === 7, 'bibliography.json: se requieren 7 categorías');
  const ids = new Set();
  for (const category of bibliography.categories) {
    assert(/^[A-G]$/.test(category.id), `Categoría bibliográfica inválida: ${category.id}`);
    assert(Array.isArray(category.columns) && category.columns.length >= 5, `${category.id}: columnas inválidas`);
    assert(Array.isArray(category.entries) && category.entries.length > 0, `${category.id}: no contiene referencias`);
    const keys = category.columns.map((column) => column.key);
    assert(keys[0] === 'id' && keys.includes('link') && keys.includes('usedIn'), `${category.id}: contrato de columnas incompleto`);
    for (const [entryIndex, entry] of category.entries.entries()) {
      assert(typeof entry.id === 'string' && /^[a-z0-9][a-z0-9_-]*$/i.test(entry.id), `${category.id}[${entryIndex}]: ID inválido`);
      assert(!ids.has(entry.id), `ID bibliográfico duplicado: ${entry.id}`);
      for (const key of keys) {
        if (key === 'link') {
          assert(entry.link && typeof entry.link.label === 'string' && entry.link.label.length > 0, `${entry.id}: enlace sin etiqueta`);
          if (entry.link.url) {
            let url;
            try { url = new URL(entry.link.url); } catch { throw new Error(`${entry.id}: URL inválida ${entry.link.url}`); }
            assert(['http:', 'https:'].includes(url.protocol), `${entry.id}: protocolo URL no permitido`);
          }
        } else {
          assert(typeof entry[key] === 'string' && entry[key].length > 0, `${entry.id}: falta ${key}`);
        }
      }
      ids.add(entry.id);
    }
  }
  return ids.size;
}

export function loadSiteModel(rootDir) {
  const graph = readJson(path.join(rootDir, 'data', 'graph.json'));
  const editorial = readJson(path.join(rootDir, 'data', 'editorial-tables.json'));
  const extra = readJson(path.join(rootDir, 'data', 'extra-tables.json'));
  const bibliography = readJson(path.join(rootDir, 'data', 'bibliography.json'));
  const graphValidation = validateGraph(graph);
  if (graphValidation.errors.length) throw new Error(graphValidation.errors.join('\n'));
  validateEditorialTables(editorial, graph);
  validateExtraTables(extra);
  const referenceCount = validateBibliography(bibliography);
  return { graph, editorial, extra, bibliography, referenceCount, warnings: graphValidation.warnings };
}

export function renderSite(rootDir) {
  const templatePath = path.join(rootDir, 'src', 'historia-computacion.template.html');
  let html = fs.readFileSync(templatePath, 'utf8');
  assert(!/<table\b/i.test(html), 'La plantilla aún contiene tablas inline; deben vivir en data/*.json');
  const model = loadSiteModel(rootDir);
  validateTemplateMetadata(html, model.editorial, model.extra);
  for (const section of model.editorial.sections) {
    html = replaceOnce(
      html,
      `<!-- GENERATED:MAIN_TABLE:${section.category} -->`,
      renderMainTable(section, model.editorial.columns, model.graph),
    );
  }
  for (const table of model.extra.tables) {
    html = replaceOnce(html, `<!-- GENERATED:EXTRA_TABLE:${table.id} -->`, renderExtraTable(table));
  }
  html = replaceOnce(html, '<!-- GENERATED:BIBLIOGRAPHY -->', renderBibliography(model.bibliography, model.graph.nodes.length));
  html = replaceGraphBlock(html, renderGraphData(model.graph));
  html = html.replace(
    '<!-- PLANTILLA FUENTE: las tablas, la bibliografía y el grafo se insertan con scripts/build-site.mjs. -->',
    '<!-- ARCHIVO GENERADO: edite src/historia-computacion.template.html y data/*.json; ejecute node scripts/build-site.mjs. -->',
  );
  html = updateHtmlCounts(html, model.graph.nodes.length, model.graph.edges.length, model.referenceCount);
  assert(!/<!-- GENERATED:(?:MAIN_TABLE|EXTRA_TABLE|BIBLIOGRAPHY)/.test(html), 'Quedaron marcadores de contenido sin resolver');
  return { html, ...model };
}

export function renderIndex(indexHtml, nodeCount) {
  return indexHtml.replace(
    /Línea temporal interactiva con \d+ hitos verificados/g,
    `Línea temporal interactiva con ${nodeCount} hitos verificados`,
  );
}

export function buildSite(rootDir) {
  const result = renderSite(rootDir);
  const htmlPath = path.join(rootDir, 'historia-computacion-hitos.html');
  const indexPath = path.join(rootDir, 'index.html');
  const originalHtml = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
  const originalIndex = fs.readFileSync(indexPath, 'utf8');
  const nextIndex = renderIndex(originalIndex, result.graph.nodes.length);
  if (originalHtml !== result.html) fs.writeFileSync(htmlPath, result.html);
  if (originalIndex !== nextIndex) fs.writeFileSync(indexPath, nextIndex);
  return {
    ...result,
    htmlChanged: originalHtml !== result.html,
    indexChanged: originalIndex !== nextIndex,
  };
}
