#!/usr/bin/env node
// Do the descriptions make an agent pick the right skill for each request, and none for the unrelated ones?
// Sends the descriptions of all skills and the requests of evals/triggers.json to a model through the `claude` CLI, in one call.
// Not part of CI: it needs a signed-in CLI and spends a little of its quota. Run it after changing a description.
// Usage: node scripts/eval-triggers.mjs [model]
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const skills = readdirSync(new URL('../skills', import.meta.url)).sort();
const description = (skill) => read(`skills/${skill}/SKILL.md`).match(/^description: >\n((?: {2}.*\n)+)/m)[1].replace(/\s+/g, ' ').trim();
// Alphabetical, so the order does not give the expected answer away.
const cases = JSON.parse(read('evals/triggers.json')).sort((a, b) => (a.request < b.request ? -1 : 1));

const prompt = `An agent may load one of these skills before it answers:

${skills.map((skill) => `${skill}: ${description(skill)}`).join('\n\n')}

For each numbered request name the one skill the agent should load first, or null when none of them fits.
Answer only with a JSON object from the number to the skill name or null, with every number.

${cases.map(({ request }, i) => `${i + 1}. ${request}`).join('\n')}`;

const answer = execFileSync('claude', ['-p', '--model', process.argv[2] ?? 'haiku', '--tools', ''], { input: prompt, encoding: 'utf8', cwd: tmpdir(), timeout: 180_000 });
const picked = JSON.parse(answer.match(/\{[^{}]*\}/)[0]);
let wrong = 0;
cases.forEach(({ request, skill }, i) => {
  const got = picked[i + 1];
  if (got === skill) return;
  wrong++;
  console.log(`expected ${skill ?? 'none'}, got ${got === undefined ? 'no answer' : got ?? 'none'}: ${request}`);
});
console.log(`${cases.length - wrong}/${cases.length} correct`);
process.exitCode = wrong ? 1 : 0;
