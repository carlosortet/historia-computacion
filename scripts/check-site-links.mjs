#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const entryFiles = ['index.html', 'historia-computacion-hitos.html'];
const errors = [];
const cache = new Map();

function parseHtml(filePath) {
  if (cache.has(filePath)) return cache.get(filePath);
  const html = fs.readFileSync(filePath, 'utf8');
  const ids = [...html.matchAll(/<[^>]+\sid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  const parsed = { html, ids: new Set(ids), duplicateIds: [...new Set(duplicateIds)] };
  cache.set(filePath, parsed);
  return parsed;
}

for (const relativePath of entryFiles) {
  const sourcePath = path.join(rootDir, relativePath);
  const { html, duplicateIds } = parseHtml(sourcePath);
  for (const id of duplicateIds) errors.push(`${relativePath}: id duplicado #${id}`);
  const hrefs = [...html.matchAll(/\bhref=["']([^"']+)["']/gi)].map((match) => match[1]);
  for (const rawHref of hrefs) {
    if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(rawHref)) continue;
    const [rawPathname, rawFragment = ''] = rawHref.split('#', 2);
    const pathname = decodeURIComponent(rawPathname);
    const fragment = decodeURIComponent(rawFragment);
    if (!pathname && !fragment) continue;
    const targetPath = pathname ? path.resolve(path.dirname(sourcePath), pathname) : sourcePath;
    if (!fs.existsSync(targetPath)) {
      errors.push(`${relativePath}: destino inexistente ${rawHref}`);
      continue;
    }
    if (!fragment || path.extname(targetPath).toLowerCase() !== '.html') continue;
    if (!parseHtml(targetPath).ids.has(fragment)) errors.push(`${relativePath}: ancla inexistente ${rawHref}`);
  }
}

if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.error(`\n${errors.length} error(es) en la página pública.`);
  process.exit(1);
}

console.log(`OK: ${entryFiles.length} entradas públicas · enlaces locales, anclas e ids válidos`);
