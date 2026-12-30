import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/update-truth.mjs', import.meta.url));

const HELP = 'Usage: haszno api\n\nCommands:\n  ls  List\n';

// Runs the updater against stub packages; apiHelp is the "Commands:" block of `haszno api --help`.
// list: the answer of the hosted server, written to a file; without it the list cannot be read.
function update(t, apiHelp, { list, args = [] } = {}) {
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
      : { tools: [{ name: process.env.HASZNO_API_TOKEN === 'haszno_fixture' ? 'haszno_shop_only' : 'haszno_b' }], nextCursor: 'next' };
    if (id) console.log(JSON.stringify({ jsonrpc: '2.0', id, result }));
  })`);
  const file = join(root, 'truth.json');
  const before = JSON.stringify({ cli: ['login'], localTools: ['haszno_docs_read'], hostedOnlyTools: ['haszno_hosted'] });
  writeFileSync(file, before);
  if (list !== undefined) writeFileSync(join(root, 'list.json'), list);
  const env = { ...process.env, HASZNO_CLI_DIR: cli, HASZNO_MCP_DIR: mcp, HASZNO_TOOL_LIST: join(root, 'list.json') };
  const { status, stdout } = spawnSync(process.execPath, [script, ...args, file], { env, encoding: 'utf8' });
  return { status, stdout, before, after: readFileSync(file, 'utf8') };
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
    localTools: ['haszno_a', 'haszno_b', 'haszno_shop_only'],
    hostedOnlyTools: ['haszno_hosted'],
  });
});

test('keeps the old file when a command group cannot be read', (t) => {
  const { status, before, after } = update(t, 'Commands:\n\n  ls  List');
  assert.notEqual(status, 0);
  assert.equal(after, before);
});

test('takes the hosted tools from the server\'s list, only the ones this skill names', (t) => {
  const list = JSON.stringify({ tools: ['haszno_today', 'haszno_docs_read', 'haszno_not_in_any_page', 'haszno_a'] });
  const { status, after, stdout } = update(t, HELP, { list });
  assert.equal(status, 0);
  assert.deepEqual(JSON.parse(after).hostedOnlyTools, ['haszno_docs_read', 'haszno_today']);
  assert.doesNotMatch(stdout, /warning/);
});

test('--hosted-only leaves the rest alone and drops what the local server has', (t) => {
  const { status, after } = update(t, HELP, { args: ['--hosted-only'], list: JSON.stringify({ tools: ['haszno_today', 'haszno_docs_read'] }) });
  assert.equal(status, 0);
  assert.deepEqual(JSON.parse(after), { cli: ['login'], localTools: ['haszno_docs_read'], hostedOnlyTools: ['haszno_today'] });
});

test('without a usable list the old hosted names stay, with a warning', (t) => {
  for (const list of [undefined, '<!doctype html>', '{"tools":[]}', '{"tools":["rm -rf"]}', '{"name":"Haszno"}']) {
    const { status, after, stdout } = update(t, HELP, { list });
    assert.equal(status, 0, list);
    assert.deepEqual(JSON.parse(after).hostedOnlyTools, ['haszno_hosted'], list);
    assert.match(stdout, /::warning::hostedOnlyTools kept/, list);
    const only = update(t, HELP, { list, args: ['--hosted-only'] });
    assert.notEqual(only.status, 0, list);
    assert.equal(only.after, only.before, list);
  }
});
