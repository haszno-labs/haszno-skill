#!/usr/bin/env node
// Keeps the skill that install.sh put in place up to date. The Claude Code and Codex plugins do not use this file:
// those tools update a plugin themselves.
//
// What is trusted, all of it or nothing is installed:
// - a published release of haszno-labs/haszno-skill over HTTPS; never a branch, never an older version
// - its age, twice: GitHub says that the release and its haszno-skill.json are at least a day old, and this computer saw the same
//   commit and the same haszno-skill.json at least a day ago. A date can be old while the content is new, so any change starts the day again.
//   A day has to go by on the clock of this computer and on GitHub's: one that is set forward does not shorten the wait
// - its tag, which must point to a commit that is on main, with that version in package.json; a main that was rewritten is refused
// - haszno-skill.json, which the release carries: the same version and commit, and the SHA-256 of every file
// - the security scan (scan-skill.mjs) of the version that is installed now, run on the new files
// The files come from Git, so the commit id covers them too. Nothing of the new version is run here.
// The new version gets a folder of its own next to the old one, and the skill's link moves over in one step.
// `now` is the user's own wish: it skips the day and says how old the release is. Everything else is checked.
//
// Usage: node update.mjs status | now [--replace-changed] | back | on | off
//   for the installer and the session: hook | check | verify [folder] | install --from <checkout> --link <path> [--no-auto] [--replace]
// Off switch: `off`, or HASZNO_SKILL_AUTO_UPDATE=0. Claude Code's own switches against updates count too.
// Exit: 0 fine, 1 not done (the reason is printed), 2 wrong use
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'haszno-labs/haszno-skill';
const REMOTE = `https://github.com/${REPO}.git`;
export const ASSET = 'haszno-skill.json';
const RECORD = '.haszno-release.json'; // ASSET of the installed version, kept with its files
const DAY = 24 * 60 * 60 * 1000;
const LOCK_IS_OLD = 15 * 60 * 1000;
const IGNORED = new Set([RECORD, '.DS_Store']); // written by us or by Finder, not by the user
const ALLOWANCES = 'update/scan-allow.json';
const NEEDED = ['SKILL.md', 'update/update.mjs', 'update/scan-skill.mjs', ALLOWANCES];
const MOST_BYTES = 20_000_000; // of all files of a version; the skill has less than one million
const MOST_DOWNLOAD = 64_000_000; // of Git in one go; the whole repository has two million
const LOOK_AT = 5; // releases that wait side by side; a look downloads at most twice as many that are new here
const SLACK = 60_000; // GitHub gives its time in whole seconds, so there() can be a little behind an earlier one
const LISTED = 100; // releases asked for, and remembered in state.json

const self = fileURLToPath(import.meta.url);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const json = (path) => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; } };
const numbers = (version) => /^(\d{1,6})\.(\d{1,6})\.(\d{1,6})$/.exec(version)?.slice(1).map(Number);

const parse = (text, what) => { try { return JSON.parse(text); } catch { throw new Error(`${what} cannot be read`); } };
/** Plain text on one line: no line breaks, no terminal codes, nothing that turns the direction of the text. */
const line = (text, most = 200) => (typeof text === 'string' ? text.replace(/[^\p{L}\p{M}\p{N}\p{P}\p{Zs}+=<>|~^$€→]/gu, ' ').slice(0, most).trim() : '');

/** < 0 when version a comes before b. */
export function compare(a, b) {
  const [left, right] = [numbers(a), numbers(b)];
  const at = left.findIndex((number, i) => number !== right[i]);
  return at < 0 ? 0 : left[at] - right[at];
}

class SwitchedOff extends Error {}

/** For tidying up: what cannot be read or removed stays, and stops nothing. */
const attempt = (work) => { try { work(); return true; } catch { return false; } };

/** Something that must stop the update and that the user should hear about. Never with a text out of the release in it. */
class Refused extends Error {
  /** `ownRule`: a rule of the installed version stopped it. An honest release can run into one, and then only the installer helps. */
  constructor(reason, { ownRule = false } = {}) { super(reason); this.ownRule = ownRule; }
}

// ---------------------------------------------------------------- the files of a version

