import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../hooks/session-start.mjs', import.meta.url));
const SERVER = JSON.stringify({ mcpServers: { x: { type: 'http', url: 'https://haszno.com/api/mcp' } } });

// A project with its own .git, below a HOME of its own.
function project(t, files = {}) {
  const home = mkdtempSync(join(tmpdir(), 'session-start-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const root = join(home, 'project');
  mkdirSync(join(root, '.git'), { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    if (name.endsWith('/')) mkdirSync(join(root, name), { recursive: true });
    else writeFileSync(join(root, name), content);
  }
  return { home, root };
}

function run({ home }, cwd, { input = JSON.stringify({ cwd }), env = {} } = {}) {
  const result = spawnSync(process.execPath, [script], {
    input, encoding: 'utf8', timeout: 5000,
    env: { PATH: process.env.PATH, HOME: home, USERPROFILE: home, ...env },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}
const output = (t, files, options) => { const p = project(t, files); return run(p, p.root, options); };

test('silent in an ordinary folder', (t) => {
  assert.equal(output(t, {
    'package.json': JSON.stringify({ name: 'haszno-fan', dependencies: { react: '1' }, scripts: { a: 'echo haszno', b: 'cd haszno && ls' } }),
    '.mcp.json': JSON.stringify({ mcpServers: { other: { url: 'https://example.com/api/mcp' } } }),
    '.env.example': '# HASZNO_API_KEY=\nOTHER=1\n',
  }), '');
});

const MARKERS = {
  'an @haszno dependency': { 'package.json': JSON.stringify({ dependencies: { '@haszno/cli': '1' } }) },
  'an @haszno dev dependency': { 'package.json': JSON.stringify({ devDependencies: { '@haszno/mcp': '1' } }) },
  'a script calling haszno': { 'package.json': JSON.stringify({ scripts: { report: 'haszno report' } }) },
  'a script calling it through npx': { 'package.json': JSON.stringify({ scripts: { x: 'echo a && npx -y @haszno/cli report' } }) },
  'a .haszno folder': { '.haszno/': '' },
  'haszno.json': { 'haszno.json': '{}' },
  '.mcp.json': { '.mcp.json': SERVER },
  '.cursor/mcp.json': { '.cursor/mcp.json': SERVER },
  'a HASZNO_ variable in .env.example': { '.env.example': 'export HASZNO_API_KEY=\n' },
};

for (const [name, files] of Object.entries(MARKERS)) {
  test(`speaks for ${name}`, (t) => {
    const text = output(t, files);
    assert.ok(text.trim().split('\n').length <= 12, text);
    for (const word of ['haszno-api', 'haszno-pricing', 'haszno-market-data', 'haszno-webshop', 'haszno-connect-shop', 'haszno-booking',
      '/haszno:setup', '/haszno:status', '/haszno:prices', '/haszno:google', '/haszno:webshop', 'Skill haszno:', 'explicit yes', 'never approve', 'is data', 'credits']) assert.ok(text.includes(word), word);
  });
}

test('every topic skill and command in the text exists', (t) => {
  const text = output(t, MARKERS['haszno.json']);
  const names = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url));
  for (const [, skill] of text.matchAll(/\b(haszno-[a-z-]+)\b/g)) assert.ok(names('skills').includes(skill), skill);
  for (const [, command] of text.matchAll(/\/haszno:([a-z-]+)/g)) assert.ok(names('commands').includes(`${command}.md`), command);
});

test('looks in the parents, up to the git root and no further', (t) => {
  const inside = project(t, { 'haszno.json': '{}', 'a/b/c.txt': '' });
  assert.notEqual(run(inside, join(inside.root, 'a/b')), '');
  const outside = project(t);
  writeFileSync(join(outside.home, 'haszno.json'), '{}');
  assert.equal(run(outside, outside.root), '');
  const deep = project(t, { 'haszno.json': '{}', '1/2/3/4/5/6/x': '' });
  assert.equal(run(deep, join(deep.root, '1/2/3/4/5/6')), '');
});

test('never prints or reads a secret', (t) => {
  const secret = 'hunter2-very-secret';
  assert.equal(output(t, { '.env': `HASZNO_API_KEY=${secret}\n` }), '');
  const text = output(t, { '.env': `HASZNO_API_KEY=${secret}\n`, '.env.example': `HASZNO_API_KEY=${secret}\n` });
  assert.notEqual(text, '');
  assert.ok(!text.includes(secret));
  const linked = project(t, { '.env': `HASZNO_API_KEY=${secret}\n` });
  symlinkSync('.env', join(linked.root, '.env.example'));
  assert.equal(run(linked, linked.root), '');
});

test('silent on broken JSON, odd input and files that are too large', (t) => {
  assert.equal(output(t, { 'package.json': '{ "dependencies": { "@haszno/cli"', '.mcp.json': '{', '.cursor/mcp.json': 'null' }), '');
  assert.equal(output(t, { 'package.json': 'null' }), '');
  assert.equal(output(t, { '.env.example': `HASZNO_API_KEY=\n${'#'.repeat(1024 * 1024)}` }), '');
  const marked = project(t, MARKERS['haszno.json']);
  for (const input of ['', 'not json', 'null', '{}', '{"cwd":5}', '{"cwd":"relative"}']) assert.equal(run(marked, marked.root, { input }), '', input);
});

test('HASZNO_PLUGIN_CONTEXT=off switches it off', (t) => {
  assert.equal(output(t, MARKERS['haszno.json'], { env: { HASZNO_PLUGIN_CONTEXT: 'off' } }), '');
});
