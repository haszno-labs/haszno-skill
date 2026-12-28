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

/** The list in an agent's frontmatter, or undefined. It may go on in indented lines: the scanner does not read a line above 4000 characters. */
const header = (file, name) => readFileSync(at(`agents/${file}`), 'utf8').split('\n---\n')[0].match(new RegExp(`^${name}: (.*(?:\\n  .*)*)$`, 'm'))?.[1].split(/,\s+/);

test('no specialist agent can write to a buyer, buy, approve or publish', () => {
  const never = ['api_call', 'catalog_apply_recommended_prices', 'approve_order', 'forward_order',
    'decide_return', 'create_order_invoice', 'create_order_shipping_label', 'reply_to_conversation', 'request_campaign_start', 'switch_auto_email',
    'social_save_post', 'social_retry_post', 'webshop_publish', 'email_template_publish', 'email_template_edit', 'watch_competitor',
    'watchers_set', 'watchers_run', 'watchers_dismiss', 'watchers_request_action',
    'webshop_design_delete', 'webshop_template_delete', 'mail_send', 'mail_save_draft', 'studio_generate', 'carrier_close_day', 'stock_count_save', 'shop_security_request_repair', 'szamlazo_issue_invoice',
    'webshop_set_site', 'webshop_health_fix', 'ads_set_budget', 'szamlazo_storno', 'szamlazzhu_issue_document', 'szamlazzhu_issue_receipt', 'szamlazzhu_storno', 'szamlazzhu_send_receipt', 'szamlazzhu_record_payments', 'szamlazzhu_pay_incoming_invoice', 'blog_publish', 'blog_unpublish', 'automation_publish_article', 'booking_publish', 'marketing_video_create', 'stock_count_undo',
    'coolify_redeploy', 'coolify_restart', 'vercel_redeploy', 'vercel_cancel', 'stock_count_add', 'stock_count_remove',
    'stock_count_check', 'webshop_review_comment_update', 'mailer_domain_add', 'mailer_domain_verify', 'packing_mark', 'labels_print',
    'szamlazo_correct_invoice', 'szamlazo_report_to_nav', 'szamlazzhu_refresh_document', 'szamlazzhu_import_document', 'szamlazzhu_delete_proforma'];
  // An agent with an allow-list is judged by the next test: what is not on its list, it does not have.
  const listed = readdirSync(at('agents')).filter((file) => !header(file, 'tools'));
  assert.deepEqual(listed, ['integration-engineer.md']);
  for (const file of listed) {
    const blocked = header(file, 'disallowedTools');
    const forbidden = [...never, 'webshop_apply_theme_patch', 'upload_url', 'webshop_design_upload', 'webshop_template_save', 'webshop_template_apply'];
    assert.deepEqual(forbidden.filter((tool) => !blocked.includes(`mcp__plugin_haszno_haszno__haszno_${tool}`)), [], file);
    assert.equal(new Set(blocked).size, blocked.length, file);
  }
});

test('the advisors and the webshop builder have reading tools only, and no shell', () => {
  const readOnly = new Set(read('tests/read-only-tools.json').tools);
  // The server calls it a write because it stores the preview; nothing changes in the shop.
  const alsoAllowed = { 'google-advisor.md': ['haszno_store_preview_text_batch'] };
  // Claude Code connects a server with the same address once, and one the user added as `haszno` wins over the plugin's: then the name is the short one.
  // On the web and the phone it is a claude.ai connector, whose prefix follows the name the user gave it, such as Haszno MCP.
  const prefixes = ['mcp__plugin_haszno_haszno__', 'mcp__haszno__', 'mcp__Haszno_MCP__'];
  for (const file of ['google-advisor.md', 'order-advisor.md', 'pricing-advisor.md', 'webshop-builder.md']) {
    const tools = header(file, 'tools');
    const names = prefixes.map((prefix) => tools.filter((tool) => tool.startsWith(prefix)).map((tool) => tool.slice(prefix.length)));
    for (const other of names.slice(1)) assert.deepEqual(other, names[0], file);
    assert.deepEqual(tools, ['Read', ...prefixes.flatMap((prefix) => names[0].map((name) => prefix + name))], file);
    assert.equal(new Set(tools).size, tools.length, file);
    assert.deepEqual(names[0].filter((name) => !readOnly.has(name) && !alsoAllowed[file]?.includes(name)), [], file);
    // Every listed tool is used in the text, and the text sends the agent to no command.
    const body = readFileSync(at(`agents/${file}`), 'utf8').split('\n---\n').slice(1).join('');
    assert.deepEqual(names[0].filter((name) => !body.includes(`\`${name}\``)), [], file);
    assert.doesNotMatch(body, /`haszno [a-z]/, file);
    assert.match(body, /No Haszno tool in your list: hand the task back/, file);
  }
  // Under any other prefix the agent would have Read alone: whoever delegates has to know the three.
  for (const file of ['commands/orders.md', 'commands/prices.md', 'commands/google.md', 'agents/webshop-builder.md']) {
    const text = readFileSync(at(file), 'utf8').replace(/^tools: .*$/m, '');
    for (const prefix of prefixes) assert.ok(text.includes(prefix), `${file}: ${prefix}`);
  }
});
