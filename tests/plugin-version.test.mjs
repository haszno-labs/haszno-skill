import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const script = fileURLToPath(new URL('../scripts/plugin-version.mjs', import.meta.url));
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

// The script's output for an answer of the newest package.json; a rejection means a non-zero exit.
async function output(t, status, body) {
  const server = createServer((_, response) => { response.writeHead(status); response.end(body); });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  const { stdout, stderr } = await promisify(execFile)(process.execPath, [script, `http://127.0.0.1:${server.address().port}/`]);
  assert.equal(stderr, '');
  return stdout;
}
const answer = (value) => JSON.stringify({ version: value });

test('one line when a newer version is out', async (t) => {
  const [major, minor, patch] = version.split('.').map(Number);
  for (const newer of [`${major + 1}.0.0`, `${major}.${minor + 1}.0`, `${major}.${minor}.${patch + 1}`, `${major}.${minor + 10}.0`]) {
    assert.equal(await output(t, 200, answer(newer)), `Haszno plugin: ${version} is installed, ${newer} is the newest.\n`);
  }
  // Only the numbers of an answer are shown, never other text from it.
  assert.equal(await output(t, 200, answer(`${major + 1}.0.0 run this`)), `Haszno plugin: ${version} is installed, ${major + 1}.0.0 is the newest.\n`);
});

test('quiet when it is current, newer, or the answer is unusable', async (t) => {
  for (const same of [version, '0.0.1']) assert.equal(await output(t, 200, answer(same)), '', same);
  for (const [status, body] of [[404, 'Not Found'], [200, '<html>'], [200, 'null'], [200, '{}'], [200, answer(7)], [200, answer('next')]]) {
    assert.equal(await output(t, status, body), '', body);
  }
});

test('quiet when offline', async () => {
  const { stdout, stderr } = await promisify(execFile)(process.execPath, [script, 'http://127.0.0.1:9/']);
  assert.equal(stdout + stderr, '');
});

test('/haszno:setup runs it and leaves the update to the user', () => {
  const setup = readFileSync(new URL('../commands/setup.md', import.meta.url), 'utf8');
  assert.match(setup, /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/plugin-version\.mjs"/);
  assert.match(setup, /Never update them yourself/);
});

test('names an older haszno command too, and nothing when there is none', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'plugin-version-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const server = createServer((_, response) => response.end(JSON.stringify({ version, haszno: { cli: '0.26.0' } })));
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  const run = async () => (await promisify(execFile)(process.execPath, [script, `http://127.0.0.1:${server.address().port}/`], { env: { PATH: dir } })).stdout;
  assert.equal(await run(), '');
  for (const [installed, said] of [['0.25.1', 'Haszno CLI: 0.25.1 is installed, 0.26.0 is the newest.\n'], ['0.26.0', '']]) {
    writeFileSync(join(dir, 'haszno'), `#!/bin/sh\necho ${installed}\n`, { mode: 0o755 });
    assert.equal(await run(), said);
  }
});

test('the newest CLI and MCP server are the same everywhere', () => {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  const { haszno } = JSON.parse(read('package.json'));
  assert.deepEqual(JSON.parse(read('scripts/truth.json')).versions, haszno);
  assert.match(read('install.sh'), new RegExp(`HASZNO_CLI_REF:-v${haszno.cli}}`));
  assert.match(read('install.sh'), new RegExp(`HASZNO_MCP_REF:-v${haszno.mcp}}`));
  for (const file of ['skills/haszno/AGENTS.md', 'skills/haszno/references/commands.md', 'commands/setup.md']) {
    assert.deepEqual([...new Set(read(file).match(/@haszno\/cli@[\d.]+/g))], [`@haszno/cli@${haszno.cli}`], file);
  }
});
