// ng-packagr's type bundler drops `/// <reference types>` lines.
// This puts the reference back, so consumers get the browser's LanguageModel types.
// Usage: node tools/add-type-reference.mjs <file.d.ts> <types-package>
import { readFileSync, writeFileSync } from 'node:fs';

const [file, types] = process.argv.slice(2);
const line = `/// <reference types="${types}" />\n`;
const source = readFileSync(file, 'utf8');
if (!source.startsWith(line)) writeFileSync(file, line + source);
