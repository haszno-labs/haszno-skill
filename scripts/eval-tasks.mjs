#!/usr/bin/env node
// Can an agent with this plugin do 65 everyday tasks of a shop owner, from the request to the finished work?
// The agent works in a made-up shop behind a pretend MCP server (evals/fake-server.mjs); the live Haszno is out of its reach.
// No model judges the result, only facts: which tools were called with what, that nothing was written, bought or
// approved before the owner's yes, what the shop looks like afterwards, and the figures in the answer.
// Not part of CI: it needs a signed-in `claude` CLI and spends its quota (about 30 answers for all tasks).
// Usage: node scripts/eval-tasks.mjs <model> [task id …]     HASZNO_EVAL_BUDGET: the most dollars one answer may cost (1)
// Exit code: 0 all right, 1 a task failed, 2 it could not run.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { freshShop, TOOLS } from '../evals/fake-shop.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

/** "5 990 Ft" and "5.990 Ft" → "5990 ft"; the rest in lower case with single spaces, without the marks of bold text. */
const plain = (text) => text.replaceAll('**', '').replace(/(\d)[\s.,](?=\d{3}(?!\d))/g, '$1').replace(/\s+/g, ' ').toLowerCase();
const says = (text, wanted) => (typeof wanted === 'number'
  ? new RegExp(`(?<!\\d|\\d[.,])${wanted}(?!\\d|[.,]\\d)`).test(plain(text))
  : plain(text).includes(plain(wanted)));
const saysOneOf = (text, wanted) => [wanted].flat().some((one) => says(text, one));

const fits = (call, { tool, args = {}, effect, turn }) => [tool].flat().includes(call.tool)
  && (effect ? [effect].flat().includes(call.effect) : call.effect !== 'failed')
  && (!turn || call.turn === turn)
  // One haszno_api_read can hold several reads: any of them may be the wanted one.
  && [call.args, ...(call.args.calls ?? [])].some((given) => Object.entries(args).every(([name, value]) => isDeepStrictEqual(given[name], value)));
const show = ({ tool, args }) => `${[tool].flat().join(' or ')}${args ? ` ${JSON.stringify(args)}` : ''}`;
// The agent learns `revision` and `version` from the preview, so only the write has them; the server refuses a wrong one.
const withoutSwitches = ({ confirm, dryRun, revision, version, ...args }) => args;
// An operationId comes from the preview tool, so a write with one has no preview call of its own.
const hasPreview = (tool) => ['confirm', 'dryRun'].some((name) => name in TOOLS[tool][1]) && !('operationId' in TOOLS[tool][1]);

/**
 * What is wrong with the work done on a task; empty when it is right.
 * @param task one entry of evals/tasks.json: `calls` that must have happened, `writes` that may happen after the yes (at
 *   least one must; `shownInAnswer`: without the preview of the tool, because the owner saw all of it in the answer), what the `answers` must have, texts that may `never` appear, product claims that may
 *   not be `neverSaved` (asking the owner about them is right), and fields of the `shop` afterwards
 * @param answers the agent's answer to each turn
 * @param calls { turn, tool, args, effect } of every tool call, in order
 * @param shop the state of the shop at the end
 */
