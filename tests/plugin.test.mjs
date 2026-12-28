import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { scanText } from '../scripts/scan-skill.mjs';

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(at(path), 'utf8'));
const URL_OF_SERVER = 'https://haszno.com/api/mcp';
const MANIFEST_DIRS = readdirSync(at('.')).filter((name) => name === '.plugin' || name.endsWith('-plugin'));
const MANIFESTS = MANIFEST_DIRS.map((dir) => `${dir}/plugin.json`);
const FILES = [...MANIFESTS, '.claude-plugin/marketplace.json', '.mcp.json', 'hooks/hooks.json'];

test('there is a manifest for every supported tool, all valid JSON with the same name and description', () => {
  assert.deepEqual(MANIFEST_DIRS.sort(), ['.claude-plugin', '.codex-plugin', '.cursor-plugin', '.kimi-plugin', '.plugin']);
  for (const file of FILES) assert.doesNotThrow(() => read(file), file);
  const { description } = read('.claude-plugin/plugin.json');
  for (const file of MANIFESTS) {
    assert.equal(read(file).name, 'haszno', file);
    assert.equal(read(file).description, description, file);
  }
});

test('the plugin has no version, so every merged change reaches its users', () => {
  // With a version, Claude Code keeps the cached copy until that text changes.
  assert.equal(read('.claude-plugin/plugin.json').version, undefined);
  assert.equal(read('.claude-plugin/marketplace.json').plugins[0].version, undefined);
});

test('a version, where another tool wants one, is the one in package.json', () => {
  const { version } = read('package.json');
  assert.equal(read('.codex-plugin/plugin.json').version, version);
  for (const file of MANIFESTS) assert.ok([undefined, version].includes(read(file).version), file);
});

test('the marketplace lists this repository as the haszno plugin', () => {
  const { plugins } = read('.claude-plugin/marketplace.json');
  assert.deepEqual(plugins.map(({ name, source }) => ({ name, source })), [{ name: 'haszno', source: './' }]);
  assert.ok(existsSync(at('skills/haszno/SKILL.md')));
});

test('the MCP server is declared once, and every tool points to the same hosted one', () => {
  assert.deepEqual(read('.mcp.json'), { mcpServers: { haszno: { type: 'http', url: URL_OF_SERVER } } });
  // Claude Code loads .mcp.json by itself: a second declaration would add the server twice.
  assert.equal(read('.claude-plugin/plugin.json').mcpServers, undefined);
  assert.equal(read('.plugin/plugin.json').mcpServers, undefined);
  for (const file of ['.cursor-plugin/plugin.json', '.codex-plugin/plugin.json']) assert.equal(read(file).mcpServers, './.mcp.json', file);
  // Kimi Code reads no .mcp.json.
  assert.deepEqual(read('.kimi-plugin/plugin.json').mcpServers, { haszno: { url: URL_OF_SERVER } });
});

test('paths named in the manifests exist', () => {
  for (const file of MANIFESTS) {
    const manifest = read(file);
    for (const path of [manifest.skills, manifest.commands, manifest.mcpServers, manifest.logo, manifest.icon, manifest.interface?.logo]) {
      if (typeof path === 'string') assert.ok(existsSync(at(path)), `${file}: ${path}`);
    }
  }
});

test('Claude Code takes commands/ and agents/ from the default folders', () => {
  const manifest = read('.claude-plugin/plugin.json');
  assert.equal(manifest.commands, undefined);
  assert.equal(manifest.agents, undefined);
});

test('no key and no login data anywhere', () => {
  for (const file of [...FILES, 'hooks/session-start.mjs']) {
    const text = readFileSync(at(file), 'utf8');
    assert.deepEqual(scanText(text, file).filter(({ rule }) => rule === 'secret'), [], file);
    if (file.endsWith('.json')) assert.doesNotMatch(text, /authorization|bearer|"headers"|"env"|api[_-]?key|token|secret|password/i, file);
  }
});

