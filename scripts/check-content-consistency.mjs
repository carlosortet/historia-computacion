#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const graph = JSON.parse(fs.readFileSync(path.join(rootDir, 'data', 'graph.json'), 'utf8'));
const nodeCount = graph.nodes.length;
const edgeCount = graph.edges.length;
const errors = [];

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
  const headings = [...content.matchAll(/^###\s+\d{4}/gm)].length;
  if (!declared) errors.push(`narrativas/${fileName}: falta nodos_cubiertos válido`);
  if (declared !== headings) {
    errors.push(`narrativas/${fileName}: declara ${declared} nodos pero contiene ${headings} hitos`);
  }
}

const indexPath = 'narrativas/00_INDICE.md';
requireMatch(indexPath, new RegExp(`^total_nodos:\\s*${nodeCount}$`, 'm'), `total_nodos debe ser ${nodeCount}`);
requireMatch(indexPath, new RegExp(`^total_aristas:\\s*${edgeCount}$`, 'm'), `total_aristas debe ser ${edgeCount}`);

const htmlPath = 'historia-computacion-hitos.html';
const html = read(htmlPath);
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
  if (declaredSummary !== rows.length) {
    errors.push(`${htmlPath}: el resumen declara ${declaredSummary}, pero hay ${rows.length} referencias`);
  }
  if (declaredIntro !== rows.length) {
    errors.push(`${htmlPath}: la introducción declara ${declaredIntro}, pero hay ${rows.length} referencias`);
  }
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
  `OK: ${nodeCount} nodos · ${edgeCount} relaciones · narrativas coherentes · bibliografía sincronizada`,
);
