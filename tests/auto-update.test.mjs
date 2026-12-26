import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/auto-update.mjs', import.meta.url));
const source = { source: 'github', repo: 'haszno-labs/haszno-skill' };

function setup(t, { settings, known }) {
  const dir = mkdtempSync(join(tmpdir(), 'auto-update-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'plugins'));
  if (settings !== undefined) writeFileSync(join(dir, 'settings.json'), typeof settings === 'string' ? settings : JSON.stringify(settings));
  if (known) writeFileSync(join(dir, 'plugins/known_marketplaces.json'), JSON.stringify({ haszno: known }));
  const run = (what, env = {}) => {
    const { status, stdout } = spawnSync(process.execPath, [script, what], { encoding: 'utf8', env: { PATH: process.env.PATH, CLAUDE_CONFIG_DIR: dir, ...env } });
    return [status, stdout.trim()];
  };
  return { run, dir, text: () => readFileSync(join(dir, 'settings.json'), 'utf8'), files: () => readdirSync(dir).sort() };
}

test('switches it on, and leaves every other setting as it was', (t) => {
  const settings = { model: 'x', extraKnownMarketplaces: { other: { source: { source: 'github', repo: 'a/b' } }, haszno: { source } }, enabledPlugins: { 'haszno@haszno': true } };
  const { run, text, files } = setup(t, { settings, known: { source } });
  assert.deepEqual(run('status'), [0, 'unset']);
  assert.deepEqual(run('on'), [0, 'on']);
  settings.extraKnownMarketplaces.haszno.autoUpdate = true;
  assert.deepEqual(JSON.parse(text()), settings);
  assert.deepEqual(files(), ['plugins', 'settings.json']);
  assert.deepEqual(run('on'), [0, 'on']);
  assert.deepEqual(run('off'), [0, 'off']);
});

test('a marketplace that only Claude Code\'s own list has', (t) => {
  const { run, text } = setup(t, { known: { source } });
  assert.deepEqual(run('on'), [0, 'on']);
  assert.deepEqual(JSON.parse(text()), { extraKnownMarketplaces: { haszno: { source, autoUpdate: true } } });
  assert.deepEqual(setup(t, { known: { source, autoUpdate: true } }).run('status'), [0, 'on']);
});

test('an earlier "off" stays, wherever it was said', (t) => {
  for (const options of [{ settings: { extraKnownMarketplaces: { haszno: { source, autoUpdate: false } } }, known: { source, autoUpdate: true } }, { settings: {}, known: { source, autoUpdate: false } }]) {
    const { run, text } = setup(t, options);
    const before = text();
    assert.deepEqual(run('status'), [0, 'off']);
    assert.deepEqual(run('on'), [1, '']);
    assert.equal(text(), before);
  }
  const { run } = setup(t, { settings: {}, known: { source } });
  assert.deepEqual(run('on', { DISABLE_AUTOUPDATER: '1' }), [1, '']);
  assert.deepEqual(run('status', { DISABLE_AUTOUPDATER: '1', FORCE_AUTOUPDATE_PLUGINS: '1' }), [0, 'unset']);
  for (const on of ['true', 'YES', 'on']) assert.deepEqual(run('status', { DISABLE_UPDATES: on }), [0, 'off']);
  assert.deepEqual(run('status', { DISABLE_UPDATES: '0' }), [0, 'unset']);
});

test('a settings.json that is a link to nowhere stays a link', (t) => {
  const { run, dir } = setup(t, { known: { source } });
  symlinkSync(join(dir, 'not-there/settings.json'), join(dir, 'settings.json'));
  assert.deepEqual(run('status'), [0, 'unknown']);
  assert.deepEqual(run('on'), [1, '']);
  assert.ok(lstatSync(join(dir, 'settings.json')).isSymbolicLink());
});

test('/haszno:setup asks before it switches the updates on, and says what that means', () => {
  const step = readFileSync(new URL('../commands/setup.md', import.meta.url), 'utf8').match(/- `unset`:[^]*?- `off`:/)[0].replace(/\s+/g, ' ');
  assert.match(step, /ask one question/);
  assert.match(step, /`main` branch on GitHub arrives directly/);
  assert.match(step, /Only after a clear yes run the same script with `on`/);
});

test('touches nothing it cannot judge', (t) => {
  for (const options of [{ settings: '{ // a comment\n}', known: { source } }, { settings: {}, known: { source: { source: 'github', repo: 'someone/else' } } }, { settings: {} }, { settings: '[]', known: { source } }]) {
    const { run, text } = setup(t, options);
    const before = text();
    assert.deepEqual(run('status'), [0, 'unknown']);
    assert.deepEqual(run('on'), [1, '']);
    assert.equal(text(), before);
  }
  assert.equal(setup(t, { settings: {} }).run('maybe')[0], 2);
});
