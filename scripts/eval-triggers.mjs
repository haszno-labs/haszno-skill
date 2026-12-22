#!/usr/bin/env node
// Does the skill's description make an agent pick it for the right requests, and only for those?
// Sends the description and the requests of evals/triggers.json to a model through the `claude` CLI, in one call.
// Not part of CI: it needs a signed-in CLI and spends a little of its quota. Run it after changing the description.
// Usage: node scripts/eval-triggers.mjs [model]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { use, skip } = JSON.parse(read('evals/triggers.json'));
const description = read('skills/haszno/SKILL.md').match(/^description: >\n((?: {2}.*\n)+)/m)[1].replace(/\s+/g, ' ').trim();
// Alphabetical, so the order does not give the expected answer away.
const requests = [...use, ...skip].sort();

const prompt = `An agent may load this skill before it answers:
haszno: ${description}

For each numbered request decide whether the agent should load the skill.
Answer only with a JSON array of the numbers of the requests that should load it.

${requests.map((request, i) => `${i + 1}. ${request}`).join('\n')}`;

const answer = execFileSync('claude', ['-p', '--model', process.argv[2] ?? 'haiku', '--tools', ''], { input: prompt, encoding: 'utf8', cwd: tmpdir(), timeout: 120_000 });
const picked = new Set(JSON.parse(answer.match(/\[[\d\s,]*\]/)[0]).map((n) => requests[n - 1]));
const missed = use.filter((request) => !picked.has(request));
const extra = skip.filter((request) => picked.has(request));
for (const request of missed) console.log(`missed: ${request}`);
for (const request of extra) console.log(`should not load: ${request}`);
console.log(`${requests.length - missed.length - extra.length}/${requests.length} correct`);
process.exitCode = missed.length || extra.length ? 1 : 0;
