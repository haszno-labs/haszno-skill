#!/usr/bin/env node
// Builds the skill for the claude.ai chat from skills/: one folder `haszno`, zipped for "Upload a skill".
// A chat has the hosted tools but no terminal, so everything about the command line is left out: code blocks, table
// columns, sentences and pages. The topic skills become pages of the one skill, so every link works after one upload.
// scripts/chat.json lists the pages to leave out and the few passages that need other words in a chat; a passage that is
// no longer in the source stops the build, so the two cannot drift apart unseen.
// Usage: node scripts/build-chat.mjs [folder] [--dropped]   writes <folder>/haszno.zip (default dist/chat; needs `zip`);
//   a `haszno` folder or haszno.zip there that this script did not make is never deleted: it stops instead
//   --dropped also prints everything that was left out, for reading over after a change
// Exit code: 0 built, 1 the text is not right for a chat (nothing is zipped), 2 it could not run
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));

/** What only makes sense in a terminal or in a coding tool. */
export const TERMINAL = /`haszno (?:[a-z<]|`)|\bhaszno (?:[a-z-]+ )+--?[a-z]|\/haszno:|`\/mcp`|(?<![\w-])--[a-z]|\bCLI\b|\b(?:npx|npm|curl|jq|bash|cron|crontab|stdin|stdout)\b|[Tt]erminál|\b[Tt]erminal\b|install\.sh|~\/|\bhooks?\b/;
const MADE_HERE = '.made-by-build-chat'; // in the folder this script writes, not in the zip: only such a folder is deleted
const GONE = '\0'; // stands for a link to a page that is left out

const COMMAND = '`(?:haszno [a-z]|\\/haszno:|\\/mcp|--[a-z])[^`]*`(?: parancs(?:ot|csal)?)?(?: \\([^()]*\\))?';
const OTHER_WAY = [
  new RegExp(`,? (?:or|and|vagy|és a|és|ill\\.|illetve)(?: the| az?| futtasd:)? (?:${COMMAND}|${GONE})`, 'g'),
  new RegExp(`(?:${COMMAND}|${GONE})(?:,? (?:or|vagy)|,) `, 'g'),
  new RegExp(`, ${GONE}| ?\\(${GONE}\\)`, 'g'),
];
const LINK = /\[([^\]]*)\]\(([^)\s]+)\)/g;
const RULES = 'haszno/references/safety.md'; // nothing may fall out of this page unseen
const isCommand = (text) => TERMINAL.test(text) || text.includes(GONE);

