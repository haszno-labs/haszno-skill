#!/usr/bin/env node
// Keeps the skill that install.sh put in place up to date. The Claude Code and Codex plugins do not use this file:
// those tools update a plugin themselves.
//
// What is trusted, all of it or nothing is installed:
// - a published release of haszno-labs/haszno-skill, at least a day old, over HTTPS; never a branch, never an older version
// - its tag, which must point to a commit that is on main, with that version in package.json; a tag that moved is refused
// - haszno-skill.json, which the release carries: the same version and commit, and the SHA-256 of every file
// - the security scan (scan-skill.mjs) of the version that is installed now, run on the new files
// The files come from Git, so the commit id covers them too. Nothing of the new version is run here.
// The new version gets a folder of its own next to the old one, and the skill's link moves over in one step.
//
// Usage: node update.mjs status | now [--replace-changed] | back | on | off
//   for the installer and the session: hook | check | verify | install --from <checkout> --link <path> [--no-auto] [--replace]
// Off switch: `off`, or HASZNO_SKILL_AUTO_UPDATE=0. Claude Code's own switches against updates count too.
// Exit: 0 fine, 1 not done (the reason is printed), 2 wrong use
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'haszno-labs/haszno-skill';
const REMOTE = `https://github.com/${REPO}.git`;
export const ASSET = 'haszno-skill.json';
const RECORD = '.haszno-release.json'; // ASSET of the installed version, kept with its files
const DAY = 24 * 60 * 60 * 1000;
const LOCK_IS_OLD = 15 * 60 * 1000;
const IGNORED = new Set([RECORD, '.DS_Store']); // written by us or by Finder, not by the user
const SCANNER = new Set(['update/scan-skill.mjs', 'update/scan-allow.json']); // full of samples of what it looks for

const self = fileURLToPath(import.meta.url);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const json = (path) => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; } };
const numbers = (version) => /^(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/.exec(version)?.slice(1).map(Number);

/** < 0 when version a comes before b. */
export function compare(a, b) {
  const [left, right] = [numbers(a), numbers(b)];
  const at = left.findIndex((number, i) => number !== right[i]);
  return at < 0 ? 0 : left[at] - right[at];
}

/** Something that must stop the update and that the user should hear about. */
class Refused extends Error {}

// ---------------------------------------------------------------- the files of a version

/** Where a file of the repository goes in the installed skill; undefined: it is not part of it. */
function placeOf(path) {
  for (const folder of ['skills/haszno/', 'standalone/']) if (path.startsWith(folder)) return path.slice(folder.length);
  return /^scripts\/scan-(?:skill\.mjs|allow\.json)$/.test(path) ? path.replace('scripts/', 'update/') : undefined;
}

const git = (dir, args, options) => execFileSync('git', ['-C', dir, ...args], { maxBuffer: 50_000_000, stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000, ...options });

/** @returns {{ version: string, commit: string, haszno: object, files: Map<string, Buffer> }} the skill as it is in a commit */
export function readCommit(dir, commit) {
  const { version, haszno } = JSON.parse(git(dir, ['cat-file', 'blob', `${commit}:package.json`]).toString());
  if (!numbers(version)) throw new Refused(`no version in package.json of ${commit}`);
  const files = new Map();
  const seen = new Set();
  for (const entry of git(dir, ['ls-tree', '-r', '-z', commit]).toString().split('\0').filter(Boolean)) {
    const [, mode, id, path] = entry.match(/^(\d+) \w+ ([0-9a-f]+)\t([^]*)$/);
    const place = placeOf(path);
    if (place === undefined) continue;
    // No links, no odd names, and no two names that are one file on a Mac.
    if (!/^100(?:644|755)$/.test(mode) || !/^(?:[\w-][\w.-]*|\.claude-plugin)(?:\/[\w-][\w.-]*)*$/.test(place) || seen.has(place.toLowerCase())) throw new Refused(`unexpected file: ${place}`);
    seen.add(place.toLowerCase());
    files.set(place, git(dir, ['cat-file', 'blob', id]));
  }
  for (const needed of ['SKILL.md', 'update/update.mjs']) if (!files.has(needed)) throw new Refused(`${needed} is missing from ${version}`);
  return { version, commit, haszno, files };
}

/** What the release says about itself: ASSET. */
export function describe({ version, commit, haszno, files }, changes) {
  return { format: 1, version, commit, changes, haszno, files: Object.fromEntries([...files].map(([path, bytes]) => [path, sha256(bytes)])) };
}

/** The files of an installed version that are not as they were delivered: changed, removed or added. */
export function changedFiles(dir) {
  const { files } = json(join(dir, RECORD)) ?? {};
  if (!isObject(files)) return [RECORD];
  const left = new Set(Object.keys(files));
  const changed = [];
  const walk = (folder, prefix) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = `${prefix}${entry.name}`;
      if (IGNORED.has(entry.name)) continue;
      if (entry.isDirectory()) walk(join(folder, entry.name), `${path}/`);
      else if (!entry.isFile() || !left.has(path) || sha256(readFileSync(join(folder, entry.name))) !== files[path]) changed.push(path);
      left.delete(path);
    }
  };
  walk(dir, '');
  return [...changed, ...left].sort();
}

