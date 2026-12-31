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
test('ongoing studies can omit dates, but an end date needs a valid start', () => {
  const parse = (dates) =>
    detailsSchema.safeParse({
      education: [{ name: '学習例', ...dates }],
      certifications: [],
      skills: [],
    });
  assert.equal(parse({}).success, true);
  assert.equal(parse({ end: '2025-10' }).success, false);
  assert.equal(parse({ start: '2026-04', end: '2025-10' }).success, false);
});
test('certifications accept an optional expiry month on or after acquisition', () => {
  const parse = (expires) =>
    detailsSchema.safeParse({
      skills: [],
      education: [],
      certifications: [{ ...data.certifications[0], acquired: '2026-05', expires }],
    });
  assert.equal(parse(undefined).success, true);
  assert.equal(parse('2026-05').success, true);
  assert.equal(parse('2027-05').success, true);
  assert.equal(parse('2026-04').success, false);
  assert.equal(parse('2027-13').success, false);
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
test('a prototype can be listed without a public release or demo', () => {
  const project = projectSchema.parse({ ...data.projects[1], status: '試作版' });
  assert.equal(project.status, '試作版');
  assert.equal(project.demo, undefined);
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
