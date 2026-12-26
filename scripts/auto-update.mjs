#!/usr/bin/env node
// Claude Code updates a plugin by itself when its marketplace has auto-update on. For a marketplace that is not Anthropic's
// own that is off until somebody switches it on. This is that switch, for the haszno marketplace only; /haszno:setup runs it.
// It writes one documented key into the user's settings.json: extraKnownMarketplaces.haszno.autoUpdate.
// Usage: node scripts/auto-update.mjs status | on | off
//   status prints one word: on, off (switched off by the user, leave it), unset, or unknown (not a marketplace this can judge)
//   on     only when it is unset or on: a choice the user made before stays. `off` can be undone in /plugin → Marketplaces
// Exit: 0 done, 1 not done (the reason is printed), 2 wrong use
import { randomBytes } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const REPO = 'haszno-labs/haszno-skill';
const config = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
const settingsPath = join(config, 'settings.json');
const read = (path) => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch (error) { return error.code === 'ENOENT' ? {} : undefined; } };
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// A link that leads nowhere (a dotfiles folder that is not there now): writing would put a file in the place of the link.
const dangling = lstatSync(settingsPath, { throwIfNoEntry: false })?.isSymbolicLink() && !existsSync(settingsPath);
const settings = dangling ? undefined : read(settingsPath);
const known = read(join(config, 'plugins', 'known_marketplaces.json'))?.haszno;
const declared = settings?.extraKnownMarketplaces?.haszno;
const source = (declared ?? known)?.source;
const ours = source?.source === 'github' ? source.repo === REPO : /^https:\/\/github\.com\/haszno-labs\/haszno-skill(?:\.git)?$/.test(source?.url ?? '');

const isOn = (name) => /^(?:1|true|yes|on)$/i.test(process.env[name]?.trim() ?? '');

function status() {
  if (!isObject(settings) || !ours) return 'unknown';
  if (['DISABLE_AUTOUPDATER', 'DISABLE_UPDATES', 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC'].some(isOn) && !isOn('FORCE_AUTOUPDATE_PLUGINS')) return 'off';
  const value = declared?.autoUpdate ?? known?.autoUpdate; // the order Claude Code uses
  return value === undefined ? 'unset' : value ? 'on' : 'off';
}

function write(autoUpdate) {
  const next = { ...settings, extraKnownMarketplaces: { ...settings.extraKnownMarketplaces, haszno: { source, ...declared, autoUpdate } } };
  let target = settingsPath;
  let mode = 0o600;
  try { target = realpathSync(settingsPath); mode = statSync(target).mode; } catch { /* a new file */ }
  const stage = `${target}.${randomBytes(4).toString('hex')}`;
  writeFileSync(stage, `${JSON.stringify(next, null, 2)}\n`, { mode });
  renameSync(stage, target);
}

const what = process.argv[2];
const now = status();
if (!['status', 'on', 'off'].includes(what)) {
  console.error('usage: auto-update.mjs status | on | off');
  process.exitCode = 2;
} else if (what === 'status') console.log(now);
else if (now === 'unknown') {
  console.error('Not changed: the haszno marketplace or the settings file is not one this script can judge. In Claude Code: /plugin → Marketplaces → haszno.');
  process.exitCode = 1;
} else if (what === 'on' && now === 'off') {
  console.error('Not changed: updates were switched off before. In Claude Code: /plugin → Marketplaces → haszno.');
  process.exitCode = 1;
} else {
  if (what !== now) write(what === 'on');
  console.log(what);
}
