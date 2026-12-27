import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';

const base = new URL('https://kamiyamagical.github.io/');
const html = readFileSync('dist/index.html', 'utf8');
const ids = new Set();
const refs = [];
const errors = [];
function inspect(node) {
  for (const { name, value } of node.attrs ?? []) {
    if (name === 'id') {
      if (ids.has(value)) errors.push('Duplicate id: ' + value);
      ids.add(value);
    }
    if (name === 'href' || name === 'src') refs.push(value);
  }
  for (const child of node.childNodes ?? []) inspect(child);
}
inspect(parse(html));
for (const value of refs) {
  if (!value || value === '#') {
    errors.push('Empty link');
    continue;
  }
  const url = new URL(value, base);
  if (url.protocol !== 'https:' || url.username || url.password)
    errors.push('Unsafe URL scheme or credentials');
  if (url.origin !== base.origin) continue;
  const path = decodeURIComponent(url.pathname);
  if (path === '/' || path === '/index.html') {
    if (url.hash && !ids.has(decodeURIComponent(url.hash.slice(1))))
      errors.push('Missing anchor: ' + url.hash);
  } else if (
    path.split('/').includes('..') ||
    !statSync(join('dist', path), { throwIfNoEntry: false })?.isFile()
  ) {
    errors.push('Missing local asset: ' + path);
  }
}
if (/サンプル表示|Echo Notes|Queue Lens|サンプル認定機関|tests\/fixtures/.test(html))
  errors.push('Sample data in production HTML');
if (process.argv.includes('--release') && !ids.has('experience') && !ids.has('projects'))
  errors.push('Add an approved experience or project before release.');
if (errors.length) throw new Error(errors.join('\n'));
console.log('Checked ' + refs.length + ' references and ' + ids.size + ' IDs. No preview content.');
