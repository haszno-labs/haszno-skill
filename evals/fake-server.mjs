#!/usr/bin/env node
// A pretend Haszno MCP server over stdio for evals/tasks.json: a made-up shop, no network, no account.
// Usage: node evals/fake-server.mjs <folder>
//   <folder>/shop.json    the state of the shop, read at the start and saved after every call (created when missing)
//   <folder>/calls.jsonl  one line per tool call: { tool, args, effect }
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { freshShop, INSTRUCTIONS, TOOLS } from './fake-shop.mjs';

const [folder] = process.argv.slice(2);
if (!folder) {
  console.error('usage: node evals/fake-server.mjs <folder>');
  process.exit(2);
}
const shopFile = join(folder, 'shop.json');
const shop = existsSync(shopFile) ? JSON.parse(readFileSync(shopFile, 'utf8')) : freshShop();

/** "action|other? What to do" → { kind: 'string', values, optional, description }; see TOOLS. */
function parameter(text) {
  const [type, ...words] = text.split(' ');
  const name = type.replace('?', '');
  return { kind: name.includes('|') ? 'string' : name, values: name.includes('|') ? name.split('|') : undefined, optional: type.endsWith('?'), description: words.join(' ') || undefined };
}
const FITS = {
  any: () => true,
  integer: Number.isInteger,
  array: Array.isArray,
  object: (value) => value !== null && typeof value === 'object' && !Array.isArray(value),
};
const inputSchema = (parameters) => {
  const all = Object.entries(parameters).map(([name, text]) => [name, parameter(text)]);
  return {
    type: 'object',
    properties: Object.fromEntries(all.map(([name, { kind, values, description }]) => [name, { ...(kind !== 'any' && { type: kind }), ...(kind === 'array' && { items: {} }), ...(values && { enum: values }), ...(description && { description }) }])),
    required: all.filter(([, { optional }]) => !optional).map(([name]) => name),
    additionalProperties: false,
  };
};

/** Why these arguments do not fit the tool, or undefined. */
function misfit(parameters, args) {
  for (const [name, text] of Object.entries(parameters)) {
    const { kind, values, optional } = parameter(text);
    if (args[name] === undefined || args[name] === null) {
      if (!optional) return `${name} is missing`;
    } else if (!(FITS[kind]?.(args[name]) ?? typeof args[name] === kind)) return `${name} must be ${kind}`;
    else if (values && !values.includes(args[name])) return `${name} must be one of ${values.join(', ')}`;
  }
  const unknown = Object.keys(args).find((name) => !(name in parameters));
  return unknown && `unknown parameter ${unknown}`;
}

function call(tool, args) {
  const known = Object.hasOwn(TOOLS, tool) ? TOOLS[tool] : undefined;
  const wrong = known ? misfit(known[1], args) : `no such tool: ${tool}`;
  const { answer, isError, effect } = wrong ? { answer: { error: `Invalid call: ${wrong}` }, isError: true, effect: 'failed' } : known[2](args, shop);
  appendFileSync(join(folder, 'calls.jsonl'), `${JSON.stringify({ tool, args, effect })}\n`);
  writeFileSync(shopFile, JSON.stringify(shop));
  return { content: [{ type: 'text', text: typeof answer === 'string' ? answer : JSON.stringify(answer) }], ...(isError && { isError }) };
}

const METHODS = {
  initialize: ({ protocolVersion }) => ({ protocolVersion: protocolVersion ?? '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'haszno', version: '0' }, instructions: INSTRUCTIONS }),
  ping: () => ({}),
  'tools/list': () => ({ tools: Object.entries(TOOLS).map(([name, [description, parameters]]) => ({ name, description, inputSchema: inputSchema(parameters) })) }),
  'tools/call': ({ name, arguments: args }) => call(name, args ?? {}),
};

createInterface({ input: process.stdin }).on('line', (line) => {
  let message;
  try { message = JSON.parse(line); } catch { return; }
  if (message?.id === undefined || !message.method) return; // a notification needs no answer
  const run = Object.hasOwn(METHODS, message.method) ? METHODS[message.method] : undefined;
  const body = run ? { result: run(message.params ?? {}) } : { error: { code: -32601, message: `Method not found: ${message.method}` } };
  process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: message.id, ...body })}\n`);
});
