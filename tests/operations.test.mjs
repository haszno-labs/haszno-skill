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
  const learn = pages.get('haszno/references/haszno-learn.md');
  assert.match(learn, /shop scope, destination and retention before asking a separate opt-in/);
  assert.match(learn, /Only after explicit consent .*verify by reading back/);
  assert.match(learn, /persistence is unknown.*never repeat the write automatically/);
  assert.match(learn, /On withdrawal stop applying it immediately.*verify deletion/);
});

test('automatic recovery lists only known free read pairs, never a generic tool runner', () => {
  const rows = read('skills/haszno/references/operations.md').split('\n').filter((line) => line.startsWith('| `'));
  assert.deepEqual(rows, [
    '| `haszno_today` | `haszno today --json` |',
    '| `haszno_stores_overview` | `haszno stores --period 30 --json` |',
    '| `haszno_get_store_stats` | `haszno stores show <id> --json` (default period only) |',
    '| `haszno_store_diagnose` | `haszno stores diagnose <id> --period 30 --json` |',
    '| `haszno_catalog_list_products` | `haszno products list --all --json` (full catalogue only) |',
    '| `haszno_shop_security` | `haszno security --json` |',
    '| `haszno_shop_security_repair_plan` | `haszno security plan <siteId> --json` (missing tool only, never after dispatch) |',
    '| `haszno_webshop_validate` | `haszno webshop validate` (verified active draft only) |',
    '| `haszno_docs_search` | `haszno docs search "<words>"` |',
    '| `haszno_docs_read` | `haszno docs read <page>` |',
  ]);
});
