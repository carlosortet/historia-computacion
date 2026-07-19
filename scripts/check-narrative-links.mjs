#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const contentDir = path.resolve(process.argv[2] || path.join(rootDir, 'narrativas'));

const htmlFiles = fs.readdirSync(contentDir)
  .filter((name) => name.endsWith('.html'))
  .sort();

if (!htmlFiles.length) {
  console.error(`ERROR: no se encontraron HTML en ${contentDir}`);
  process.exit(1);
}

const cache = new Map();
const errors = [];

function parseHtml(filePath) {
  if (cache.has(filePath)) return cache.get(filePath);
  const html = fs.readFileSync(filePath, 'utf8');
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  const parsed = { html, ids: new Set(ids), duplicateIds: [...new Set(duplicateIds)] };
  cache.set(filePath, parsed);
  return parsed;
}

function resolveTarget(sourcePath, pathname) {
  const normalTarget = path.resolve(path.dirname(sourcePath), pathname);
  if (fs.existsSync(normalTarget)) return normalTarget;
  if (pathname.startsWith('../')) {
    const repositoryTarget = path.resolve(rootDir, pathname.slice(3));
    if (fs.existsSync(repositoryTarget)) return repositoryTarget;
  }
  return normalTarget;
}

for (const fileName of htmlFiles) {
  const sourcePath = path.join(contentDir, fileName);
  const { html, duplicateIds } = parseHtml(sourcePath);
  for (const id of duplicateIds) errors.push(`${fileName}: id duplicado #${id}`);

  const hrefs = [...html.matchAll(/\bhref=["']([^"']+)["']/gi)].map((match) => match[1]);
  for (const rawHref of hrefs) {
    if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(rawHref)) continue;
    const [rawPathname, rawFragment = ''] = rawHref.split('#', 2);
    const pathname = decodeURIComponent(rawPathname);
    const fragment = decodeURIComponent(rawFragment);
    if (!pathname && !fragment) continue;

    const targetPath = pathname ? resolveTarget(sourcePath, pathname) : sourcePath;
    if (!fs.existsSync(targetPath)) {
      errors.push(`${fileName}: destino inexistente ${rawHref}`);
      continue;
    }
    if (!fragment || path.extname(targetPath).toLowerCase() !== '.html') continue;

    const target = parseHtml(targetPath);
    if (!target.ids.has(fragment)) {
      errors.push(`${fileName}: ancla inexistente ${rawHref}`);
    }
  }
}

if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.error(`\n${errors.length} error(es) en enlaces narrativos.`);
  process.exit(1);
}

console.log(`OK: ${htmlFiles.length} HTML narrativos · enlaces y anclas válidos · ids únicos`);
