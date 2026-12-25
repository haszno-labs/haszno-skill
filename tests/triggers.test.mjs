import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const cases = JSON.parse(readFileSync(new URL('../evals/triggers.json', import.meta.url), 'utf8'));
const skills = readdirSync(new URL('../skills', import.meta.url));

test('the trigger cases name existing skills, once each request', () => {
  for (const { request, skill } of cases) {
    assert.ok(typeof request === 'string' && request.trim(), JSON.stringify(request));
    assert.ok(skill === null || skills.includes(skill), `${skill}: ${request}`);
  }
  assert.equal(new Set(cases.map(({ request }) => request)).size, cases.length);
});

test('every skill has cases, and so do the unrelated requests', () => {
  for (const skill of [...skills, null]) assert.ok(cases.filter((c) => c.skill === skill).length >= 3, String(skill));
});
