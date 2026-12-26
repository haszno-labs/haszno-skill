#!/usr/bin/env node
// What a release of this repository needs. The version is the one in package.json; its line for the users is in scripts/changes.json.
// Usage:
//   node scripts/release.mjs describe [commit]     prints haszno-skill.json, the file every release carries (update.mjs checks it)
//   node scripts/release.mjs check [base]          was the version raised when a part that people install changed since `base` (default origin/main)?
//   node scripts/release.mjs accepted [commit]     would the copies out there take this version? Asks the rules of the last release before it
// Exit: 0 fine, 1 the version is missing or too old, or would be refused, 2 could not run
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compare, describe, git as gitIn, readCommit } from '../standalone/update/update.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
// The files of the plugin and of the installer. The rest (tests, evals, build scripts, README) can change without a new version.
const PARTS = ['skills', 'standalone', 'commands', 'agents', 'hooks', '.mcp.json', '.claude-plugin', '.codex-plugin', '.cursor-plugin', '.kimi-plugin', '.plugin',
  'install.sh', 'scripts/scan-skill.mjs', 'scripts/scan-allow.json', 'scripts/plugin-version.mjs', 'scripts/auto-update.mjs'];

/** @returns {string[]} what is wrong */
export function problems(dir, base) {
  const git = (...args) => gitIn(dir, args).toString();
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

/**
 * Runs the update check of the last released version on the files of `commit`: its own code, so its scanner, its list of allowances and its
 * rules for file names. What it refuses, no installed copy would ever install.
 * @returns {Promise<{ last: string, refused?: string }>}
 */
export async function accepted(dir, commit = 'HEAD') {
  const git = (...args) => gitIn(dir, args).toString().trim();
  const id = git('rev-parse', '--verify', `${commit}^{commit}`);
  const last = git('tag', '--merged', id, '--list', 'v*', '--sort=-v:refname').split('\n')
    .find((tag) => /^v\d+\.\d+\.\d+$/.test(tag) && git('rev-parse', `refs/tags/${tag}^{commit}`) !== id);
  // Every release since 0.7.0 has one, so without it the tags were not fetched.
  if (!last || !git('ls-tree', '--name-only', last, 'standalone/update/update.mjs')) throw new Error('the tag of the last release is missing here: git fetch --tags, with the whole history');
  const temp = mkdtempSync(join(tmpdir(), 'haszno-accepted-'));
  const write = (folder, files) => {
    for (const [path, bytes] of files) { mkdirSync(dirname(join(temp, folder, path)), { recursive: true }); writeFileSync(join(temp, folder, path), bytes); }
  };
  try {
    const { files } = readCommit(dir, git('rev-parse', `refs/tags/${last}^{commit}`));
    const updater = files.get('update/update.mjs').toString();
    // 0.7.0 does not export it.
    write('last', files.set('update/update.mjs', /^export async function scanner\b/m.test(updater) ? updater : `${updater}\nexport { scanner };\n`));
    const old = await import(pathToFileURL(join(temp, 'last/update/update.mjs')).href);
    const scan = await old.scanner();
    try {
      const claim = describe(readCommit(dir, id));
      const release = old.readCommit(dir, id);
      const own = old.describe(release);
      if (claim.format !== own.format || JSON.stringify(claim.files) !== JSON.stringify(own.files)) return { last, refused: 'it reads other files from the commit, or another format' };
      write('new', release.files);
      scan(join(temp, 'new'));
    } catch (error) { return { last, refused: error.message }; }
    return { last };
  } finally { rmSync(temp, { recursive: true, force: true }); }
}

async function main([what, value]) {
  if (what === 'describe') {
    const commit = gitIn(root, ['rev-parse', '--verify', `${value ?? 'HEAD'}^{commit}`]).toString().trim();
    const release = readCommit(root, commit);
    const changes = JSON.parse(gitIn(root, ['show', `${commit}:scripts/changes.json`]).toString())[release.version];
    if (!changes) throw new Error(`no line for ${release.version} in scripts/changes.json`);
    console.log(JSON.stringify(describe(release, changes), null, 2));
    return 0;
  }
  if (what === 'accepted') {
    const { last, refused } = await accepted(root, value);
    if (refused) console.error(`The copies that have ${last} would refuse this version: ${refused}. Change the new files so that they pass; otherwise everybody has to run the installer again.`);
    else console.log(`The copies that have ${last} take this version.`);
    return refused ? 1 : 0;
  }
  if (what !== 'check') throw new Error('usage: release.mjs describe [commit] | check [base] | accepted [commit]');
  const found = problems(root, value ?? 'origin/main');
  if (found.length) console.error(found.join('\n'));
  return found.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = await main(process.argv.slice(2)); } catch (error) {
    console.error(`could not run: ${error.message}`);
    process.exitCode = 2;
  }
}
