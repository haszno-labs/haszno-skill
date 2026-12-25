import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const skills = readdirSync(new URL('../skills', import.meta.url));

test('every skill ends with one short, made-up model answer in Hungarian', () => {
  for (const skill of skills) {
    const text = readFileSync(new URL(`../skills/${skill}/SKILL.md`, import.meta.url), 'utf8');
    const found = [...text.matchAll(/^## (?:Mintaválasz|Model answer)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)];
    assert.equal(found.length, 1, skill);
    const [, section] = found[0];
    // It is loaded with the skill every time, so it stays short.
    assert.ok(section.length <= 550, `${skill}: ${section.length} characters`);
    assert.match(section, /^\n„[^”]+” \((?:kitalált|made-up)/, skill);
    assert.match(section, /^> /m, skill);
    // An example must not teach what the rules forbid.
    assert.doesNotMatch(section, /jóváhagytam|közzétettem|elmentettem|haszno_|first place|első hely/i, skill);
  }
});
