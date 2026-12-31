import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, writeFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';

test('build real Markdown, including optional links, ordering and empty sections', (t) => {
  mkdirSync('.local', { recursive: true });
  const root = mkdtempSync('.local/render-');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const name of [
    'astro.config.mjs',
    'package.json',
    'tsconfig.json',
    'src',
    'public',
    'tests/fixtures',
  ]) {
    cpSync(name, join(root, name), { recursive: true, filter: (file) => !file.endsWith('.md') });
  }
  for (const name of ['skills', 'education', 'certifications'])
    writeFileSync(join(root, 'src/data', name + '.json'), '[]');
  for (const [order, name] of [
    [2, 'SecondTest'],
    [1, 'FirstTest'],
  ]) {
    writeFileSync(
      join(root, 'src/content/projects', name + '.md'),
      `---
name: ${name}
order: ${order}
summary: Test
challenge: Task
decision: Implementation
status: 検証中
stack: [Test]
demo: https://example.org/demo
---
**本文テスト**
`,
    );
  }
  writeFileSync(
    join(root, 'src/content/experience/test.md'),
    `---
start: "2024-05"
role: Test role
challenge: Task
approach: Test
---
職務の補足
`,
  );
  execFileSync(process.execPath, [resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: root,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  });
  const html = readFileSync(join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /<strong>本文テスト<\/strong>/);
  assert.match(html, /職務の補足/);
  assert.match(html, /href="https:\/\/example.org\/demo"/);
  assert.ok(
    html.indexOf('FirstTest') >= 0 && html.indexOf('FirstTest') < html.indexOf('SecondTest'),
  );
  assert.doesNotMatch(html, /(id="(skills|education|certifications)"|href="#skills"|サンプル表示)/);
  assert.match(html, /href="#experience"/);
  assert.match(html, /class="primary" href="#projects"/);
  assert.match(html, /<section id="experience"[^>]*>\s*<details open/);
});
