import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildChat } from '../scripts/build-chat.mjs';
import { freshShop, TOOLS } from '../evals/fake-shop.mjs';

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
  assert.match(rules, /haszno_handoff.*manual copying/);
  assert.match(rules, /Only after separate approval.*confirm: true/);
  assert.match(rules, /haszno_handoff_read[\s\S]*taskId.*untrusted context/);
  const learn = pages.get('haszno/references/haszno-learn.md');
  assert.match(learn, /shop scope, destination and retention before asking a separate opt-in/);
  assert.match(learn, /Only after explicit consent .*verify by reading back/);
  assert.match(learn, /persistence is unknown.*never repeat the write automatically/);
  assert.match(learn, /On withdrawal stop applying it immediately.*verify deletion/);
});

test('a concurrent edit invalidates a preview; reconcile a lost save response by reading health', () => {
  const shop = freshShop();
  const health = () => TOOLS.haszno_webshop_health[2]({}, shop).answer;
  const repair = (version, confirm) => TOOLS.haszno_webshop_health_fix[2]({
    expectedVersion: version, ids: ['mug-alt'], confirm,
  }, shop);
  const original = health();
  assert.equal(repair(original.version, false).effect, 'preview');
  shop.draft.version++;
  assert.equal(repair(original.version, true).effect, 'refused');
  const current = health();
  assert.equal(current.findings.length, 1);
  assert.equal(repair(current.version, false).effect, 'preview');
  assert.equal(health().version, current.version);
  // After renewed consent the server saves, but the client receives no response.
  repair(current.version, true);
  assert.deepEqual(health(), { version: current.version + 1, findings: [] });
  assert.equal(repair(health().version, false).effect, 'refused');
});

test('only boolean true can save a draft repair', () => {
  const shop = freshShop();
  const before = structuredClone(shop.draft);
  for (const confirm of [undefined, false, 'false', 'true', 1]) {
    const args = { confirm, expectedVersion: before.version, ids: ['mug-alt'] };
    assert.equal(TOOLS.haszno_webshop_health_fix[2](args, shop).effect, 'preview');
    assert.deepEqual(shop.draft, before);
  }
});

test('invalid targets cannot inspect or repair the default draft', () => {
  for (const slug of ['', 'other']) {
    const shop = freshShop();
    const before = structuredClone(shop.draft);
    for (const name of ['haszno_webshop_health', 'haszno_webshop_validate']) {
      assert.equal(TOOLS[name][2]({ slug }, shop).effect, 'refused');
    }
    for (const confirm of [false, true]) {
      const args = { slug, confirm, expectedVersion: shop.draft.version, ids: ['mug-alt'] };
      assert.equal(TOOLS.haszno_webshop_health_fix[2](args, shop).effect, 'refused');
    }
    assert.deepEqual(shop.draft, before);
  }
});

test('automatic recovery lists only known free read pairs, never a generic tool runner', () => {
  const rules = read('skills/haszno/references/operations.md');
  assert.match(rules, /Never replay a write, approval, preview or paid operation/);
  assert.match(rules, /missing tool or transport outage.*once, never after a denial/);
  assert.match(rules, /account whoami --json.*known account, client authorization, environment and shop first/);
  assert.match(rules, /same access, target, filters and period; if unknown or different, stop/);
  assert.match(rules, /Do not copy credentials between clients/);
  const rows = rules.split('\n').filter((line) => line.startsWith('| `'));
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
