#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'graph.json'), 'utf8'));
const bibliography = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'bibliography.json'), 'utf8'));
const editorialTables = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'editorial-tables.json'), 'utf8'));
const extraTables = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'extra-tables.json'), 'utf8'));
const nodeCount = graph.nodes.length;
const edgeCount = graph.edges.length;
const bibliographyEntries = bibliography.categories.flatMap((category) => category.entries);
const referenceCount = bibliographyEntries.length;
const errors = [];
const narrativeCategories = new Map();

function read(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

function requireMatch(relativePath, pattern, description) {
  const content = read(relativePath);
  if (!pattern.test(content)) errors.push(`${relativePath}: ${description}`);
}

for (const fileName of fs.readdirSync(path.join(rootDir, 'narrativas')).sort()) {
  if (!/^\d{2}_.+\.md$/.test(fileName) || fileName.startsWith('00_')) continue;
  const content = read(path.join('narrativas', fileName));
  const declared = Number(content.match(/^nodos_cubiertos:\s*(\d+)$/m)?.[1]);
  const category = content.match(/^cat:\s*([A-Z]+)$/m)?.[1];
  const headings = [...content.matchAll(/^###\s+\d{4}/gm)].length;
  if (!declared) errors.push(`narrativas/${fileName}: falta nodos_cubiertos válido`);
  if (!category) {
    errors.push(`narrativas/${fileName}: falta cat válido`);
  } else if (narrativeCategories.has(category)) {
    errors.push(
      `narrativas/${fileName}: la categoría ${category} ya está declarada en ${narrativeCategories.get(category)}`,
    );
  } else {
    narrativeCategories.set(category, fileName);
    const categoryNodeCount = graph.nodes.filter((node) => node.cat === category).length;
    if (declared !== categoryNodeCount) {
      errors.push(
        `narrativas/${fileName}: declara ${declared} nodos, pero el grafo contiene ${categoryNodeCount} para ${category}`,
      );
    }
  }
  if (declared !== headings) {
    errors.push(`narrativas/${fileName}: declara ${declared} nodos pero contiene ${headings} hitos`);
  }
}

for (const category of new Set(graph.nodes.map((node) => node.cat))) {
  if (!narrativeCategories.has(category)) {
    errors.push(`narrativas: falta una narrativa para la categoría ${category}`);
  }
}

const editorialCategories = editorialTables.sections.map((section) => section.category);
if (new Set(editorialCategories).size !== editorialCategories.length) {
  errors.push('data/editorial-tables.json: hay categorías repetidas');
}
for (const category of new Set(graph.nodes.map((node) => node.cat))) {
  if (!editorialCategories.includes(category)) {
    errors.push(`data/editorial-tables.json: falta la categoría ${category}`);
  }
}
if (extraTables.tables.length !== 7) {
  errors.push(`data/extra-tables.json: se esperaban 7 tablas y hay ${extraTables.tables.length}`);
}

const indexPath = 'narrativas/00_INDICE.md';
requireMatch(indexPath, new RegExp(`^total_nodos:\\s*${nodeCount}$`, 'm'), `total_nodos debe ser ${nodeCount}`);
requireMatch(indexPath, new RegExp(`^total_aristas:\\s*${edgeCount}$`, 'm'), `total_aristas debe ser ${edgeCount}`);

const htmlPath = 'historia-computacion-hitos.html';
const html = read(htmlPath);
const template = read('src/historia-computacion.template.html');
if (/<table\b/i.test(template)) {
  errors.push('src/historia-computacion.template.html: aún contiene tablas inline');
}
if (!html.includes('<!-- ARCHIVO GENERADO:')) {
  errors.push(`${htmlPath}: falta el aviso de archivo generado`);
}

const bibliographyIds = bibliographyEntries.map((entry) => entry.id);
const uniqueBibliographyIds = new Set(bibliographyIds);
if (bibliographyIds.length !== uniqueBibliographyIds.size) {
  errors.push('data/bibliography.json: hay IDs bibliográficos duplicados');
}

const sourceStart = html.indexOf('<details class="section" id="sec-fuentes">');
const sourceEnd = html.indexOf('</details>', sourceStart);
if (sourceStart === -1 || sourceEnd === -1) {
  errors.push(`${htmlPath}: no se encontró la sección de fuentes`);
} else {
  const sourceSection = html.slice(sourceStart, sourceEnd);
  const rows = [...sourceSection.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((match) => match[1]);
  const unique = new Set(rows);
  const declaredSummary = Number(sourceSection.match(/Fuentes y bibliografía completa · (\d+) referencias/)?.[1]);
  const declaredIntro = Number(sourceSection.match(/<strong>Total:<\/strong>\s*(\d+) entradas únicas/)?.[1]);
  if (rows.length !== unique.size) errors.push(`${htmlPath}: hay IDs bibliográficos duplicados`);
  if (declaredSummary !== referenceCount) {
    errors.push(`${htmlPath}: el resumen declara ${declaredSummary}, pero la fuente canónica contiene ${referenceCount} referencias`);
  }
  if (declaredIntro !== referenceCount) {
    errors.push(`${htmlPath}: la introducción declara ${declaredIntro}, pero la fuente canónica contiene ${referenceCount} referencias`);
  }
  if (rows.join('\n') !== bibliographyIds.join('\n')) {
    errors.push(`${htmlPath}: la bibliografía renderizada no coincide con data/bibliography.json`);
  }
}

const renderedNodeIds = [...html.matchAll(/<tr data-node-id="([^"]+)">/g)].map((match) => match[1]);
if (renderedNodeIds.length !== nodeCount || new Set(renderedNodeIds).size !== nodeCount) {
  errors.push(`${htmlPath}: las tablas principales no representan exactamente los ${nodeCount} nodos`);
}
for (const node of graph.nodes) {
  if (!renderedNodeIds.includes(node.id)) errors.push(`${htmlPath}: falta el nodo ${node.id} en las tablas principales`);
}

const currentCountChecks = [
  ['README.md', new RegExp(`\\*\\*${nodeCount} hitos documentados\\*\\*`), 'recuento actual de nodos desactualizado'],
  ['README.md', new RegExp(`\\*\\*${edgeCount} relaciones tipificadas\\*\\*`), 'recuento actual de relaciones desactualizado'],
  ['historia-computacion-hitos.md', new RegExp(`\\*\\*${nodeCount} hitos documentados\\*\\*`), 'recuento actual de nodos desactualizado'],
  ['historia-computacion-hitos.md', new RegExp(`\\*\\*${edgeCount} relaciones tipificadas\\*\\*`), 'recuento actual de relaciones desactualizado'],
  ['libro/proposal-libro-hilo-invisible-ia-20260428.md', new RegExp(`${nodeCount} hitos documentados`), 'recuento editorial de nodos desactualizado'],
  ['libro/proposal-libro-hilo-invisible-ia-20260428.md', new RegExp(`${edgeCount} relaciones tipificadas`), 'recuento editorial de relaciones desactualizado'],
  ['libro/onepager-libro-hilo-invisible-ia-20260428.md', new RegExp(`${nodeCount} hitos`), 'recuento del one-pager desactualizado'],
  ['libro/onepager-libro-hilo-invisible-ia-20260428.md', new RegExp(`${edgeCount} relaciones tipificadas`), 'recuento del one-pager desactualizado'],
];

for (const [relativePath, pattern, description] of currentCountChecks) {
  requireMatch(relativePath, pattern, description);
}

if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.error(`\n${errors.length} inconsistencia(s) de contenido.`);
  process.exit(1);
}

console.log(
  `OK: ${nodeCount} nodos · ${edgeCount} relaciones · ${referenceCount} referencias · tablas y narrativas coherentes`,
);
