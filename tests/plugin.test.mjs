import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

test('the plugin has the version of the package, so a release updates installed plugins', () => {
  assert.equal(read('.claude-plugin/plugin.json').version, read('package.json').version);
});

test('the marketplace lists this repository as the haszno plugin', () => {
  const { plugins } = read('.claude-plugin/marketplace.json');
  assert.deepEqual(plugins.map(({ name, source }) => ({ name, source })), [{ name: 'haszno', source: './' }]);
  assert.equal(read('.claude-plugin/plugin.json').name, 'haszno');
  assert.ok(existsSync(new URL('../skills/haszno/SKILL.md', import.meta.url)));
});

test('the MCP server is the hosted one and carries no key', () => {
  assert.deepEqual(read('.mcp.json').mcpServers, { haszno: { type: 'http', url: 'https://haszno.com/api/mcp' } });
});