test('haszno_api_read and haszno_api_call take the path without a version', () => {
  // Its route list has only /api/...: /api/v1/... is for raw HTTP and answers "Route not found" here.
  for (const dir of ['commands', 'agents']) {
    for (const file of readdirSync(at(dir))) assert.doesNotMatch(readFileSync(at(`${dir}/${file}`), 'utf8'), /haszno_api_(?:call|read)[^.]{0,60}\/api\/v1/, file);
  }
});

test('one SessionStart hook runs the script, with a short timeout', () => {
  assert.deepEqual(read('hooks/hooks.json'), { hooks: { SessionStart: [{
    matcher: 'startup|resume|clear|compact',
    hooks: [{ type: 'command', command: 'command -v node >/dev/null 2>&1 || exit 0; node "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.mjs"', timeout: 5 }],
  }] } });
});

test('both READMEs name every skill, command and specialist agent', () => {
  const names = (dir) => readdirSync(at(dir)).map((name) => name.replace('.md', ''));
  const parts = [...names('skills'), ...names('commands').map((name) => `/haszno:${name}`), ...names('agents')];
  for (const readme of ['README.md', 'README.hu.md']) {
    const text = readFileSync(at(readme), 'utf8');
    assert.deepEqual(parts.filter((part) => !text.includes(`\`${part}\``)), [], readme);
  }
});

test('no specialist agent can write to a buyer, buy, approve or publish', () => {
  const never = ['api_call', 'catalog_approve_proposals', 'catalog_reject_proposals', 'catalog_apply_recommended_prices', 'approve_order', 'forward_order',
    'decide_return', 'create_order_invoice', 'create_order_shipping_label', 'reply_to_conversation', 'request_campaign_start', 'switch_auto_email',
    'social_save_post', 'social_retry_post', 'webshop_publish', 'email_template_publish', 'email_template_edit', 'watch_competitor',
    'watchers_set', 'watchers_run', 'watchers_dismiss', 'watchers_request_action',
    'webshop_design_delete', 'webshop_template_delete', 'mail_send', 'mail_save_draft',
    'shop_security_request_repair', 'coolify_redeploy', 'coolify_restart', 'vercel_redeploy', 'vercel_cancel',
    'stock_count_add', 'stock_count_remove', 'stock_count_check', 'stock_count_save', 'stock_count_undo',
    'webshop_review_comment_update', 'mailer_domain_add', 'mailer_domain_verify', 'packing_mark', 'labels_print', 'carrier_close_day',
    'szamlazo_issue_invoice', 'szamlazo_storno', 'szamlazo_correct_invoice', 'szamlazo_report_to_nav',
    'szamlazzhu_refresh_document', 'szamlazzhu_import_document', 'szamlazzhu_issue_document', 'szamlazzhu_issue_receipt', 'szamlazzhu_storno',
    'szamlazzhu_record_payments', 'szamlazzhu_pay_incoming_invoice', 'szamlazzhu_delete_proforma', 'szamlazzhu_send_receipt'];
  for (const file of readdirSync(at('agents'))) {
    const [, list] = readFileSync(at(`agents/${file}`), 'utf8').match(/^disallowedTools: (.*(?:\n  .*)*)$/m);
    const blocked = list.split(/,\s+/); // a second, indented line: the scanner does not read a line above 4000 characters
    // Saving the webshop draft after an approval, and what goes into it, is the work of the webshop builder alone.
    const forbidden = file === 'webshop-builder.md' ? never : [...never, 'webshop_health_fix', 'webshop_apply_theme_patch', 'upload_url', 'webshop_design_upload', 'webshop_template_save', 'webshop_template_apply'];
    assert.deepEqual(forbidden.filter((tool) => !blocked.includes(`mcp__plugin_haszno_haszno__haszno_${tool}`)), [], file);
    assert.equal(new Set(blocked).size, blocked.length, file);
  }
});
