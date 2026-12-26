#!/usr/bin/env node
// What a release of this repository needs. The version is the one in package.json; its line for the users is in scripts/changes.json.
// Usage:
//   node scripts/release.mjs describe [commit]     prints haszno-skill.json, the file every release carries (update.mjs checks it)
//   node scripts/release.mjs check [base]          was the version raised when a part that people install changed since `base` (default origin/main)?
// Exit: 0 fine, 1 the version is missing or too old, 2 could not run
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compare, describe, readCommit } from '../standalone/update/update.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// The files of the plugin and of the installer. The rest (tests, evals, build scripts, README) can change without a new version.
const PARTS = ['skills', 'standalone', 'commands', 'agents', 'hooks', '.mcp.json', '.claude-plugin', '.codex-plugin', '.cursor-plugin', '.kimi-plugin', '.plugin',
  'install.sh', 'scripts/scan-skill.mjs', 'scripts/scan-allow.json', 'scripts/plugin-version.mjs', 'scripts/auto-update.mjs'];

/** @returns {string[]} what is wrong */
export function problems(dir, base) {
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const at = (commit, path) => JSON.parse(git('show', `${commit}:${path}`));
  const { version } = at('HEAD', 'package.json');
  const found = [];
  const changes = at('HEAD', 'scripts/changes.json')[version];
  for (const language of ['hu', 'en']) if (!changes?.[language] || changes[language].length > 200) found.push(`scripts/changes.json needs a line for ${version} in "${language}", at most 200 characters`);
  const before = at(base, 'package.json').version;
  const changed = git('diff', '--name-only', `${base}...HEAD`, '--', ...PARTS).trim();
  if (changed && compare(version, before) <= 0) found.push(`${changed.split('\n')[0]} changed: raise the version in package.json above ${before}`);
  return found;
}

function main([what, value]) {
  if (what === 'describe') {
    const commit = execFileSync('git', ['-C', root, 'rev-parse', '--verify', `${value ?? 'HEAD'}^{commit}`], { encoding: 'utf8' }).trim();
    const release = readCommit(root, commit);
    const changes = JSON.parse(execFileSync('git', ['-C', root, 'show', `${commit}:scripts/changes.json`], { encoding: 'utf8' }))[release.version];
    if (!changes) throw new Error(`no line for ${release.version} in scripts/changes.json`);
    console.log(JSON.stringify(describe(release, changes), null, 2));
    return 0;
  }
  if (what !== 'check') throw new Error('usage: release.mjs describe [commit] | check [base]');
  const found = problems(root, value ?? 'origin/main');
  if (found.length) console.error(found.join('\n'));
  return found.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) {
    console.error(`could not run: ${error.message}`);
    process.exitCode = 2;
  }
}
