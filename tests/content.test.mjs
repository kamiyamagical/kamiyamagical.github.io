import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sampleSchema,
  experienceSchema,
  projectSchema,
  detailsSchema,
  profileSchema,
} from '../src/schema.ts';
import data from './fixtures/preview.json' with { type: 'json' };

test('preview data exercises every optional section', () => {
  const sample = sampleSchema.parse(data);
  for (const key of ['education', 'certifications', 'skills', 'experience', 'projects'])
    assert.ok(sample[key].length);
});
test('all optional sections can be empty', () => {
  detailsSchema.parse({ education: [], certifications: [], skills: [] });
  profileSchema.parse({ name: 'Test', role: 'Test', areas: [], links: [] });
});
test('reject invalid, inverted or unknown fields', () => {
  for (const patch of [
    { start: '2025-13' },
    { end: '2020-01' },
    { role: ' ' },
    { internalNotes: 'test' },
  ])
    assert.equal(experienceSchema.safeParse({ ...data.experience[0], ...patch }).success, false);
});
test('reject unsafe public URLs and unknown statuses', () => {
  for (const patch of [
    { demo: 'javascript:void(0)' },
    { github: 'https://user@example.org/' },
    { status: '計画中' },
    { demo: 'bad' },
  ])
    assert.equal(projectSchema.safeParse({ ...data.projects[0], ...patch }).success, false);
});
test('projects may omit results, screenshots, and links', () => {
  const project = projectSchema.parse(data.projects[1]);
  for (const key of ['result', 'image', 'github', 'demo']) assert.equal(project[key], undefined);
});
test('screenshots require an accessible local image', () => {
  const image = { src: '/images/screen.webp', alt: '操作画面', width: 800, height: 500 };
  const project = data.projects[0];
  projectSchema.parse({ ...project, image });
  for (const patch of [{ alt: '' }, { src: 'https://example.org/screen.png' }, { width: 0 }])
    assert.equal(
      projectSchema.safeParse({ ...project, image: { ...image, ...patch } }).success,
      false,
    );
});
