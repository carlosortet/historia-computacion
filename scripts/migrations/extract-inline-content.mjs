#!/usr/bin/env node

// One-time, reproducible migration from the formerly hand-maintained HTML.
// The generated JSON files become canonical inputs for scripts/build-site.mjs.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '../..');
const htmlPath = path.join(rootDir, 'historia-computacion-hitos.html');
const templatePath = path.join(rootDir, 'src', 'historia-computacion.template.html');
const bibliographyPath = path.join(rootDir, 'data', 'bibliography.json');
const editorialTablesPath = path.join(rootDir, 'data', 'editorial-tables.json');
const extraTablesPath = path.join(rootDir, 'data', 'extra-tables.json');
const force = process.argv.includes('--force');

const mainSections = [
  ['LOG', '01_LOGICA.html'],
  ['ARQ', '03_ARQUITECTURA.html'],
  ['ELE', '04_ELECTRONICA.html'],
  ['SOF', '05_SOFTWARE.html'],
  ['POO', '06_PARADIGMAS.html'],
  ['PC', '07_MICRO_PC.html'],
  ['IA', '11_IA.html'],
  ['GPU', '12_PARALELISMO.html'],
  ['CUA', '13_CUANTICA.html'],
  ['SUP', '14_SUPERCOMPUTACION.html'],
  ['DATA', '10_DATA.html'],
  ['NET', '09_INTERNET.html'],
  ['ROBOT', '08_ROBOTICA.html'],
  ['SIM', '15_SIMULACION.html'],
  ['ALG', '02_ALGORITMOS.html'],
];

const extraSectionIds = [
  'sec-storage',
  'sec-opensource',
  'sec-security',
  'sec-mobile',
  'sec-crypto',
  'sec-os',
  'sec-sysarq',
];

const bibliographyColumns = {
  A: ['id', 'year', 'authors', 'title', 'publication', 'link', 'usedIn'],
  B: ['id', 'year', 'authors', 'title', 'publisher', 'link', 'usedIn'],
  C: ['id', 'year', 'authors', 'title', 'type', 'link', 'usedIn'],
  D: ['id', 'year', 'organization', 'standard', 'title', 'link', 'usedIn'],
  E: ['id', 'year', 'organization', 'document', 'number', 'link', 'usedIn'],
  F: ['id', 'year', 'inventors', 'patentTitle', 'number', 'link', 'usedIn'],
  G: ['id', 'type', 'description', 'link', 'usedIn'],
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function decodeEntities(value) {
  const named = {
    amp: '&', apos: "'", gt: '>', lt: '<', nbsp: ' ', quot: '"',
    middot: '·', ndash: '–', mdash: '—', rarr: '→', laquo: '«', raquo: '»',
  };
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
    if (code[0] === '#') {
      const radix = code[1].toLowerCase() === 'x' ? 16 : 10;
      const raw = radix === 16 ? code.slice(2) : code.slice(1);
      return String.fromCodePoint(Number.parseInt(raw, radix));
    }
    return named[code.toLowerCase()] ?? entity;
  });
}

