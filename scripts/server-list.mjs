// What the hosted server says about itself: the names of its tools and a fingerprint of each built-in guide.
// The server is the source, this repository follows it. Three places to read it from:
//
//   https://haszno.com/.well-known/mcp-tools.json   (the default of the daily run)
//   a saved copy of that answer (*.json)
//   a checkout of the server repository (guides only, but with their full text)
//
// The answer: { "tools": ["haszno_…"], "guides": { "haszno_blog_skill": "<sha256 of the text>" } }
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const SERVER_LIST_URL = 'https://haszno.com/.well-known/mcp-tools.json';
const TIMEOUT_MS = 15_000;

export const fingerprint = (text) => createHash('sha256').update(text.trim()).digest('hex');

/** The JSON answer, checked. Throws when it is something else, such as the HTML of a "not found" page. */
export async function readServerList(from = SERVER_LIST_URL) {
  let text;
  if (/^https?:\/\//.test(from)) {
    const answer = await fetch(from, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!answer.ok) throw new Error(`${from} answered ${answer.status}`);
    text = await answer.text();
  } else text = readFileSync(from, 'utf8');
  let list;
  try { list = JSON.parse(text); } catch { throw new Error(`${from} is not JSON`); }
  if (!Array.isArray(list?.tools) || !list.tools.length || !list.tools.every((name) => /^haszno_[a-z0-9_]+$/.test(name))) {
    throw new Error(`${from} has no list of tool names`);
  }
  if (list.guides !== undefined && !Object.values(list.guides ?? { none: '' }).every((sha) => /^[0-9a-f]{64}$/.test(sha))) {
    throw new Error(`${from} has a guide without a sha256`);
  }
  return list;
}

export const isCheckout = (from) => statSync(from, { throwIfNoEntry: false })?.isDirectory() ?? false;

/** The text of a guide in a server checkout: a template literal in the TypeScript source, read without running it. */
export function guideText(checkout, { file, name, values = {} }) {
  const source = readFileSync(join(checkout, file), 'utf8');
  const literal = new RegExp(`^(?:export const ${name} =|  ${name}:) \`((?:\\\\[\\s\\S]|[^\`\\\\])*)\``, 'm').exec(source)?.[1];
  if (literal === undefined) throw new Error(`${file}: no text named ${name}`);
  const filled = literal.replace(/(?<!\\)\$\{(\w+)\}/g, (_, constant) => {
    const value = values[constant] && new RegExp(`^export const ${constant} = (\\d+)`, 'm').exec(readFileSync(join(checkout, values[constant]), 'utf8'))?.[1];
    if (!value) throw new Error(`${file}: the value of ${constant} is not known`);
    return value;
  });
  return filled.replace(/\\([\s\S])/g, (escape, char) => {
    if (!'`$\\'.includes(char)) throw new Error(`${file}: unexpected escape ${escape}`);
    return char;
  });
}
