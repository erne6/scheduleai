import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const ignoredDirectories = new Set(['.git', 'node_modules']);
const checkedFiles = [];

function collectJavaScriptFiles(directory) {
  for (const entry of readdirSync(directory)) {
    if (ignoredDirectories.has(entry)) continue;

    const path = join(directory, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      collectJavaScriptFiles(path);
    } else if (entry.endsWith('.js') || entry.endsWith('.mjs')) {
      checkedFiles.push(path);
    }
  }
}

collectJavaScriptFiles(root);

for (const file of checkedFiles) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax check passed for ${checkedFiles.length} JavaScript files.`);