/** Where a file of the repository goes in the installed skill; undefined: it is not part of it. */
function placeOf(path) {
  for (const folder of ['skills/haszno/', 'standalone/']) if (path.startsWith(folder)) return path.slice(folder.length);
  return /^scripts\/scan-(?:skill\.mjs|allow\.json)$/.test(path) ? path.replace('scripts/', 'update/') : undefined;
}

/** Without the GIT_ variables of the session: GIT_DIR and its like would lead a command into the user's own project. */
function gitEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^GIT_/i.test(name) || /^GIT_SSL_CA(?:INFO|PATH)$/.test(name)));
  return { ...env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' };
}
export const git = (dir, args, options) => execFileSync('git', ['-C', dir, ...args], { maxBuffer: 50_000_000, stdio: ['ignore', 'pipe', 'pipe'], timeout: 60_000, env: gitEnv(), ...options });

/** @returns {{ version: string, commit: string, haszno: object, files: Map<string, Buffer> }} the skill as it is in a commit */
export function readCommit(dir, commit) {
  const { version, haszno } = parse(git(dir, ['cat-file', 'blob', `${commit}:package.json`]).toString(), 'package.json') ?? {};
  if (!numbers(version)) throw new Refused(`no version in package.json of ${commit}`, { ownRule: true });
  const files = new Map();
  const seen = new Set();
  let bytes = 0;
  for (const entry of git(dir, ['ls-tree', '-r', '-l', '-z', commit]).toString().split('\0').filter(Boolean)) {
    const [, mode, id, size, path] = entry.match(/^(\d+) \w+ ([0-9a-f]+) +(\d+|-)\t([^]*)$/);
    const place = placeOf(path);
    if (place === undefined) continue;
    // No links, no odd names, and no two names that are one file on a Mac.
    if (!/^100(?:644|755)$/.test(mode) || !/^(?:[\w-][\w.-]*|\.claude-plugin)(?:\/[\w-][\w.-]*)*$/.test(place) || seen.has(place.toLowerCase())) throw new Refused('a link, or a file with an unexpected name', { ownRule: true });
    if ((bytes += Number(size)) > MOST_BYTES) throw new Refused('it is far too large', { ownRule: true });
    seen.add(place.toLowerCase());
    files.set(place, git(dir, ['cat-file', 'blob', id]));
  }
  for (const needed of NEEDED) if (!files.has(needed)) throw new Refused(`${needed} is missing from ${version}`, { ownRule: true });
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

/** One value for everything in a folder: it changes with any file, link or folder in it. */
function fingerprint(dir) {
  const parts = [];
  const walk = (folder, prefix) => {
    for (const name of readdirSync(folder).sort()) {
      if (IGNORED.has(name)) continue;
      const path = join(folder, name);
      const info = lstatSync(path);
      parts.push([prefix + name, info.isFile() ? sha256(readFileSync(path)) : info.isSymbolicLink() ? `link ${readlinkSync(path)}` : info.isDirectory() ? 'folder' : 'other']);
      if (info.isDirectory()) walk(path, `${prefix}${name}/`);
    }
  };
  walk(dir, '');
  return sha256(JSON.stringify(parts));
}

// ---------------------------------------------------------------- the place on this computer

function isGone(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return false; } catch (error) { return error.code === 'ESRCH'; }
}

