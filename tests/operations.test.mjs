import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildChat } from '../scripts/build-chat.mjs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const operations = 'ceo profit competitors conversion autofix launch growth developer learn'.split(' ');

test('commands, topic skills and the single-upload chat resolve the same operations', () => {
  const { pages } = buildChat();
  for (const name of operations) {
    const skill = 'haszno-' + name;
    assert.ok(read('commands/' + name + '.md').includes('${CLAUDE_PLUGIN_ROOT}/skills/' + skill + '/SKILL.md'), name);
    assert.ok(read('skills/' + skill + '/SKILL.md').includes('name: ' + skill + '\n'), name);
    assert.ok(pages.get('haszno/SKILL.md').includes('(references/' + skill + '.md)'), name);
    assert.ok(pages.get('haszno/references/' + skill + '.md').includes('(operations.md)'), name);
  }
  const rules = pages.get('haszno/references/operations.md');
  assert.match(rules, /Stop on 401, 403/);
  assert.match(rules, /No consent travels/);
  assert.match(pages.get('haszno/references/haszno-learn.md'), /separate opt-in/);
});

test('automatic recovery lists only known free read pairs, never a generic tool runner', () => {
  const rows = read('skills/haszno/references/operations.md').split('\n').filter((line) => line.startsWith('| `'));
  const pairs = [
    ['today', 'today'], ['stores_overview', 'stores'], ['get_store_stats', 'stores show'],
    ['store_diagnose', 'stores diagnose'], ['catalog_list_products', 'products list'],
    ['shop_security', 'security'], ['shop_security_repair_plan', 'security plan'],
    ['webshop_validate', 'webshop validate'], ['docs_search', 'docs search'], ['docs_read', 'docs read'],
  ];
  assert.deepEqual(rows.map((line) => {
    const [, hosted, command] = line.match(/^\| `haszno_(\w+)` \| `haszno ([a-z]+(?: [a-z]+)?)(?: [^`]*)?`/);
    return [hosted, command];
  }), pairs);
});
