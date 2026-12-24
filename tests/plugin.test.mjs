import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

test('the plugin has no version, so every merged change reaches its users', () => {
  // With a version, Claude Code keeps the cached copy until that text changes.
  assert.equal(read('.claude-plugin/plugin.json').version, undefined);
  assert.equal(read('.claude-plugin/marketplace.json').plugins[0].version, undefined);
});

test('the marketplace lists this repository as the haszno plugin', () => {
  const { plugins } = read('.claude-plugin/marketplace.json');
  assert.deepEqual(plugins.map(({ name, source }) => ({ name, source })), [{ name: 'haszno', source: './' }]);
  assert.equal(read('.claude-plugin/plugin.json').name, 'haszno');
  assert.ok(existsSync(new URL('../skills/haszno/SKILL.md', import.meta.url)));
});

test('the MCP server is the hosted one and carries no key', () => {
  assert.deepEqual(read('.claude-plugin/plugin.json').mcpServers, { haszno: { type: 'http', url: 'https://haszno.com/api/mcp' } });
});
