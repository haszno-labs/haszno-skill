import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildChat, forChat } from '../scripts/build-chat.mjs';
import { scanSkill } from '../scripts/scan-skill.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const truth = JSON.parse(readFileSync(path('../scripts/truth.json'), 'utf8'));
const { pages, problems } = buildChat();
const text = [...pages.values()].join('\n');

test('the chat version has every skill, and no command of the command line', () => {
  assert.deepEqual(problems, []);
  for (const skill of readdirSync(path('../skills'))) assert.ok(pages.has(skill === 'haszno' ? 'haszno/SKILL.md' : `haszno/references/${skill}.md`), skill);
  // Not the builder's own pattern: the commands the real CLI has.
  assert.ok(truth.cli.length > 100);
  assert.deepEqual(truth.cli.filter((command) => text.includes(`haszno ${command.split(' ')[0]} `)), []);
  assert.doesNotMatch(text, /```(?:bash|sh)|\/haszno:|--(?:yes|json|dry-run)|\bCLI\b/);
});

test('the head is what the upload accepts', () => {
  const [, head] = pages.get('haszno/SKILL.md').match(/^---\n([^]*?)\n---\n/);
  assert.deepEqual(head.match(/^[\w-]+(?=:)/gm), ['name', 'description']);
  assert.match(head, /^name: haszno$/m);
  assert.ok(head.replace(/^[^]*description: >\n/, '').replace(/\s+/g, ' ').trim().length <= 1024);
});

test('it says which version it is, for a skill that cannot update itself', () => {
  const { version } = JSON.parse(readFileSync(path('../package.json'), 'utf8'));
  assert.ok(pages.get('haszno/SKILL.md').includes(`Ez a feltöltött skill a ${version} verzió`));
});

test('the safety rules are all there', () => {
  const rules = (page) => page.match(/^\d+\. \*\*.+?\*\*/gm);
  const source = rules(readFileSync(path('../skills/haszno/references/safety.md'), 'utf8'));
  assert.equal(source.length, 10);
  assert.deepEqual(rules(pages.get('haszno/references/safety.md')), source);
});

test('the wording for the chat names existing tools', () => {
  const named = readFileSync(path('../scripts/chat.json'), 'utf8').match(/haszno_[a-z_]*[a-z]\b/g);
  const known = new Set([...truth.localTools, ...truth.hostedOnlyTools, ...(truth.pending?.tools ?? []), 'haszno_market']); // `haszno_market_*`
  assert.deepEqual(named.filter((tool) => !known.has(tool)), []);
});

test('what is about the command line goes, the rest stays word for word', () => {
  for (const [from, to] of [
    ['Read `haszno_today`, or `haszno today --json`. Then ask.', 'Read `haszno_today`. Then ask.'],
    ['A `haszno_docs_read` eszköz vagy a `haszno docs read <oldal>` parancs.', 'A `haszno_docs_read` eszköz.'],
    ['`/haszno:google` parancs, vagy `haszno_google_growth_skill`.', '`haszno_google_growth_skill`.'],
    ['Never guess.\nThe Haszno shop is free. Run `haszno shop my`.', 'Never guess. The Haszno shop is free.'],
    ['Two lines\nof the same text.', 'Two lines\nof the same text.'],
    ['| Need | MCP | CLI |\n|---|---|---|\n| Orders | `haszno_list_orders` | `haszno orders list` |\n| Export | | `haszno booking export` |', '| Need | MCP |\n| --- | --- |\n| Orders | `haszno_list_orders` |'],
    ['| A | B |\n|---|---|\n| 1 | 2 |', '| A | B |\n|---|---|\n| 1 | 2 |'],
    ['# Page\n\nText.\n\n## By hand\n\nDo it like this:\n\n```bash\nhaszno login\n```\n\n## Next\n\nMore.', '# Page\n\nText.\n\n## Next\n\nMore.'],
    ['# Page\n\n## CLI\n\nAnything here.\n\n### Below it\n\nAnd here.\n\n## Next\n\nMore.', '# Page\n\n## Next\n\nMore.'],
    ['```\nMCP:  haszno_shop_renew_ad(id=1)\nCLI:  haszno shop renew 1\n```', '```\nMCP:  haszno_shop_renew_ad(id=1)\n```'],
    ['- one\n- `haszno logout`\n- three', '- one\n- three'],
  ]) assert.equal(forChat(from), `${to}\n`);
});

test('a source that no longer fits stops the build', (t) => {
  const source = mkdtempSync(join(tmpdir(), 'haszno-chat-test-'));
  t.after(() => rmSync(source, { recursive: true, force: true }));
  const head = '---\nname: haszno\ndescription: >\n  A shop.\n---\n\n';
  const build = (files, options = {}) => {
    rmSync(source, { recursive: true, force: true });
    for (const [file, content] of Object.entries({ 'haszno/SKILL.md': `${head}# Haszno\n\nText.\n`, ...files })) {
      mkdirSync(dirname(join(source, file)), { recursive: true });
      writeFileSync(join(source, file), content);
    }
    return buildChat(source, { leaveOut: [], change: {}, ...options }).problems.join('\n');
  };
  assert.equal(build({}), '');
  assert.match(build({}, { change: { 'haszno/SKILL.md': [['Old text.', 'New text.']] } }), /not found exactly once in haszno\/SKILL\.md: Old text\./);
  assert.match(build({}, { leaveOut: ['haszno/references/gone.md'] }), /no such page: haszno\/references\/gone\.md/);
  assert.match(build({ 'haszno/SKILL.md': head.replace('A shop.', 'Uses the `haszno` CLI.') }), /haszno\/SKILL\.md:4: still about the command line/);
  assert.match(build({ 'haszno/references/safety.md': '# Rules\n\n1. Ask first. Add `--yes` only after a yes.\n' }), /a safety rule would be lost.*--yes/);
  assert.match(build({ 'haszno/references/a.md': 'See [b](b.md).\n' }), /haszno\/references\/a\.md: broken link: b\.md/);
});

test('the same source gives the same zip, with one folder that passes the security scan', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'haszno-chat-test-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const zip = (name) => {
    execFileSync(process.execPath, [path('../scripts/build-chat.mjs'), join(folder, name)]);
    return readFileSync(join(folder, name, 'haszno.zip'));
  };
  const first = zip('one');
  assert.ok(first.equals(zip('one')), 'its own folder is built again');
  assert.ok(first.equals(zip('two')));
  assert.equal(first.subarray(0, 4).toString('latin1'), 'PK\x03\x04');
  for (const page of pages.keys()) assert.ok(page.startsWith('haszno/') && first.includes(page), page);
  // It also finds a write whose "ask the user first" went out with the command next to it.
  assert.deepEqual(scanSkill(join(folder, 'one', 'haszno')).findings, []);
});

test('a folder or zip that it did not make is never deleted', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'haszno-chat-test-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const build = () => spawnSync(process.execPath, [path('../scripts/build-chat.mjs'), folder], { encoding: 'utf8' });
  for (const own of ['haszno/SKILL.md', 'haszno.zip']) {
    mkdirSync(dirname(join(folder, own)), { recursive: true });
    writeFileSync(join(folder, own), 'mine');
    const { status, stderr } = build();
    assert.equal(status, 2, own);
    assert.match(stderr, /was not made by this script/);
    assert.equal(readFileSync(join(folder, own), 'utf8'), 'mine');
    rmSync(join(folder, own.split('/')[0]), { recursive: true });
  }
  assert.equal(build().status, 0);
  assert.ok(existsSync(join(folder, 'haszno.zip')));
});
