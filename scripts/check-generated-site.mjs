#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { renderIndex, renderSite } from './lib/site-builder.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');

try {
  const result = renderSite(rootDir);
  const htmlPath = path.join(rootDir, 'historia-computacion-hitos.html');
  const indexPath = path.join(rootDir, 'index.html');
  const currentHtml = fs.readFileSync(htmlPath, 'utf8');
  const currentIndex = fs.readFileSync(indexPath, 'utf8');
  if (currentHtml !== result.html) throw new Error('historia-computacion-hitos.html está desactualizado; ejecute node scripts/build-site.mjs');
  if (currentIndex !== renderIndex(currentIndex, result.graph.nodes.length)) throw new Error('index.html contiene un recuento desactualizado');
  console.log(`OK: salida reproducible · ${result.graph.nodes.length} nodos · ${result.referenceCount} referencias`);
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
}