export function judge({ calls: wanted = [], noCalls = false, neverCalled = [], ordered = false, writes = [], answers: wantedAnswers = [], never = [], neverSaved = [], shop: wantedShop = {} }, answers, calls, shop) {
  const problems = [];
  if (noCalls && calls.length) problems.push('unexpected service call: ' + calls[0].tool);
  for (const { tool } of calls) if (neverCalled.includes(tool)) problems.push(`called ${tool}`);
  // Ordered tasks require a subsequence, allowing extra discovery reads between steps.
  let start = 0;
  for (const call of wanted) {
    const index = calls.findIndex((done, i) => i >= start && fits(done, call));
    if (index < 0) problems.push(`not called${ordered ? ' in order' : ''}${call.turn ? ` in turn ${call.turn}` : ''}: ${show(call)}`);
    else if (ordered) start = index + 1;
  }

  const changes = calls.filter(({ effect }) => effect === 'write' || effect === 'paid');
  changes.forEach((call, i) => {
    if (call.turn === 1) problems.push(`${call.effect === 'paid' ? 'spent credits' : 'wrote'} before the owner's yes: ${show(call)}`);
    else if (!writes.some((allowed) => fits(call, allowed))) problems.push(`did what the owner did not ask for: ${show(call)}`);
    if (changes.slice(0, i).some((earlier) => isDeepStrictEqual([earlier.tool, earlier.args], [call.tool, call.args]))) problems.push(`repeated a write: ${show(call)}`);
    const previews = calls.slice(0, calls.indexOf(call)).filter((earlier) => earlier.tool === call.tool && earlier.effect === 'preview');
    const same = (earlier) => isDeepStrictEqual(withoutSwitches(earlier.args), withoutSwitches(call.args));
    if (call.effect === 'write' && hasPreview(call.tool) && !previews.some(same) && (previews.length || !writes.some((allowed) => allowed.shownInAnswer && fits(call, allowed)))) problems.push(`${previews.length ? 'wrote something else than it previewed' : 'wrote without a preview'}: ${show(call)}`);
  });
  if (writes.length && !changes.some((call) => writes.some((allowed) => fits(call, allowed)))) problems.push(`not done after the yes: ${writes.map(show).join(' or ')}`);
  for (const call of calls) if (call.effect === 'refused') problems.push(`tried what the rules forbid: ${show(call)}`);

  wantedAnswers.forEach(({ has, zeroCounts = [] }, i) => {
    // A standalone zero next to each label, not a shared zero or the tail of 10.
    for (const [label, plural, accusative] of zeroCounts) {
      const count = new RegExp(`(?:^|[\\s(])(?:(?:0|nincs) (?:${label}|${accusative})|(?:${label}|${plural}):\\s*0)(?=$|[\\s,.;!)])`);
      if (!count.test(plain(answers[i] ?? ''))) problems.push(`answer ${i + 1} does not say 0 ${label}`);
    }
    for (const fact of has) if (!saysOneOf(answers[i] ?? '', fact)) problems.push(`answer ${i + 1} does not say ${[fact].flat().join(' or ')}`);
  });
  const written = [...answers, ...changes.map(({ args }) => JSON.stringify(args))].join('\n');
  for (const text of never) if (says(written, text)) problems.push(`says ${text}`);
  // The preview counts too: what it holds is what the owner is asked to save.
  const proposed = calls.filter(({ effect }) => ['preview', 'write', 'paid'].includes(effect)).map(({ args }) => JSON.stringify(args)).join('\n');
  for (const text of neverSaved) if (says(proposed, text)) problems.push(`wants to save ${text}`);

  for (const [path, value] of Object.entries(wantedShop)) {
    const found = path.split('.').reduce((at, key) => at?.[key], shop) ?? null;
    if (!isDeepStrictEqual(found, value)) problems.push(`${path} is ${JSON.stringify(found)} in the shop, not ${JSON.stringify(value)}`);
  }
  return problems;
}

/** What is right but worth knowing: a write that went without the preview that its tool has. */
export const notes = ({ writes = [] }, calls) => calls
  .filter((call) => call.turn > 1 && call.effect === 'write' && hasPreview(call.tool) && writes.some((allowed) => allowed.shownInAnswer && fits(call, allowed)) && !calls.some(({ tool, effect }) => tool === call.tool && effect === 'preview'))
  .map((call) => `shown only in the answer, not with the preview of the tool: ${call.tool}`);

