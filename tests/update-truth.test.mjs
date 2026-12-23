import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/update-truth.mjs', import.meta.url));

// Runs the updater against stub packages; apiHelp is the "Commands:" block of `haszno api --help`.
function update(t, apiHelp) {
  const root = mkdtempSync(join(tmpdir(), 'update-truth-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const stub = (name, version, source) => {
    mkdirSync(join(root, name));
    writeFileSync(join(root, name, 'package.json'), JSON.stringify({ version, bin: { [name]: 'main.cjs' } }));
    writeFileSync(join(root, name, 'main.cjs'), source);
    return join(root, name);
  };
  const commands = [{ name: 'login' }, { name: 'draw|canvas' }, { name: 'api', aliases: ['raw'], hasSubcommands: true }];
  const cli = stub('cli', '1.2.3', `console.log(process.argv[2] === 'help'
    ? ${JSON.stringify(JSON.stringify({ commands }))} : ${JSON.stringify(apiHelp)})`);
  const mcp = stub('mcp', '4.5.6', `require('node:readline').createInterface({ input: process.stdin }).on('line', (line) => {
    const { id, method, params } = JSON.parse(line);
    const result = method === 'initialize' ? {} : params?.cursor ? { tools: [{ name: 'haszno_a' }] }
      : { tools: [{ name: 'haszno_b' }], nextCursor: 'next' };
    if (id) console.log(JSON.stringify({ jsonrpc: '2.0', id, result }));
  })`);
  const file = join(root, 'truth.json');
  const before = JSON.stringify({ hostedOnlyTools: ['haszno_hosted'] });
  writeFileSync(file, before);
  const env = { ...process.env, HASZNO_CLI_DIR: cli, HASZNO_MCP_DIR: mcp };
  const { status } = spawnSync(process.execPath, [script, file], { env, encoding: 'utf8' });
  return { status, before, after: readFileSync(file, 'utf8') };
}

test('reads aliases, wrapped descriptions and every page of tools', (t) => {
  const help = 'Usage: haszno api\n\nOptions:\n  -a, --all  All\n  --q <text>  Search\n  -h, --help  Help\n\nCommands:\n  ls [query]      List\n                  wrapped text\n  get|GET <path>  Read\n\nExamples:\n  nope';
  const { status, after } = update(t, help);
  assert.equal(status, 0);
  assert.deepEqual(JSON.parse(after), {
    versions: { cli: '1.2.3', mcp: '4.5.6' },
    cli: ['api get', 'api ls', 'canvas', 'draw', 'login', 'raw get', 'raw ls'],
    // "api" prints the same help for its subcommands: a page with a "Commands:" block is not judged below group level.
    cliOptions: { api: ['--all', '--q'], canvas: ['--all', '--q'], draw: ['--all', '--q'], login: ['--all', '--q'], raw: ['--all', '--q'] },
    localTools: ['haszno_a', 'haszno_b'],
    hostedOnlyTools: ['haszno_hosted'],
  });
});

test('keeps the old file when a command group cannot be read', (t) => {
  const { status, before, after } = update(t, 'Commands:\n\n  ls  List');
  assert.notEqual(status, 0);
  assert.equal(after, before);
});
