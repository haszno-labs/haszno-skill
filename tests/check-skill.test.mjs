import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkSkill } from '../scripts/check-skill.mjs';

const truth = {
  cli: ['login', 'signup', 'report', 'products list', 'shop search', 'tokens list', 'tokens revoke'],
  cliOptions: { login: [], 'products list': ['--all', '--q'] },
  localTools: ['haszno_list_orders'],
  hostedOnlyTools: ['haszno_account_whoami'],
};

function fixture(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'check-skill-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), Array.isArray(content) ? content.join('\n') : content);
  }
  return root;
}

const found = (t, files) => checkSkill(fixture(t, files), truth)
  .map(({ file, line, message }) => `${file}:${line}: ${message}`);

test('unknown commands in spans, blocks and headings', (t) => {
  assert.deepEqual(found(t, {
    'skills/x/a.md': [
      'Run `haszno products list-cmd` now.',
      '## haszno catalog products',
      '```bash',
      'haszno --json shop nope --limit 1',
      'X=$(haszno nothing)',
      '```',
      '- item',
      '  ~~~',
      '  haszno tokens list/nope',
      '  ~~~',
    ],
  }), [
    'skills/x/a.md:1: unknown command: haszno products list-cmd',
    'skills/x/a.md:2: unknown command: haszno catalog',
    'skills/x/a.md:4: unknown command: haszno shop nope',
    'skills/x/a.md:5: unknown command: haszno nothing',
    'skills/x/a.md:9: unknown command: haszno tokens nope',
  ]);
});

test('options with "=", and a fence that opens on a list item', (t) => {
  assert.deepEqual(found(t, {
    'skills/x/a.md': ['`haszno --api-url=https://example.invalid nope`', '1. ```bash', '   haszno nothing', '   ```', 'The haszno catalog is prose. [gone](nope.md)'],
  }), [
    'skills/x/a.md:1: unknown command: haszno nope',
    'skills/x/a.md:3: unknown command: haszno nothing',
    'skills/x/a.md:5: broken link: nope.md',
  ]);
});

test('unknown tool names, also in prose', (t) => {
  assert.deepEqual(found(t, {
    'README.hu.md': ['Use haszno_catalog_get_products.', '`mcp__haszno__haszno_nope()`'],
  }), [
    'README.hu.md:1: unknown tool: haszno_catalog_get_products',
    'README.hu.md:2: unknown tool: haszno_nope',
  ]);
});

test('duplicate recipe numbers', (t) => {
  assert.deepEqual(found(t, {
    'skills/x/references/recipes/01-a.md': ['## Recipe 1: a', '```', '## Recipe 2: in code', '```'],
    'skills/x/references/recipes/02-b.md': ['## Recipe 2: b', '## Recipe 1: c'],
  }), ['skills/x/references/recipes/02-b.md:2: duplicate Recipe 1 (first in skills/x/references/recipes/01-a.md:1)']);
});

test('relative links to missing files', (t) => {
  assert.deepEqual(found(t, {
    'skills/x/a.md': ['[ok](b.md) [gone](nope.md#part) ![img](<no image.png>)', '[ref]: ../missing.md'],
    'skills/x/b.md': '',
  }), [
    'skills/x/a.md:1: broken link: nope.md#part',
    'skills/x/a.md:1: broken link: no image.png',
    'skills/x/a.md:2: broken link: ../missing.md',
  ]);
});

test('a correct skill is clean', (t) => {
  assert.deepEqual(found(t, {
    'README.md': ['[skill](skills/x/SKILL.md "title") [top](#top) [web](https://haszno.com) [mail](mailto:a)'],
    'skills/x/SKILL.md': [
      '## Recipe 1 and `haszno products list`',
      '`haszno_list_orders` and `haszno_account_whoami`',
      '| `haszno tokens list\\|revoke` | `haszno shop search kerékpár` |',
      '```bash',
      'haszno login # sign in',
      'haszno --api-url https://example.invalid products list --json | jq length',
      'haszno report --day 2026-01-01; haszno signup [--company]',
      '```',
    ],
  }), []);
});

const falsePositives = {
  'prose outside code': 'The haszno skill and haszno catalog are words here.',
  'the words "haszno skill" in a heading': '## The haszno skill',
  'a group in a heading, followed by prose': '## `haszno shop` commands',
  'command placeholders': '`haszno <group> <cmd>` `haszno shop <cmd>` `haszno shop *` `haszno products …` `haszno [options]`',
  'accented prose in a comment': ['```', '# haszno állás', '```'],
  'other programs naming haszno': '`claude mcp add haszno --scope user -- node x` `cd ~/.config/haszno x` `npm i @haszno/cli x` `haszno.com x`',
  'token prefixes and placeholders': 'haszno_ haszno_… haszno_<43 haszno_adm_ haszno_xxxxxxxx',
  'the session cookie': 'Cookie: haszno_session=abc',
  'wildcard tool names': '`haszno_booking_*` haszno_shop_*',
  'MCP server namespace': 'mcp__haszno__haszno_list_orders',
  'links inside code': ['`[a](nope.md)`', '```', '[b](nope.md)', '```'],
  'link placeholders and site paths': '[a](<file>.md) [b]({url}) [c](/app/javaslatok) ![caption](url)',
};

for (const [name, content] of Object.entries(falsePositives)) {
  test(`no false positive: ${name}`, (t) => {
    assert.deepEqual(found(t, { 'skills/x/a.md': content }), []);
  });
}

test('exit status is 1 on findings and 0 when clean', (t) => {
  const script = fileURLToPath(new URL('../scripts/check-skill.mjs', import.meta.url));
  const run = (content) => {
    const root = fixture(t, { 'README.md': content, 'truth.json': JSON.stringify(truth) });
    return spawnSync(process.execPath, [script, root, join(root, 'truth.json')], { encoding: 'utf8' });
  };
  assert.equal(run('`haszno login`').status, 0);
  const bad = run('`haszno nope`');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /^README\.md:1: unknown command: haszno nope$/m);
});

test('unknown options, also after a line continuation', (t) => {
  assert.deepEqual(found(t, {
    'skills/x/a.md': [
      'Run `haszno products list --all --json` or `haszno products list --limit 5`.',
      '```bash',
      'haszno products list --q "--not-an-option" | jq --raw-output .',
      'haszno --json products list \\',
      '  --all --margin 3',
      'haszno shop search --anything # options unknown: not judged',
      '```',
    ],
  }), [
    'skills/x/a.md:1: unknown option: haszno products list --limit',
    'skills/x/a.md:4: unknown option: haszno products list --margin',
  ]);
});

test('commands and agents are checked too, also tool names with the plugin prefix', (t) => {
  assert.deepEqual(found(t, {
    'commands/a.md': ['---', 'allowed-tools: Bash(haszno login:*), Bash(haszno nope:*), mcp__plugin_haszno_haszno__haszno_list_orders', '---', 'Run `haszno gone`. [x](missing.md)'],
    'agents/b.md': ['---', 'tools: mcp__haszno__haszno_nope', '---'],
  }), [
    'agents/b.md:2: unknown tool: haszno_nope',
    'commands/a.md:2: unknown command: haszno nope',
    'commands/a.md:4: unknown command: haszno gone',
    'commands/a.md:4: broken link: missing.md',
  ]);
});