function toText(value) {
  return decodeEntities(value)
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cellsFromRow(rowHtml, cellTag = 'td') {
  const pattern = new RegExp(`<${cellTag}\\b[^>]*>([\\s\\S]*?)<\\/${cellTag}>`, 'gi');
  return [...rowHtml.matchAll(pattern)].map((match) => ({
    html: match[1],
    text: toText(match[1]),
    href: match[1].match(/<a\b[^>]*\bhref=["']([^"']+)["']/i)?.[1] ?? null,
  }));
}

function tableParts(tableHtml) {
  const headRow = tableHtml.match(/<thead>[\s\S]*?<tr>([\s\S]*?)<\/tr>[\s\S]*?<\/thead>/i)?.[1];
  assert(headRow, 'Tabla sin cabecera');
  const headers = cellsFromRow(headRow, 'th').map((cell) => cell.text);
  const tbody = tableHtml.match(/<tbody>([\s\S]*?)<\/tbody>/i)?.[1];
  assert(tbody, 'Tabla sin tbody');
  const rows = [...tbody.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((match) => cellsFromRow(match[1]));
  for (const row of rows) {
    assert(row.length === headers.length, `Fila con ${row.length} celdas; se esperaban ${headers.length}`);
  }
  return { headers, rows };
}

function firstTableAfter(html, start, before = html.length) {
  const open = html.indexOf('<table', start);
  assert(open !== -1 && open < before, `No se encontró una tabla después de ${start}`);
  const close = html.indexOf('</table>', open);
  assert(close !== -1 && close < before, `Tabla sin cierre después de ${start}`);
  return { start: open, end: close + '</table>'.length, html: html.slice(open, close + '</table>'.length) };
}

function summaryBefore(html, tableStart, sectionStart) {
  const summary = html.slice(sectionStart, tableStart).match(/<summary>([\s\S]*?)<\/summary>/i)?.[1];
  assert(summary, 'Sección sin summary');
  return toText(summary);
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

for (const outputPath of [templatePath, bibliographyPath, editorialTablesPath, extraTablesPath]) {
  if (!force && fs.existsSync(outputPath)) {
    throw new Error(`${path.relative(rootDir, outputPath)} ya existe; use --force solo para repetir la migración`);
  }
}

const originalHtml = fs.readFileSync(htmlPath, 'utf8');
let template = originalHtml;
const replacements = [];

const mainStart = originalHtml.indexOf('<details class="section-group" id="group-main"');
const mainEnd = originalHtml.indexOf('</details><!-- /group-main -->', mainStart);
assert(mainStart !== -1 && mainEnd !== -1, 'No se encontró group-main');

const mainConfig = [];
let mainCursor = mainStart;
for (const [index, [category, narrativeFile]] of mainSections.entries()) {
  const sectionStart = originalHtml.indexOf('<details class="section">', mainCursor);
  assert(sectionStart !== -1 && sectionStart < mainEnd, `No se encontró la sección principal ${index + 1}`);
  const nextSection = originalHtml.indexOf('<details class="section">', sectionStart + 1);
  const sectionEnd = nextSection !== -1 && nextSection < mainEnd ? nextSection : mainEnd;
  const table = firstTableAfter(originalHtml, sectionStart, sectionEnd);
  const summary = summaryBefore(originalHtml, table.start, sectionStart);
  const narrativeHref = originalHtml.slice(table.end, sectionEnd).match(/<a\b[^>]*class="narrativa-link"[^>]*href="([^"]+)"/i)?.[1];
  assert(narrativeHref === `narrativas/${narrativeFile}`, `Narrativa inesperada en ${category}: ${narrativeHref}`);
  replacements.push({ start: table.start, end: table.end, value: `<!-- GENERATED:MAIN_TABLE:${category} -->` });
  mainConfig.push({
    id: `main-${category.toLowerCase()}`,
    order: index + 1,
    category,
    summary,
    narrative: narrativeHref,
  });
  mainCursor = table.end;
}

const extraConfig = [];
for (const [index, sectionId] of extraSectionIds.entries()) {
  const sectionStart = originalHtml.indexOf(`<details class="section" id="${sectionId}">`);
  assert(sectionStart !== -1, `No se encontró ${sectionId}`);
  const nextSectionStart = index + 1 < extraSectionIds.length
    ? originalHtml.indexOf(`<details class="section" id="${extraSectionIds[index + 1]}">`)
    : originalHtml.indexOf('<details class="section" id="sec-glosario">', sectionStart);
  const table = firstTableAfter(originalHtml, sectionStart, nextSectionStart);
  const { headers, rows } = tableParts(table.html);
  assert(headers.length === 4, `${sectionId} debe conservar cuatro columnas`);
  const id = sectionId.replace(/^sec-/, '');
  extraConfig.push({
    id,
    sectionId,
    order: index + 16,
    summary: summaryBefore(originalHtml, table.start, sectionStart),
    columns: [
      { key: 'year', label: headers[0] },
      { key: 'milestone', label: headers[1] },
      { key: 'contribution', label: headers[2] },
      { key: 'relationship', label: headers[3] },
    ],
    rows: rows.map((row) => ({
      year: row[0].text,
      milestone: row[1].text,
      contribution: row[2].text,
      relationship: row[3].text,
    })),
  });
  replacements.push({ start: table.start, end: table.end, value: `<!-- GENERATED:EXTRA_TABLE:${id} -->` });
}

const sourceStart = originalHtml.indexOf('<details class="section" id="sec-fuentes">');
const sourceSummaryEnd = originalHtml.indexOf('</summary>', sourceStart) + '</summary>'.length;
const sourceEnd = originalHtml.indexOf('</details>', sourceSummaryEnd);
assert(sourceStart !== -1 && sourceSummaryEnd > sourceStart && sourceEnd > sourceSummaryEnd, 'No se encontró la bibliografía');
const sourceBody = originalHtml.slice(sourceSummaryEnd, sourceEnd);
const bibliography = [];
const categoryPattern = /<h3 class="fuentes-cat">([\s\S]*?)<\/h3>[\s\S]*?<table class="fuentes-table">([\s\S]*?)<\/table>/gi;
for (const match of sourceBody.matchAll(categoryPattern)) {
  const title = toText(match[1]);
  const category = title.slice(0, 1);
  const keys = bibliographyColumns[category];
  assert(keys, `Categoría bibliográfica inesperada: ${title}`);
  const { headers, rows } = tableParts(`<table>${match[2]}</table>`);
  assert(headers.length === keys.length, `${category}: ${headers.length} cabeceras para ${keys.length} claves`);
  const entries = rows.map((row) => Object.fromEntries(keys.map((key, index) => {
    const cell = row[index];
    if (key === 'link') return [key, { label: cell.text, ...(cell.href ? { url: cell.href } : {}) }];
    return [key, cell.text];
  })));
  bibliography.push({
    id: category,
    title,
    columns: keys.map((key, index) => ({ key, label: headers[index] })),
    entries,
  });
}
assert(bibliography.length === 7, `Se esperaban 7 categorías bibliográficas y hay ${bibliography.length}`);
const bibliographyCount = bibliography.reduce((total, category) => total + category.entries.length, 0);
assert(bibliographyCount === 241, `Se esperaban 241 referencias y hay ${bibliographyCount}`);
replacements.push({
  start: sourceSummaryEnd,
  end: sourceEnd,
  value: '\n    <!-- GENERATED:BIBLIOGRAPHY -->\n  ',
});

const graphStartMarker = '// === BEGIN GENERATED GRAPH DATA ===';
const graphEndMarker = '// === END GENERATED GRAPH DATA ===';
const graphStart = originalHtml.indexOf(graphStartMarker);
const graphEnd = originalHtml.indexOf(graphEndMarker, graphStart) + graphEndMarker.length;
assert(graphStart !== -1 && graphEnd > graphStart, 'No se encontró el bloque generado del grafo');
replacements.push({
  start: graphStart,
  end: graphEnd,
  value: `${graphStartMarker}\n${graphEndMarker}`,
});

for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
  template = `${template.slice(0, replacement.start)}${replacement.value}${template.slice(replacement.end)}`;
}
template = template.replace(
  '<!DOCTYPE html>',
  '<!DOCTYPE html>\n<!-- PLANTILLA FUENTE: las tablas, la bibliografía y el grafo se insertan con scripts/build-site.mjs. -->',
);

fs.mkdirSync(path.dirname(templatePath), { recursive: true });
fs.writeFileSync(templatePath, template);
writeJson(editorialTablesPath, {
  version: 1,
  description: 'Orden y metadatos de las tablas principales; las filas proceden de data/graph.json.',
  columns: [
    { key: 'year', label: 'AÑO' },
    { key: 'label', label: 'HITO' },
    { key: 'desc', label: 'APORTACIÓN' },
    { key: 'rel', label: 'RELACIÓN CLAVE' },
  ],
  sections: mainConfig,
});
writeJson(extraTablesPath, {
  version: 1,
  description: 'Tablas editoriales complementarias que no forman parte del grafo.',
  tables: extraConfig,
});
writeJson(bibliographyPath, {
  version: 1,
  description: 'Bibliografía canónica estructurada; el HTML se genera, no se edita a mano.',
  categories: bibliography,
});

console.log(`OK: plantilla + ${mainConfig.length} tablas principales + ${extraConfig.length} tablas extra + ${bibliographyCount} referencias`);