// ---------------------------------------------------------------- the place on this computer

/** <HASZNO_HOME>/skill: versions/<version>-<commit>, state.json, repo.git, lock. */
class Place {
  constructor(root) { this.root = root; this.versions = join(root, 'versions'); this.stateFile = join(root, 'state.json'); }

  get state() { const state = json(this.stateFile); return isObject(state) ? state : {}; }

  save(changes) {
    const next = `${this.stateFile}.${randomBytes(4).toString('hex')}`;
    writeFileSync(next, `${JSON.stringify({ ...this.state, ...changes }, null, 2)}\n`);
    renameSync(next, this.stateFile);
  }

  /** The folder the skill's link leads to; undefined when it is not one of ours any more. */
  current() {
    try {
      const { link } = this.state;
      if (!lstatSync(link).isSymbolicLink()) return undefined;
      const dir = realpathSync(link);
      return dirname(dir) === realpathSync(this.versions) && numbers(json(join(dir, RECORD))?.version) ? dir : undefined;
    } catch { return undefined; }
  }

  /** Runs `work` unless another session is at it. */
  async locked(work) {
    const lock = join(this.root, 'lock');
    try { mkdirSync(lock); } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      // Left behind by a run that was killed. Only one session can move it away.
      const old = `${lock}.${randomBytes(4).toString('hex')}`;
      try {
        if (Date.now() - statSync(lock).mtimeMs < LOCK_IS_OLD) return false;
        renameSync(lock, old);
        rmSync(old, { recursive: true, force: true });
        mkdirSync(lock);
      } catch { return false; }
    }
    try { await work(); } finally { rmSync(lock, { recursive: true, force: true }); }
    return true;
  }

  /** Moves the skill's link in one step: a session sees the old version or the new one, never a mix. */
  point(dir) {
    const { link } = this.state;
    const next = `${link}.${randomBytes(4).toString('hex')}`;
    symlinkSync(dir, next);
    try { renameSync(next, link); } catch (error) { rmSync(next, { force: true }); throw error; }
  }

  /** Writes the files into a new folder, lets `accept` look at them, then switches over. */
  put(release, record, accept = () => {}) {
    const old = this.current();
    const dir = join(this.versions, `${release.version}-${release.commit.slice(0, 12)}`);
    const stage = join(this.root, `stage.${randomBytes(4).toString('hex')}`);
    try {
      for (const [path, bytes] of release.files) {
        mkdirSync(dirname(join(stage, path)), { recursive: true });
        writeFileSync(join(stage, path), bytes);
      }
      writeFileSync(join(stage, RECORD), `${JSON.stringify(record, null, 2)}\n`);
      accept(stage);
      mkdirSync(this.versions, { recursive: true });
      // Left there by `back`. tidy() below removes it, unless the user changed something in it.
      if (existsSync(dir)) renameSync(dir, `${dir}.${randomBytes(4).toString('hex')}`);
      renameSync(stage, dir);
    } finally { rmSync(stage, { recursive: true, force: true }); }
    const previous = old ? basename(old) : null;
    this.save({ previous });
    this.point(dir);
    this.tidy([basename(dir), previous]);
    return dir;
  }

  /** Only the version in use and the one before stay, and every folder in which the user changed something. */
  tidy(keep) {
    for (const name of readdirSync(this.versions)) {
      const dir = join(this.versions, name);
      if (!keep.includes(name) && changedFiles(dir).length === 0) rmSync(dir, { recursive: true, force: true });
    }
  }
}

// ---------------------------------------------------------------- the release on GitHub