/**
 * <HASZNO_HOME>/skill: versions/<version>-<commit>, state.json, repo.git, lock. In state.json:
 * link, auto; previous: { folder: the folder before it }; seen: { version: { at, commit, hash, since, there } or { since, failed }, and { refused, by } }; held, leftBehind, told, aside: { name, was },
 * lastCheck, lastError, messages.
 */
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
    const owner = (dir) => { try { return readFileSync(join(dir, 'owner'), 'utf8'); } catch { return ''; } };
    const take = () => { mkdirSync(lock); writeFileSync(join(lock, 'owner'), `${process.pid} ${hostname()}`); };
    try { take(); } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      // Left behind by a run that was killed: its process is gone, or it is too old.
      const old = `${lock}.${randomBytes(4).toString('hex')}`;
      try {
        const left = owner(lock);
        const [pid, host] = left.split(' ');
        if (Date.now() - statSync(lock).mtimeMs < LOCK_IS_OLD && !(host === hostname() && isGone(Number(pid)))) return false;
        renameSync(lock, old);
        if (owner(old) !== left) { renameSync(old, lock); return false; } // another session was faster, this is its lock
        rmSync(old, { recursive: true, force: true });
        take();
      } catch { return false; }
    }
    try { this.sweep(); await work(); } finally { rmSync(lock, { recursive: true, force: true }); }
    return true;
  }

  /** Still at work: a slow download must not look like a run that was killed. */
  alive() { utimesSync(join(this.root, 'lock'), new Date(), new Date()); }

  /** What a killed run left half-done. Only with the lock. */
  sweep() {
    for (const name of readdirSync(this.root)) if (/^stage\.[0-9a-f]{8}$/.test(name)) attempt(() => rmSync(join(this.root, name), { recursive: true, force: true }));
    const { link } = this.state;
    if (typeof link !== 'string' || !existsSync(dirname(link))) return;
    for (const name of readdirSync(dirname(link))) {
      const path = join(dirname(link), name);
      if (name.startsWith(`${basename(link)}.`) && /^[0-9a-f]{8}$/.test(name.slice(basename(link).length + 1)) && lstatSync(path).isSymbolicLink()
        && dirname(readlinkSync(path)) === this.versions) attempt(() => rmSync(path));
    }
    // The plain folder that point() put aside: only the one it wrote down, as it was then, and not while it could be the only copy.
    const { aside } = this.state;
    if (!isObject(aside) || !this.current()) return;
    const path = join(dirname(link), `${aside.name}`);
    attempt(() => {
      if (basename(path) === aside.name && aside.name.startsWith(`.${basename(link)}.`) && lstatSync(path, { throwIfNoEntry: false })?.isDirectory() && fingerprint(path) === aside.was) rmSync(path, { recursive: true });
    });
    this.save({ aside: null });
  }

  /**
   * Moves the skill's link in one step: whoever opens the skill after it gets the new version. A session that has read some pages of the
   * old one goes on with the pages of the new one. `folder`: a plain folder is there and may go, once the link is in its place.
   */
  point(dir, folder = false) {
    const { link } = this.state;
    const next = `${link}.${randomBytes(4).toString('hex')}`;
    const aside = join(dirname(link), `.${basename(next)}`);
    symlinkSync(dir, next);
    try {
      if (folder) {
        // For sweep(), should this be killed. A folder that cannot be read whole is not written down, so it is never removed there.
        if (!attempt(() => this.save({ aside: { name: basename(aside), was: fingerprint(link) } }))) this.save({ aside: null });
        renameSync(link, aside);
      }
      renameSync(next, link);
    } catch (error) {
      if (folder && existsSync(aside) && !lstatSync(link, { throwIfNoEntry: false })) renameSync(aside, link);
      rmSync(next, { force: true });
      throw error;
    }
    if (!folder) return;
    if (!attempt(() => rmSync(aside, { recursive: true }))) console.error(`Haszno skill: the old copy could not be removed: ${line(aside, 500)}`);
    this.save({ aside: null });
  }

  /** The folder before the one in use. */
  previous() {
    const { previous } = this.state;
    const name = isObject(previous) ? previous[basename(this.current() ?? '')] : undefined;
    return typeof name === 'string' && basename(name) === name && existsSync(join(this.versions, name, RECORD)) ? join(this.versions, name) : undefined;
  }

  /** Writes the files into a new folder, lets `accept` look at them, then switches over. */
  put(release, record, { accept = () => {}, folder = false } = {}) {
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
    // Per folder, so that `back` is right too when this is killed before or after the switch.
    if (old) this.save({ previous: { ...this.state.previous, [basename(dir)]: basename(old) } });
    this.point(dir, folder);
    this.save({ previous: old ? { [basename(dir)]: basename(old) } : {} });
    this.tidy([basename(dir), old && basename(old)]);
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

function download(url, most, ...options) {
  // -q: a personal .curlrc could switch the certificate check off. A proxy from the environment still works.
  try {
    return execFileSync('curl', ['-q', '--silent', '--show-error', '--fail', '--location', '--max-redirs', '3', '--proto', '=https', '--proto-redir', '=https',
      '--max-time', '30', '--max-filesize', String(most), '--user-agent', 'haszno-skill-update', ...options, url], { maxBuffer: most + 100_000, timeout: 40_000, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) { throw new Error(`curl did not get ${basename(new URL(url).pathname)}: ${line(String(error.stderr ?? '')) || error.code || error.status}`); }
}

/** The list of releases, and a clock that starts at the time in GitHub's answer. The clock of this computer cannot move it. */
function askGitHub() {
  let bytes = download(`https://api.github.com/repos/${REPO}/releases?per_page=${LISTED}`, 5_000_000, '--include');
  const from = performance.now();
  let head = '';
  // A proxy's answer and a redirect have a head of their own; the last one counts.
  while (bytes.subarray(0, 5).toString() === 'HTTP/' && bytes.includes('\r\n\r\n')) {
    const end = bytes.indexOf('\r\n\r\n');
    head = bytes.subarray(0, end).toString();
    bytes = bytes.subarray(end + 4);
  }
  const date = Date.parse(/^date: *(.+)$/im.exec(head)?.[1]);
  if (Number.isNaN(date)) throw new Error('GitHub did not say what time it is');
  return { releases: parse(bytes.toString(), 'the list of releases'), there: () => Math.floor(date + performance.now() - from) };
}

/** Why Git could not download, in words of our own: its message can hold text of the other side. */
export function whyNot({ code, signal, status, stderr }) {
  const text = String(stderr ?? '');
  if (code === 'ENOENT' || status === 127) return 'git was not found';
  if (code === 'ETIMEDOUT') return 'it took too long';
  if (signal === 'SIGXFSZ' || /died of signal (?:25|31)\b|file (?:too large|size limit exceeded)/i.test(text)) return 'it is too large';
  if (/no space left|quota exceeded/i.test(text)) return 'the disk is full';
  if (/permission denied|read-only file system/i.test(text)) return 'its folder cannot be written';
  if (/couldn't find remote ref/i.test(text)) return 'GitHub does not have the tag or main';
  if (/certificate|\bSSL\b|\bTLS\b/i.test(text)) return 'the secure connection to GitHub failed';
  if (/could not resolve|connect|timed out|early EOF|hung up/i.test(text)) return 'no connection to GitHub';
  return `git stopped with ${status ?? signal ?? code}`;
}

/** The published versions, oldest first. `at`: when the release or its ASSET was last put there; the release's own date alone says little. */
export function published(releases) {
  if (!Array.isArray(releases)) return [];
  return releases.flatMap((release) => {
    if (!isObject(release) || release.draft !== false || release.prerelease !== false || typeof release.tag_name !== 'string') return [];
    const version = release.tag_name.startsWith('v') ? release.tag_name.slice(1) : '';
    const assets = Array.isArray(release.assets) ? release.assets.filter((asset) => asset?.name === ASSET) : [];
    if (!numbers(version) || assets.length !== 1) return [];
    const at = Math.max(...[release.published_at, assets[0].created_at, assets[0].updated_at].map((date) => Date.parse(date)));
    return Number.isNaN(at) ? [] : [{ version, at }];
  }).sort((a, b) => compare(a.version, b.version));
}

function fetchRelease(place, version) {
  const tag = `v${version}`;
  const bytes = download(`https://github.com/${REPO}/releases/download/${tag}/${ASSET}`, 1_000_000);
  const claim = parse(bytes.toString(), ASSET);
  const repo = join(place.root, 'repo.git');
  if (!existsSync(join(repo, 'HEAD'))) git(place.root, ['init', '--quiet', '--bare', repo]);
  try {
    // HTTPS only, no sign-in, no hooks, nothing left running. Without "+" Git refuses a main that was rewritten since the last look. A tag
    // that moved is taken as it is now: update() compares its commit with the one it saw. Git has no size limit, the shell has one for every
    // file that is written (in blocks of 512 or 1024 bytes).
    execFileSync('sh', ['-c', `ulimit -f ${MOST_DOWNLOAD / 1024}; exec git "$@"`, 'sh', '-C', repo, '-c', 'protocol.allow=never', '-c', 'protocol.https.allow=always', '-c', 'http.sslVerify=true',
      '-c', 'credential.helper=', '-c', 'core.hooksPath=/dev/null', '-c', 'fetch.fsckObjects=true', '-c', 'gc.auto=0',
      'fetch', '--no-tags', REMOTE, 'refs/heads/main:refs/heads/main', `+refs/tags/${tag}:refs/tags/${tag}`],
    { env: gitEnv(), timeout: 120_000, maxBuffer: 50_000_000, stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    const packs = join(repo, 'objects', 'pack');
    let cutOff = false; // Git itself does not say that the shell stopped it
    for (const name of existsSync(packs) ? readdirSync(packs) : []) {
      if (!name.startsWith('tmp_')) continue;
      cutOff ||= statSync(join(packs, name)).size >= MOST_DOWNLOAD / 1024 * 512;
      rmSync(join(packs, name), { force: true });
    }
    if (/\[rejected\]|fsck|bad object/.test(String(error.stderr))) throw new Refused(`main was rewritten, or the download of ${tag} is damaged`);
    throw new Error(`git did not get ${tag}: ${cutOff ? 'it is too large' : whyNot(error)}`);
  }
  const commit = git(repo, ['rev-parse', '--verify', `refs/tags/${tag}^{commit}`]).toString().trim();
  try { git(repo, ['merge-base', '--is-ancestor', commit, 'refs/heads/main']); } catch { throw new Refused(`the commit of ${tag} is not on main`); }
  const release = readCommit(repo, commit);
  const own = describe(release);
  if (claim?.format !== 1) throw new Refused(`${tag} needs a newer installer`, { ownRule: true });
  if (claim.version !== version || own.version !== version || claim.commit !== commit) throw new Refused(`the version or the commit of ${tag} is not what the release says`);
  const paths = Object.keys(own.files);
  if (!isObject(claim.files) || Object.keys(claim.files).length !== paths.length || paths.some((path) => claim.files[path] !== own.files[path])) {
    throw new Refused(`the files of ${tag} are not the ones the release describes`);
  }
  return { version, commit, hash: sha256(bytes), release, record: { ...own, changes: { hu: line(claim.changes?.hu), en: line(claim.changes?.en) } } };
}

/** The scan of the installed version, for the files of a new one. */
export async function scanner() {
  const { scanSkill, scanText } = await import('./scan-skill.mjs');
  const known = json(join(dirname(self), 'scan-allow.json'));
  return (stage) => {
    const allow = known.flatMap((entry) => { const file = placeOf(entry.file); return file ? [{ ...entry, file }] : []; });
    // The new list of allowances quotes what it allows, and the look after this one goes by it. The quotes that are known are left out,
    // the rest is read like any file, and nothing new may be allowed in a file of the skill.
    const text = readFileSync(join(stage, ALLOWANCES), 'utf8');
    const next = parse(text, 'scan-allow.json');
    const same = (a, b) => a.rule === b.rule && a.file === b.file && a.match === b.match;
    if (!Array.isArray(next) || !next.every((entry) => typeof entry?.file === 'string' && (!placeOf(entry.file) || known.some((one) => same(one, entry))))) {
      throw new Refused('it would let the next security scan pass over something', { ownRule: true });
    }
    const rest = known.reduce((left, { match }) => left.replaceAll(JSON.stringify(match), '""'), text);
    const findings = [...scanSkill(stage, allow).findings.filter(({ file }) => file !== ALLOWANCES), ...scanText(rest, ALLOWANCES)];
    const bad = findings.find(({ severity }) => /^(?:critical|high)$/.test(severity));
    if (bad) throw new Refused(`the security scan stopped it: ${bad.rule}`, { ownRule: true });
  };
}

// ---------------------------------------------------------------- the update

const say = (hu, en) => ({ hu: line(hu, 2000), en: line(en, 2000) });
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

function age(at, now) {
  const hours = Math.floor((now - at) / (60 * 60 * 1000));
  if (hours < 1) return say('Kevesebb mint egy órája került ki.', 'It was put there less than an hour ago.');
  if (hours < 48) return say(`${hours} órája került ki.`, `It was put there ${hours} hours ago.`);
  return say(`${Math.floor(hours / 24)} napja került ki.`, `It was put there ${Math.floor(hours / 24)} days ago.`);
}

/** Looks for a new version and installs it. `asked`: the user wants it now, so no waiting. `tell` gets what the user should hear. */
async function update(place, tell, { asked = false, replaceChanged = false } = {}) {
  const dir = place.current();
  if (!dir) return;
  const { version: installed } = json(join(dir, RECORD));
  // After `back` only a version newer than the one that was left, unless the user asks.
  const { leftBehind } = place.state;
  const floor = !asked && numbers(leftBehind) && compare(leftBehind, installed) > 0 ? leftBehind : installed;
  const { releases, there } = askGitHub();
  const newer = published(releases).filter(({ version }) => compare(version, floor) > 0);
  // Kept also when a version is gone from the list: it could come back with something else in it. What was seen last stays longest, so
  // nobody can fill this up for good; a version that is forgotten waits its day again.
  const seen = Object.fromEntries(Object.entries(isObject(place.state.seen) ? place.state.seen : {}).filter(([version, one]) => numbers(version) && isObject(one) && compare(version, installed) > 0));
  // The next look is a day after this moment, so that what was first seen now is a day old by then.
  const remember = () => place.save({ ...(!asked && { lastCheck: Date.now() }), seen: Object.fromEntries(Object.entries(seen).sort(([, a], [, b]) => (b.since || 0) - (a.since || 0)).slice(0, LISTED)) });

  const refuse = (version, { message: reason, ownRule }, entry) => {
    const heard = seen[version]?.refused === reason;
    seen[version] = { since: Date.now(), ...entry, refused: reason, by: installed };
    if (asked || !heard) {
      const [hu, en] = ownRule ? [' Várd meg a következő verziót, vagy ha ebben megbízol, futtasd újra a telepítőt: az ezt nem ellenőrzi.', ' Wait for the next version, or run the installer again if you trust this one: the installer does not check this.'] : ['', ''];
      tell(say(`A Haszno skill ${version} verzióját nem telepítettem, mert nem ment át az ellenőrzésen (${reason}). Maradt a ${installed}.${hu}`,
        `Haszno skill ${version} was not installed because it did not pass the checks (${reason}). ${installed} stays.${en}`));
    }
    remember();
  };

  let failed;
  /** Downloads a version and compares it with what this computer saw before. */
  const see = ({ version, at }) => {
    try {
      place.alive();
      const one = fetchRelease(place, version);
      const before = seen[version];
      const same = before?.commit === one.commit && before.hash === one.hash;
      if (before?.commit && !same) {
        tell(asked ? say(`Figyelem: a Haszno skill ${version} verzióját kicserélték a GitHubon, mióta ez a gép először látta.`, `Careful: Haszno skill ${version} was replaced on GitHub after this computer first saw it.`)
          : say(`A Haszno skill ${version} verzióját kicserélték a GitHubon, mióta ez a gép először látta. Nem telepítettem, az egynapos várakozás újraindul.`,
            `Haszno skill ${version} was replaced on GitHub after this computer first saw it. It was not installed, and the wait of one day starts again.`));
      }
      // A time that is still to come was written with a wrong clock.
      seen[version] = same && before.since <= Date.now() && before.there <= there() + SLACK ? { ...before, at } : { at, commit: one.commit, hash: one.hash, since: Date.now(), there: there() };
      remember();
      return one;
    } catch (error) {
      if (error instanceof Refused) refuse(version, error);
      else if (asked) throw error;
      else {
        failed = error; // the other versions still get their look, the older ones too: this one counts as seen
        if (!seen[version]?.commit) { seen[version] = { since: Date.now(), failed: true }; remember(); }
      }
      return undefined;
    }
  };
  const newestFirst = [...newer].reverse();
  const stopped = ({ refused, by }) => refused !== undefined && by === installed; // the same rules would stop it again
  if (!asked) {
    const before = { ...seen };
    // The newest ones that can still be installed. Those that were refused do not count: a copy that is far behind gets to an older
    // version that it does accept, and from there on.
    let [open, downloads] = [0, 0];
    for (const listed of newestFirst) {
      if (open === LOOK_AT || downloads === 2 * LOOK_AT) break;
      if (!seen[listed.version]) { see(listed); downloads++; }
      if (seen[listed.version]?.commit && !stopped(seen[listed.version])) open++;
    }
    // What waits is not downloaded again before its day is over, unless GitHub shows another date for it, or the time of its first look
    // is still to come: then a clock was wrong. One that was refused or not
    // downloaded before it could wait gets another try, in turn.
    const inFuture = ({ since, there: sinceThere }) => since > Date.now() || sinceThere > there() + SLACK;
    newestFirst.filter(({ version, at }) => before[version]?.commit && (before[version].at !== at || inFuture(before[version]))).slice(0, LOOK_AT).forEach(see);
    newestFirst.filter(({ version }) => before[version] && !before[version].commit).sort((a, b) => (before[a.version].since || 0) - (before[b.version].since || 0)).slice(0, LOOK_AT).forEach(see);
  }

  const isDue = ({ version, at }) => {
    const { commit, since, there: sinceThere } = seen[version] ?? {};
    return commit !== undefined && !stopped(seen[version])
      && Date.now() - since >= DAY && there() - sinceThere >= DAY && Date.now() - at >= DAY && there() - at >= DAY;
  };
  for (const listed of asked ? newestFirst.slice(0, 2 * LOOK_AT) : newestFirst.filter(isDue)) {
    const { version, at } = listed;
    const changed = changedFiles(dir);
    if (!asked && changed.length && place.state.held === version) break; // said once per version
    const one = see(listed);
    if (!one || !(asked || isDue(listed))) continue;
    const { release, record } = one;
    if (changed.length && !replaceChanged) {
      place.save({ held: version });
      const names = `${changed.slice(0, 3).join(', ')}${changed.length > 3 ? ', …' : ''}`;
      tell(say(`A Haszno skill ${version} verziója megjelent, de nem írtam felül, mert ezeken változtattál: ${names}. Átállás (a mostani mappa megmarad): ${command(place, 'now --replace-changed')}`,
        `Haszno skill ${version} is out. It was not installed because you changed: ${names}. To switch (your folder is kept): ${command(place, 'now --replace-changed')}`));
      break;
    }
    try {
      const scan = await scanner();
      place.put(release, record, { accept: (stage) => {
        scan(stage);
        if (!asked && switchedOff(place)) throw new SwitchedOff(); // while this was running
      } });
    } catch (error) {
      if (error instanceof SwitchedOff) return;
      if (!(error instanceof Refused)) throw error;
      refuse(version, error, seen[version]);
      continue; // an older one that is new here too may be fine
    }
    place.save({ leftBehind: null, held: null, seen: Object.fromEntries(Object.entries(seen).filter(([one]) => compare(one, version) > 0)) });
    const undo = command(place, 'back');
    const [hu, en] = asked ? [` ${age(at, there()).hu}`, ` ${age(at, there()).en}`] : ['', ''];
    tell(say(`A Haszno skill frissült: ${installed} → ${version}.${hu} ${record.changes.hu} Vissza az előzőre: ${undo}`, `The Haszno skill was updated: ${installed} → ${version}.${en} ${record.changes.en} To go back: ${undo}`));
    break;
  }
  if (failed) throw failed;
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
    const tell = (text) => place.save({ messages: [...(place.state.messages ?? []), text].slice(-5) });
    let lastError = null;
    try { await update(place, tell); } catch (error) { lastError = `${new Date().toISOString()} ${line(error.message)}`; }
    place.save({ lastError });
    olderTools(place, place.current()).forEach(tell);
  });
}

function back(place) {
  const from = place.current();
  const to = place.previous();
  if (!from || !to) throw new Error('there is no earlier version to go back to');
  const [left, now] = [from, to].map((dir) => json(join(dir, RECORD)).version);
  place.save({ previous: { ...place.state.previous, [basename(to)]: basename(from) } });
  place.point(to);
  place.save({ previous: { [basename(to)]: basename(from) }, leftBehind: compare(left, now) > 0 ? left : null, messages: [] });
  console.log(inUserLanguage(say(`Visszaállítva: ${left} → ${now}. Magától csak a ${left} utáni verzió jön. Új munkamenettől él.`,
    `Back: ${left} → ${now}. Only a version after ${left} will be installed by itself. It counts from the next session.`)));
}

function status(place) {
  const dir = place.current();
  if (!dir) throw new Error('the skill in use is not one that the installer put in place');
  const { version, commit } = json(join(dir, RECORD));
  const { lastCheck, lastError, seen } = place.state;
  const previous = place.previous();
  // The versions that wait for their day, or did not pass.
  const waiting = Object.entries(isObject(seen) ? seen : {}).filter(([one]) => numbers(one) && compare(one, version) > 0)
    .map(([one, { since, refused, failed }]) => `${one}: ${refused ? `refused, ${line(refused)}` : failed ? 'could not be downloaded' : `first seen ${new Date(since).toISOString()}`}`);
  console.log(JSON.stringify({ version, commit, automatic: switchedOff(place) ? `off (${switchedOff(place)})` : 'on', previous: previous ? basename(previous) : null,
    lastCheck: lastCheck ? new Date(lastCheck).toISOString() : null, lastError: lastError ? line(lastError, 300) : null, waiting,
    changedByUser: changedFiles(dir).map((path) => line(path)) }, null, 2));
}

/** From install.sh: the version in the checkout goes into its own folder, and the skill's link leads there. */
async function install({ from, ...options }) {
  const place = new Place(join(resolve(from), '..', 'skill'));
  mkdirSync(place.root, { recursive: true });
  if (!await place.locked(() => installFrom(place, from, options))) throw new Error(BUSY);
}

function installFrom(place, from, { link, noAuto, replace }) {
  const commit = git(from, ['rev-parse', 'HEAD']).toString().trim();
  const release = readCommit(from, commit);
  const target = resolve(link);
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
  mkdirSync(dirname(target), { recursive: true });
  const changes = JSON.parse(git(from, ['cat-file', 'blob', `${commit}:scripts/changes.json`]).toString())[release.version];
  // A folder is a plain copy of an earlier installer, which it found unchanged. It goes when the new version is in its place.
  place.put(release, describe(release, changes), { folder: there?.isDirectory() === true });
  place.save({ leftBehind: null, held: null });
  console.log(`skill ${release.version}`);
}

const BUSY = 'another session is updating the skill, try again in a minute';

async function main([what, ...args]) {
  if (what === 'install') {
    const value = (name) => args[args.indexOf(name) + 1];
    if (!args.includes('--from') || !args.includes('--link')) return 2;
    await install({ from: value('--from'), link: value('--link'), noAuto: args.includes('--no-auto'), replace: args.includes('--replace') });
    return 0;
  }
  const place = new Place(join(dirname(self), '..', '..', '..'));
  if (basename(resolve(dirname(self), '..', '..')) !== 'versions' || !existsSync(place.stateFile)) throw new Error('this copy was not put in place by the installer');
  if (what === 'hook') hook(place);
  else if (what === 'check') await check(place);
  else if (what === 'verify') return changedFiles(args[0] ? resolve(args[0]) : join(dirname(self), '..')).length ? 1 : 0;
  else if (what === 'status') status(place);
  else if (what === 'back') { if (!await place.locked(() => back(place))) throw new Error(BUSY); }
  else if (what === 'on' || what === 'off') { place.save({ auto: what === 'on' }); console.log(`automatic: ${what}`); }
  else if (what === 'now') {
    const heard = [];
    const options = { asked: true, replaceChanged: args.includes('--replace-changed') };
    try { if (!await place.locked(() => update(place, (text) => heard.push(text), options))) throw new Error(BUSY); } finally { heard.forEach((text) => console.log(inUserLanguage(text))); }
    if (!heard.length) console.log(inUserLanguage(say('Nincs újabb verzió.', 'There is no newer version.')));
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
    if (!quiet) { console.error(`Haszno skill: ${line(error.message, 500)}`); process.exitCode = 1; }
  }
}
