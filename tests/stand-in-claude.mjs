// Stands in for the `claude` command in tests/eval-tasks.test.mjs: no model, no network. It is called with the same options,
// makes the tool calls of a script on the real pretend server, and gives the script's answer.
// Scripts: tests/stand-in.json, and over it the file named in STAND_IN. Per task one
// { calls: [[tool, arguments], …], answer, outOfBudget? } per turn.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const here = (path) => new URL(path, import.meta.url);
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

// The live Haszno must stay out of reach, however the runner changes.
for (const name of ['-p', '--restricted', '--strict-mcp-config']) assert.ok(args.includes(name), name);
assert.equal(option('--tools'), 'Skill,Read');
const plugin = option('--plugin-dir');
assert.ok(existsSync(join(plugin, 'skills', 'haszno', 'SKILL.md')));
for (const live of ['.mcp.json', 'hooks']) assert.ok(!existsSync(join(plugin, live)), live);
assert.ok(!Object.keys(process.env).some((name) => name.startsWith('HASZNO_')));
const { mcpServers } = JSON.parse(option('--mcp-config'));
assert.deepEqual(Object.keys(mcpServers), ['haszno']);
const { command, args: serverArgs } = mcpServers.haszno;

const request = readFileSync(0, 'utf8');
const resumed = option('--resume');
const task = json(here('../evals/tasks.json')).find(({ id, turns }) => (resumed ? id === resumed : turns[0] === request));
const turn = resumed ? task.turns.indexOf(request) : 0;
const { calls, answer, outOfBudget } = { ...json(here('stand-in.json')), ...(process.env.STAND_IN && json(process.env.STAND_IN)) }[task.id][turn];

const server = spawn(command, serverArgs, { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
let id = 0;
async function send(method, params) {
  server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params })}\n`);
  const message = JSON.parse((await lines.next()).value);
  assert.equal(message.id, id);
  return message.result;
}
await send('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'stand-in', version: '0' } });
server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
for (const [name, toolArguments = {}] of calls) await send('tools/call', { name, arguments: toolArguments });
server.stdin.end();
console.log(JSON.stringify({ ...(outOfBudget ? { subtype: 'error_max_budget_usd' } : { subtype: 'success', result: answer }), session_id: task.id, total_cost_usd: 0 }));
if (outOfBudget) process.exitCode = 1;