function download(url, most) {
  // -q: a personal .curlrc could switch the certificate check off. A proxy from the environment still works.
  return execFileSync('curl', ['-q', '--silent', '--show-error', '--fail', '--location', '--max-redirs', '3', '--proto', '=https', '--proto-redir', '=https',
    '--max-time', '30', '--max-filesize', String(most), '--user-agent', 'haszno-skill-update', url], { maxBuffer: most, timeout: 40_000, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
}

/** The newest published version that is old enough; undefined: none. */
export function newest(releases, now, wait = DAY) {
  if (!Array.isArray(releases)) return undefined;
  return releases.filter((release) => isObject(release) && release.draft === false && release.prerelease === false
      && typeof release.tag_name === 'string' && release.tag_name.startsWith('v') && numbers(release.tag_name.slice(1))
      && now - Date.parse(release.published_at) >= wait)
    .map((release) => release.tag_name.slice(1)).sort(compare).at(-1);
}

function fetchRelease(place, version) {
  const tag = `v${version}`;
  const claim = JSON.parse(download(`https://github.com/${REPO}/releases/download/${tag}/${ASSET}`, 1_000_000));
  const repo = join(place.root, 'repo.git');
  if (!existsSync(join(repo, 'HEAD'))) execFileSync('git', ['init', '--quiet', '--bare', repo], { stdio: 'ignore' });
  try {
    // HTTPS only, no sign-in, no hooks. Without "+" Git refuses a tag or a main that was rewritten since the last look.
    git(repo, ['-c', 'protocol.allow=never', '-c', 'protocol.https.allow=always', '-c', 'credential.helper=', '-c', 'core.hooksPath=/dev/null', '-c', 'fetch.fsckObjects=true',
      'fetch', '--no-tags', REMOTE, 'refs/heads/main:refs/heads/main', `refs/tags/${tag}:refs/tags/${tag}`],
    { timeout: 120_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } });
  } catch (error) {
    if (/\[rejected\]|fsck|bad object/.test(String(error.stderr))) throw new Refused(`the tag ${tag} or main was rewritten, or the download is damaged`);
    throw error; // no network
  }
  const commit = git(repo, ['rev-parse', '--verify', `refs/tags/${tag}^{commit}`]).toString().trim();
  try { git(repo, ['merge-base', '--is-ancestor', commit, 'refs/heads/main']); } catch { throw new Refused(`the commit of ${tag} is not on main`); }
  const release = readCommit(repo, commit);
  const own = describe(release);
  if (claim?.format !== 1) throw new Refused(`${tag} needs a newer installer`);
  if (claim.version !== version || own.version !== version || claim.commit !== commit) throw new Refused(`the version or the commit of ${tag} is not what the release says`);
  const paths = Object.keys(own.files);
  if (!isObject(claim.files) || Object.keys(claim.files).length !== paths.length || paths.some((path) => claim.files[path] !== own.files[path])) {
    throw new Refused(`the files of ${tag} are not the ones the release describes`);
  }
  // Only plain text from the release is ever shown.
  const line = (text) => (typeof text === 'string' ? text.replace(/[^\p{L}\p{N}\p{P}\p{Zs}+=<>|~^$€]/gu, ' ').slice(0, 200).trim() : '');
  return { release, record: { ...own, changes: { hu: line(claim.changes?.hu), en: line(claim.changes?.en) } } };
}

// ---------------------------------------------------------------- the update

const say = (hu, en) => ({ hu, en });
const inUserLanguage = (text) => (/^hu/i.test(process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || '') ? text.hu : text.en);
const command = (place, what) => `node "${join(place.state.link, 'update', 'update.mjs')}" ${what}`;

function switchedOff(place) {
  const on = (name) => /^(?:1|true|yes|on)$/i.test(process.env[name]?.trim() ?? '');
  if (/^(?:0|off|false|no)$/i.test(process.env.HASZNO_SKILL_AUTO_UPDATE?.trim() ?? '')) return 'HASZNO_SKILL_AUTO_UPDATE';
  return ['DISABLE_AUTOUPDATER', 'DISABLE_UPDATES', 'CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC'].find(on) ?? (place.state.auto === false ? 'off' : undefined);
}

/** One line when this version of the skill was made for a newer command line tool or local MCP server than the installer's copy. */
function olderTools(place, dir) {
  const { haszno } = json(join(dir, RECORD)) ?? {};
  const old = [['CLI', 'haszno-cli', haszno?.cli], ['MCP', 'haszno-mcp', haszno?.mcp]].flatMap(([name, folder, wanted]) => {
    const { version } = json(join(place.root, '..', folder, 'package.json')) ?? {};
    return numbers(wanted) && numbers(version) && compare(version, wanted) < 0 ? [`${name} ${version} → ${wanted}`] : [];
  }).join(', ');
  if (!old || place.state.told === old) return [];
  place.save({ told: old });
  return [say(`Van újabb Haszno-eszköz a gépedre: ${old}. Frissítés: futtasd újra a telepítőt.`, `A newer Haszno tool is out for this computer: ${old}. To update it, run the installer again.`)];
}

/** @returns {Promise<{hu: string, en: string}|undefined>} what the user should hear */
async function update(place, { wait = DAY, replaceChanged = false } = {}) {
  const dir = place.current();
  if (!dir) return undefined;
  const { version: installed } = json(join(dir, RECORD));
  const version = newest(JSON.parse(download(`https://api.github.com/repos/${REPO}/releases?per_page=30`, 5_000_000)), Date.now(), wait);
  // After `back` only a version newer than the one that was left.
  const { leftBehind } = place.state;
  if (!version || compare(version, installed) <= 0 || (wait && leftBehind && compare(version, leftBehind) <= 0)) return undefined;
  const changed = changedFiles(dir);
  if (changed.length && !replaceChanged) {
    if (wait && place.state.held === version) return undefined; // said once per version
    place.save({ held: version });
    const names = `${changed.slice(0, 3).join(', ')}${changed.length > 3 ? ', …' : ''}`;
    return say(`A Haszno skill ${version} verziója megjelent, de nem írtam felül, mert ezeken változtattál: ${names}. Átállás (a mostani mappa megmarad): ${command(place, 'now --replace-changed')}`,
      `Haszno skill ${version} is out. It was not installed because you changed: ${names}. To switch (your folder is kept): ${command(place, 'now --replace-changed')}`);
  }
  try {
    const { release, record } = fetchRelease(place, version);
    const { scanSkill } = await import('./scan-skill.mjs'); // of the version that is installed now
    const allow = json(join(dirname(self), 'scan-allow.json')).filter(({ file }) => file.startsWith('skills/haszno/')).map((entry) => ({ ...entry, file: placeOf(entry.file) }));
    place.put(release, record, (stage) => {
      const bad = scanSkill(stage, allow).findings.filter(({ severity, file }) => /^(?:critical|high)$/.test(severity) && !SCANNER.has(file));
      if (bad.length) throw new Refused(`the security scan stopped it: ${bad[0].rule} in ${bad[0].file}`);
    });
    place.save({ leftBehind: null, refused: null, held: null });
    const undo = command(place, 'back');
    return say(`A Haszno skill frissült: ${installed} → ${version}. ${record.changes.hu} Vissza az előzőre: ${undo}`, `The Haszno skill was updated: ${installed} → ${version}. ${record.changes.en} To go back: ${undo}`);
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    if (wait && place.state.refused === version) return undefined;
    place.save({ refused: version });
    return say(`A Haszno skill ${version} verzióját nem telepítettem, mert nem ment át az ellenőrzésen (${error.message}). Maradt a ${installed}.`,
      `Haszno skill ${version} was not installed because it did not pass the checks (${error.message}). ${installed} stays.`);
  }
}

// ---------------------------------------------------------------- commands

/** At the start of a session: says what happened since the last one and starts today's look in the background. */
function hook(place) {
  if (!place.current()) return;
  const { messages, lastCheck } = place.state;
  if (Array.isArray(messages) && messages.length) {
    place.save({ messages: [] });
    process.stdout.write(`${JSON.stringify({ systemMessage: messages.map(inUserLanguage).join('\n') })}\n`);
  }
  if (switchedOff(place) || Math.abs(Date.now() - lastCheck) < DAY) return;
  spawn(process.execPath, [self, 'check'], { detached: true, stdio: 'ignore', cwd: place.root }).unref();
}

async function check(place) {
  await place.locked(async () => {
    if (switchedOff(place) || !place.current() || Math.abs(Date.now() - place.state.lastCheck) < DAY) return;
    // Written before the look: without network, too, the next one is tomorrow.
    place.save({ lastCheck: Date.now() });
    const heard = await update(place);
    const messages = [heard, ...olderTools(place, place.current())].filter(Boolean);
    if (messages.length) place.save({ messages: [...(place.state.messages ?? []), ...messages].slice(-3) });
  });
}

function back(place) {
  const { previous } = place.state;
  const from = place.current();
  const to = previous && join(place.versions, previous);
  if (!from || !to || !existsSync(join(to, RECORD))) throw new Error('there is no earlier version to go back to');
  const [left, now] = [from, to].map((dir) => json(join(dir, RECORD)).version);
  place.point(to);
  place.save({ previous: basename(from), leftBehind: compare(left, now) > 0 ? left : null, messages: [] });
  console.log(inUserLanguage(say(`Visszaállítva: ${left} → ${now}. Magától csak a ${left} utáni verzió jön. Új munkamenettől él.`,
    `Back: ${left} → ${now}. Only a version after ${left} will be installed by itself. It counts from the next session.`)));
}

function status(place) {
  const dir = place.current();
  if (!dir) throw new Error('the skill in use is not one that the installer put in place');
  const { version, commit } = json(join(dir, RECORD));
  const { previous, lastCheck } = place.state;
  console.log(JSON.stringify({ version, commit, automatic: switchedOff(place) ? `off (${switchedOff(place)})` : 'on', previous,
    lastCheck: lastCheck ? new Date(lastCheck).toISOString() : null, changedByUser: changedFiles(dir) }, null, 2));
}

/** From install.sh: the version in the checkout goes into its own folder, and the skill's link leads there. */
function install({ from, link, noAuto, replace }) {
  const place = new Place(join(resolve(from), '..', 'skill'));
  const commit = git(from, ['rev-parse', 'HEAD']).toString().trim();
  const release = readCommit(from, commit);
  const target = resolve(link);
  mkdirSync(place.root, { recursive: true });
  const known = place.state.link;
  if (known && known !== target && place.current()) throw new Error(`the skill is already installed at ${known}`);
  // The user starts over with what GitHub has now, also after a history that was rewritten.
  rmSync(join(place.root, 'repo.git'), { recursive: true, force: true });
  place.save({ link: target, ...(noAuto && { auto: false }) });
  const there = lstatSync(target, { throwIfNoEntry: false });
  const dir = place.current();
  if (there && !dir && !(replace && there.isDirectory())) throw new Error(`not replaced: ${target}`);
  if (dir) {
    const installed = json(join(dir, RECORD));
    if (compare(release.version, installed.version) <= 0) return console.log(`skill ${installed.version}`);
    const changed = changedFiles(dir);
    if (changed.length) throw new Error(`you changed ${changed.slice(0, 3).join(', ')} in the skill, so ${release.version} was not installed. To switch (your folder is kept): ${command(place, 'now --replace-changed')}`);
  }
  // A plain copy of an earlier installer, which it found unchanged: a link cannot be put over a folder.
  if (there?.isDirectory()) rmSync(target, { recursive: true });
  mkdirSync(dirname(target), { recursive: true });
  const changes = JSON.parse(git(from, ['cat-file', 'blob', `${commit}:scripts/changes.json`]).toString())[release.version];
  place.put(release, describe(release, changes));
  place.save({ leftBehind: null, refused: null, held: null });
  console.log(`skill ${release.version}`);
}

async function main([what, ...args]) {
  if (what === 'install') {
    const value = (name) => args[args.indexOf(name) + 1];
    if (!args.includes('--from') || !args.includes('--link')) return 2;
    install({ from: value('--from'), link: value('--link'), noAuto: args.includes('--no-auto'), replace: args.includes('--replace') });
    return 0;
  }
  const place = new Place(join(dirname(self), '..', '..', '..'));
  if (basename(resolve(dirname(self), '..', '..')) !== 'versions' || !existsSync(place.stateFile)) throw new Error('this copy was not put in place by the installer');
  if (what === 'hook') hook(place);
  else if (what === 'check') await check(place);
  else if (what === 'verify') return changedFiles(join(dirname(self), '..')).length ? 1 : 0;
  else if (what === 'status') status(place);
  else if (what === 'back') { if (!await place.locked(() => back(place))) throw new Error('another session is updating the skill, try again in a minute'); }
  else if (what === 'on' || what === 'off') { place.save({ auto: what === 'on' }); console.log(`automatic: ${what}`); }
  else if (what === 'now') {
    let heard;
    // The user asked for it: no waiting day, and the version left with `back` counts too.
    if (!await place.locked(async () => { heard = await update(place, { wait: 0, replaceChanged: args.includes('--replace-changed') }); })) throw new Error('another session is updating the skill, try again in a minute');
    console.log(heard ? inUserLanguage(heard) : inUserLanguage(say('Nincs újabb verzió.', 'There is no newer version.')));
  } else {
    console.error('usage: node update.mjs status | now [--replace-changed] | back | on | off');
    return 2;
  }
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === self) {
  // The session and its background look never fail and never say why: no network is not the user's problem.
  const quiet = ['hook', 'check'].includes(process.argv[2]);
  try { process.exitCode = await main(process.argv.slice(2)); } catch (error) {
    if (!quiet) { console.error(`Haszno skill: ${error.message}`); process.exitCode = 1; }
  }
}