/** The text without its other ways through the command line, and without the sentences that are only about it. */
function clean(text, drop) {
  const kept = OTHER_WAY.reduce((all, way) => all.replace(way, ''), text).split(/(?<=[.!?][”")*]*)\s+(?=[^a-záéíóöőúüű\s])/)
    .filter((sentence) => !isCommand(sentence) || drop(sentence));
  return kept.join(' ').trim();
}

/** Markdown → blocks: { kind: 'fence' | 'heading' | 'table' | 'blank' | 'text', lines }. A list item is a block of its own. */
function blocksOf(markdown) {
  const lines = markdown.split('\n');
  const kindOf = (line) => (/^\s*```/.test(line) ? 'fence' : /^#{1,6} /.test(line) ? 'heading' : /^\s*\|/.test(line) ? 'table' : line.trim() ? 'text' : 'blank');
  const starts = (line) => /^\s*(?:> ?)*(?:[-*] |\d+\. |\*\*[^*]+:\*\*|\|)/.test(line) || /^\s*(?:> *|-{3,})$/.test(line);
  const blocks = [];
  while (lines.length) {
    const block = { kind: kindOf(lines[0]), lines: [lines.shift()] };
    if (block.kind === 'fence') do block.lines.push(lines.shift()); while (lines.length && !/^\s*```\s*$/.test(block.lines.at(-1)));
    if (block.kind === 'table') while (lines.length && kindOf(lines[0]) === 'table') block.lines.push(lines.shift());
    if (block.kind === 'text') while (lines.length && kindOf(lines[0]) === 'text' && !starts(lines[0]) && !/^\s*-{3,}$/.test(block.lines[0])) block.lines.push(lines.shift());
    blocks.push(block);
  }
  return blocks;
}

function cleanTable(lines, drop) {
  const rows = lines.map((line) => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((cell) => cell.trim()));
  const columns = rows[0].map((name, i) => i).filter((i) => !/^(?:CLI|Command|Parancs)\b/.test(rows[0][i]));
  const out = [rows[0], rows[1], ...rows.slice(2).map((row) => row.map((cell, i) => (columns.includes(i) ? clean(cell, drop) : '')))]
    .map((row) => columns.map((i) => row[i] ?? ''))
    .filter((row, i) => i < 2 || (row[0] && row.slice(1).some(Boolean)) || drop(lines[i]));
  if (isDeepStrictEqual(out, rows)) return lines;
  const indent = lines[0].match(/^\s*/)[0];
  return out.length > 2 && columns.length > 1 ? out.map((row) => `${indent}| ${row.join(' | ')} |`) : (drop(lines[0]), []);
}

/** A page without its command line parts. `drop(text)` is told about everything left out. */
export function forChat(markdown, dropped = () => {}) {
  const drop = (text) => { dropped(text); return false; };
  const out = [];
  let skipBelow = 0; // the level of a heading whose section is left out
  // „Do it like this:” with nothing after it goes too.
  const dropLeadIn = () => {
    const last = out.findLastIndex(({ kind }) => kind !== 'blank');
    if (out[last]?.kind !== 'text' || !out[last].lines[0].endsWith(':')) return;
    const text = out[last].lines[0];
    const cut = text.replace(/(^|[.!?][”")*]* )[^.!?]*:$/, '$1').trimEnd();
    drop(text.slice(cut.length));
    if (/^\s*(?:> ?)*(?:[-*]|\d+\.)?$/.test(cut)) out.splice(last, 1);
    else out[last].lines = [cut];
  };
  for (const { kind, lines } of blocksOf(markdown)) {
    const level = kind === 'heading' ? lines[0].indexOf(' ') : 0;
    if (level && level <= skipBelow) skipBelow = 0;
    if (level && !skipBelow && isCommand(lines[0])) skipBelow = level;
    if (skipBelow) {
      if (kind !== 'blank') drop(lines.join('\n'));
      continue;
    }
    let kept = lines;
    if (kind === 'fence') {
      const shell = /^\s*```(?:bash|sh|shell|console)\b/.test(lines[0]);
      const body = lines.slice(1, -1).filter((line) => (!shell && !isCommand(line)) || drop(line));
      kept = body.some((line) => line.trim()) ? [lines[0], ...body, lines.at(-1)] : [];
    } else if (kind === 'table') kept = cleanTable(lines, drop);
    else if (kind === 'text') {
      const [, prefix, text] = lines.map((line, i) => (i ? line.replace(/^\s*(?:> ?)*/, '') : line)).join(' ').match(/^(\s*(?:> ?)*(?:[-*] |\d+\. )?)(.*)$/);
      const rest = clean(text, drop);
      if (rest !== text) kept = rest ? [`${prefix}${rest}`] : [];
    }
    if (kept.length) out.push({ kind, lines: kept });
    else dropLeadIn();
  }
  // Headings that lost everything under them, from the last one up.
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i].kind !== 'heading') continue;
    const next = out.slice(i + 1).find(({ kind }) => kind !== 'blank');
    if (!next || (next.kind === 'heading' && next.lines[0].indexOf(' ') <= out[i].lines[0].indexOf(' '))) out.splice(i, 1);
  }
  return `${out.flatMap(({ lines }) => lines.map((line) => line.trimEnd())).join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

/** @returns {{ pages: Map<string, string>, problems: string[], dropped: string[] }} path inside the zip → text */
export function buildChat(source = join(root, 'skills'), { leaveOut, change } = JSON.parse(readFileSync(join(root, 'scripts', 'chat.json'), 'utf8'))) {
  const problems = [];
  const dropped = [];
  const files = readdirSync(source, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => posix.join(entry.parentPath.slice(source.length + 1).replaceAll('\\', '/'), entry.name)).sort();
  const isLeftOut = (file) => leaveOut.some((name) => file === name || (name.endsWith('/') && file.startsWith(name)));
  for (const name of leaveOut) if (!files.some((file) => file === name || file.startsWith(name))) problems.push(`chat.json: no such page: ${name}`);
  const topics = files.filter((file) => /^haszno-[a-z-]+\/SKILL\.md$/.test(file)).map((file) => dirname(file));
  const target = (file) => (topics.includes(dirname(file)) ? `haszno/references/${dirname(file)}.md` : file);

  const pages = new Map();
  for (const file of files.filter((name) => !isLeftOut(name))) {
    const [, head, body] = readFileSync(join(source, file), 'utf8').match(/^(?:---\n([^]*?)\n---\n)?([^]*)$/);
    let text = file === 'haszno/SKILL.md' ? `${head}\n${GONE}\n${body}` : body;
    for (const [from, to] of change[file] ?? []) {
      const passage = new RegExp(from.trim().split(/\s+/).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'), 'g');
      if (text.match(passage)?.length !== 1) problems.push(`chat.json: not found exactly once in ${file}: ${from}`);
      text = text.replace(passage, () => to);
    }
    const parts = file === 'haszno/SKILL.md' ? text.split(`\n${GONE}\n`) : [undefined, text];
    const relink = (all, label, link) => {
      if (/^[a-z]+:|^#/.test(link)) return all;
      const [path, anchor] = link.split('#');
      const linked = posix.join(dirname(file), path);
      if (isLeftOut(linked)) return GONE;
      return `[${label}](${posix.relative(dirname(target(file)), target(linked))}${anchor ? `#${anchor}` : ''})`;
    };
    const linked = parts[1].replace(LINK, relink)
      .replace(/`(haszno-[a-z-]+)` skill/g, (all, topic) => (topics.includes(topic) ? `[${topic}](${posix.relative(dirname(target(file)), `haszno/references/${topic}.md`)})` : all));
    const page = forChat(linked, (what) => {
      dropped.push(`${file}: ${what}`);
      if (file === RULES) problems.push(`${file}: a safety rule would be lost, give it other words in chat.json: ${what}`);
    });
    pages.set(target(file), parts[0] ? `---\n${parts[0]}\n---\n\n${page}` : page);
  }

  // An uploaded skill cannot update itself, so it knows its version and says when the server names a newer one.
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const main = 'haszno/SKILL.md';
  if (pages.has(main)) pages.set(main, `${pages.get(main)}\n## Verzió\n\nEz a feltöltött skill a ${version} verzió, és magától nem frissül. Ha a Haszno szerver bemutatkozó szövege ennél újabb skill-verziót nevez meg, a válaszod végén egyszer, egy mondatban szólj: az új fájl itt van: https://haszno.com/skill. Ha a skill és egy eszköz leírása eltér, az eszközé az érvényes.\n`);

  for (const [path, text] of pages) {
    text.split('\n').forEach((line, i) => { if (isCommand(line)) problems.push(`${path}:${i + 1}: still about the command line: ${line.trim()}`); });
    for (const [, , link] of text.matchAll(LINK)) {
      if (!/^[a-z]+:|^#|^url$/.test(link) && !pages.has(posix.join(dirname(path), link.split('#')[0]))) problems.push(`${path}: broken link: ${link}`);
    }
  }
  return { pages, problems, dropped };
}

function main(args) {
  const folder = resolve(args.find((arg) => !arg.startsWith('-')) ?? join(root, 'dist', 'chat'));
  const { pages, problems, dropped } = buildChat();
  if (args.includes('--dropped')) console.log(dropped.join('\n').replaceAll(GONE, '[page left out]'));
  if (problems.length) {
    console.error(problems.join('\n'));
    return 1;
  }
  const [built, zip] = [join(folder, 'haszno'), join(folder, 'haszno.zip')];
  if (!existsSync(join(built, MADE_HERE))) {
    const foreign = [built, zip].find((path) => lstatSync(path, { throwIfNoEntry: false }));
    if (foreign) throw new Error(`${foreign} was not made by this script (or by an older version of it): move it away, or name another folder`);
  }
  rmSync(built, { recursive: true, force: true });
  rmSync(zip, { force: true });
  mkdirSync(built, { recursive: true });
  writeFileSync(join(built, MADE_HERE), '');
  const day = new Date('2026-01-01T00:00:00Z'); // the same source gives the same file
  for (const [path, text] of pages) {
    mkdirSync(join(folder, dirname(path)), { recursive: true });
    writeFileSync(join(folder, path), text);
    utimesSync(join(folder, path), day, day);
  }
  execFileSync('zip', ['-q', '-X', '-D', 'haszno.zip', ...pages.keys()], { cwd: folder, env: { ...process.env, TZ: 'UTC' } });
  console.log(`${zip}: ${pages.size} pages`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`could not run: ${error.message}`);
    process.exitCode = 2;
  }
}
