#!/usr/bin/env node

import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildSite } from './lib/site-builder.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');

try {
  const result = buildSite(rootDir);
  for (const warning of result.warnings) console.warn(`WARN: ${warning}`);
  console.log(
    `OK: ${result.graph.nodes.length} nodos · ${result.graph.edges.length} relaciones · `
    + `${result.referenceCount} referencias · HTML ${result.htmlChanged ? 'regenerado' : 'sin cambios'}`,
  );
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
}
