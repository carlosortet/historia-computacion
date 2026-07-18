#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const htmlPath = path.join(rootDir, 'historia-computacion-hitos.html');
const graphPath = path.join(rootDir, 'data', 'graph.json');

const START_MARKER = '// === BEGIN GENERATED GRAPH DATA ===';
const END_MARKER = '// === END GENERATED GRAPH DATA ===';
const EDGE_TYPES = new Set(['causal', 'enables', 'continues', 'parallel', 'bridges']);
const CATEGORIES = new Set([
  'LOG', 'ALG', 'ARQ', 'ELE', 'SOF', 'POO', 'PC', 'ROBOT',
  'NET', 'DATA', 'IA', 'GPU', 'CUA', 'SUP', 'SIM',
]);

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exitCode = 1;
}

function initializeGraph() {
  if (fs.existsSync(graphPath)) return;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const start = html.indexOf('const NODES =');
  const end = html.indexOf('// ================== LAYOUT', start);
  if (start === -1 || end === -1) throw new Error('No se encontró el bloque NODES/EDGES');
  const dataBlock = html.slice(start, end);
  const { nodes, edges } = Function(
    `"use strict"; ${dataBlock}; return { nodes: NODES, edges: EDGES };`,
  )();
  fs.writeFileSync(graphPath, `${JSON.stringify({ nodes, edges }, null, 2)}\n`);
  console.log(`Inicializado ${path.relative(rootDir, graphPath)} desde el HTML existente.`);
}

function validateGraph(graph) {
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
      if (node[field] === undefined || node[field] === null || node[field] === '') {
        errors.push(`${where}: falta ${field}`);
      }
    }
    if (typeof node.id !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(node.id)) {
      errors.push(`${where}: id no estable o inválido (${node.id})`);
    }
    if (ids.has(node.id)) errors.push(`${where}: id duplicado (${node.id})`);
    ids.add(node.id);
    nodeById.set(node.id, node);
    if (!CATEGORIES.has(node.cat)) errors.push(`${where}: categoría desconocida (${node.cat})`);
    if (!Number.isInteger(node.year) || node.year < 1500 || node.year > 2100) {
      errors.push(`${where}: año inválido (${node.year})`);
    }
    const normalizedLabel = String(node.label).trim().toLocaleLowerCase('es');
    if (labels.has(normalizedLabel)) {
      warnings.push(`${where}: etiqueta repetida con ${labels.get(normalizedLabel)} (${node.label})`);
    } else {
      labels.set(normalizedLabel, node.id);
    }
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

  for (const [id, count] of degree) {
    if (count === 0) warnings.push(`nodo huérfano: ${id}`);
  }
  return { errors, warnings };
}

function renderGraphData(graph) {
  return [
    START_MARKER,
    '// Fuente canónica: data/graph.json. No editar este bloque a mano.',
    `const NODES = ${JSON.stringify(graph.nodes, null, 2)};`,
    '',
    `const EDGES = ${JSON.stringify(graph.edges, null, 2)};`,
    END_MARKER,
  ].join('\n');
}

function replaceGraphBlock(html, rendered) {
  const startMarkerIndex = html.indexOf(START_MARKER);
  const endMarkerIndex = html.indexOf(END_MARKER);
  if (startMarkerIndex !== -1 && endMarkerIndex !== -1) {
    const end = endMarkerIndex + END_MARKER.length;
    return `${html.slice(0, startMarkerIndex)}${rendered}${html.slice(end)}`;
  }

  const start = html.indexOf('const NODES =');
  const end = html.indexOf('// ================== LAYOUT', start);
  if (start === -1 || end === -1) throw new Error('No se encontró el bloque NODES/EDGES en el HTML');
  return `${html.slice(0, start)}${rendered}\n\n${html.slice(end)}`;
}

function updateHtmlCounts(html, nodeCount, edgeCount) {
  return html
    .replace(/\b\d+ hitos verificados/g, `${nodeCount} hitos verificados`)
    .replace(/\b\d+ relaciones causales/g, `${edgeCount} relaciones causales`)
    .replace(/Cobertura de los \d+ hitos del grafo/g, `Cobertura de los ${nodeCount} hitos del grafo`);
}

initializeGraph();
const graph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
const { errors, warnings } = validateGraph(graph);
for (const warning of warnings) console.warn(`WARN: ${warning}`);
for (const error of errors) fail(error);
if (errors.length) process.exit(1);

const originalHtml = fs.readFileSync(htmlPath, 'utf8');
let nextHtml = replaceGraphBlock(originalHtml, renderGraphData(graph));
nextHtml = updateHtmlCounts(nextHtml, graph.nodes.length, graph.edges.length);
if (nextHtml !== originalHtml) fs.writeFileSync(htmlPath, nextHtml);

console.log(`OK: ${graph.nodes.length} nodos · ${graph.edges.length} relaciones · ${warnings.length} avisos`);