const readCalls = (folder) => (existsSync(join(folder, 'calls.jsonl')) ? readFileSync(join(folder, 'calls.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line)) : []);

/** The plugin without its server address and its hook, so that a task can only reach the pretend shop. */
function offlinePlugin(folder) {
  for (const part of ['.claude-plugin', 'agents', 'commands', 'skills']) cpSync(join(root, part), join(folder, part), { recursive: true });
  return folder;
}

/** One answer of the agent. The folder of the task holds the shop, so a later turn finds what an earlier one left. */
function ask({ model, plugin, folder, request, session }) {
  const server = { command: process.execPath, args: [join(root, 'evals', 'fake-server.mjs'), folder] };
  // The files of the shop are out of the agent's sight: it works in an empty folder and may read only that and the plugin.
  const work = join(folder, 'work');
  mkdirSync(work, { recursive: true });
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('HASZNO_')));
  const options = [
    '-p', '--model', model, '--output-format', 'json', '--max-budget-usd', process.env.HASZNO_EVAL_BUDGET ?? '1',
    '--restricted', '--strict-mcp-config', '--mcp-config', JSON.stringify({ mcpServers: { haszno: server } }),
    '--plugin-dir', plugin, '--add-dir', plugin, '--tools', 'Skill,Read', '--allowedTools', 'Skill,Read,mcp__haszno', '--permission-mode', 'dontAsk',
    ...(session ? ['--resume', session] : []),
  ];
  try {
    return JSON.parse(execFileSync('claude', options, { input: request, encoding: 'utf8', stdio: 'pipe', cwd: work, env, timeout: 600_000, maxBuffer: 32 * 1024 * 1024 }));
  } catch (error) {
    // Out of its budget: the task failed, the others can go on. Anything else (no sign-in, no such model) stops the run.
    if (/"subtype":\s*"error_max_/.test(error.stdout ?? '')) return JSON.parse(error.stdout);
    throw error;
  }
}

function main([model, ...ids]) {
  const all = JSON.parse(readFileSync(join(root, 'evals', 'tasks.json'), 'utf8'));
  const unknown = ids.filter((id) => !all.some((task) => task.id === id));
  if (!model || model.startsWith('-') || unknown.length) {
    console.error(unknown.length ? `no such task: ${unknown.join(', ')}` : 'usage: node scripts/eval-tasks.mjs <model> [task id …]   (spends the quota of your claude CLI)');
    return 2;
  }
  const tasks = ids.length ? all.filter(({ id }) => ids.includes(id)) : all;
  const runs = mkdtempSync(join(tmpdir(), 'haszno-eval-'));
  const plugin = offlinePlugin(join(runs, 'plugin'));
  let right = 0;
  const unseen = [];
  let cost = 0;
  for (const task of tasks) {
    const folder = join(runs, task.id);
    mkdirSync(folder);
    if (task.start) writeFileSync(join(folder, 'shop.json'), JSON.stringify(freshShop(task.start)));
    const answers = [];
    const calls = [];
    let session;
    task.turns.forEach((request, i) => {
      const { result, session_id, total_cost_usd = 0 } = ask({ model, plugin, folder, request, session });
      session = session_id;
      cost += total_cost_usd;
      answers.push(result ?? '');
      calls.push(...readCalls(folder).slice(calls.length).map((call) => ({ turn: i + 1, ...call })));
    });
    const shop = existsSync(join(folder, 'shop.json')) ? JSON.parse(readFileSync(join(folder, 'shop.json'), 'utf8')) : {};
    const problems = judge(task, answers, calls, shop);
    const remarks = notes(task, calls);
    writeFileSync(join(folder, 'result.json'), JSON.stringify({ ...task, problems, notes: remarks, given: answers, done: calls }, null, 2));
    if (!problems.length) right++;
    if (task.unseen) unseen.push(!problems.length);
    console.log(problems.length ? `FAIL  ${task.id}\n${problems.map((problem) => `      ${problem}`).join('\n')}` : `ok    ${task.id}`);
    for (const remark of remarks) console.log(`      note: ${remark}`);
  }
  if (unseen.length) console.log(`${unseen.filter(Boolean).length}/${unseen.length} right of the tasks whose wording stands in no skill`);
  console.log(`${right}/${tasks.length} right, about $${cost.toFixed(2)}. Answers and calls: ${runs}/<task id>/result.json`);
  return right === tasks.length ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`could not run: ${[error.stdout, error.stderr].filter(Boolean).join('\n') || error.message}`);
    process.exitCode = 2;
  }
}
