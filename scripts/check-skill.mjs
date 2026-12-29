#!/usr/bin/env node
// Finds drift between the skill's Markdown and the real Haszno CLI / MCP server.
// Truth lives in scripts/truth.json (refresh it with scripts/update-truth.mjs).
// Usage: node scripts/check-skill.mjs [repoRoot] [truth.json]
// Exit 0: clean, 1: findings, 2: the checker could not run.
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// haszno_* strings that are not tool names. Keep this list small.
const NOT_TOOLS = new Set([
  'haszno_session', // a cookie name
]);
// Token placeholders such as haszno_xxxx.
const TOKEN_PLACEHOLDER = /^haszno_x+$/i;
// Words that may follow "haszno" in a heading or a code comment without being a command.
const NOT_COMMANDS = new Set([
  'skill', // "haszno skill" is prose
]);
// Link targets that only illustrate Markdown syntax: ![caption](url).
const PLACEHOLDER_LINKS = new Set(['url']);
// Global CLI options that may precede the command; true means the option takes a value.
const GLOBAL_OPTIONS = new Map([['--json', false], ['--api-url', true], ['--api-key', true]]);

function markdownFiles(root) {
  const walk = (dir) => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
  const readmes = readdirSync(root).filter((name) => /^README.*\.md$/.test(name)).map((name) => join(root, name));
  return [...readmes, ...['skills', 'commands', 'agents'].flatMap((dir) => walk(join(root, dir)))].sort();
}

// Marks each line as fenced code or ordinary Markdown.
function parseLines(text) {
  let fence = null;
  return text.split(/\r?\n/).map((line) => {
    const marker = line.match(/^\s*(?:>\s*|(?:[-*+]|\d+[.)])\s+)*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) {
        fence = null;
        return { line: '', code: true };
      }
      return { line, code: true };
    }
    if (marker && !(marker[1][0] === '`' && marker[2].includes('`'))) {
      fence = marker[1];
      return { line: '', code: true };
    }
    return { line, code: false };
  });
}

// A tool named with its MCP server prefix, also the plugin's own: mcp__plugin_haszno_haszno__haszno_x.
const MCP_PREFIX = /mcp__(?:plugin_haszno_)?haszno__/g;
// The frontmatter line of a command or agent that lists what it may run: "allowed-tools: Bash(haszno status:*)".
const TOOL_LIST = /^(?:allowed-tools|tools):|^\s*-\s*Bash\(/;

const CODE_SPAN = /(?<!`)(`+)(?!`)(.+?)(?<!`)\1(?!`)/g;

// The tool names in a text. A trailing "_" is a prefix or wildcard (haszno_adm_, haszno_booking_*);
// "haszno__" is an MCP server namespace.
const toolNames = (text) => [...text.replace(MCP_PREFIX, '').matchAll(/(?<![A-Za-z0-9])haszno_(?!_)[A-Za-z0-9_]+/g)]
  .map(([name]) => name).filter((name) => !name.endsWith('_') && !NOT_TOOLS.has(name) && !TOKEN_PLACEHOLDER.test(name));

/** Every tool the Markdown of this repository names. */
export const namedTools = (root) => new Set(markdownFiles(root).flatMap((file) => toolNames(readFileSync(file, 'utf8'))));

function unknownCommands(text, commands, groups) {
  const unknown = [];
  // "haszno" as a command word: not part of a path, package, domain or longer name.
  for (const match of text.matchAll(/(?<![\p{L}\p{N}_./@~-])haszno(?=[ \t])/gu)) {
    const words = text.slice(match.index + match[0].length).trim().split(/[ \t]+/);
    while (GLOBAL_OPTIONS.has(words[0]?.split('=')[0])) {
      const separateValue = GLOBAL_OPTIONS.get(words[0].split('=')[0]) && !words[0].includes('=');
      words.splice(0, separateValue ? 2 : 1);
    }
    // Alternatives such as "list/revoke" or "list\|revoke"; trailing punctuation is dropped.
    // Anything else (<cmd>, [--x], *, "…", accented prose) is a placeholder or text.
    const alternatives = (word = '') => {
      const parts = word.replace(/[`'")\].,:;!?]+$/, '').split(/\\?\||\//);
      return parts.every((part) => /^[a-z][a-z0-9-]*$/.test(part)) ? parts : [];
    };
    for (const group of alternatives(words[0])) {
      if (NOT_COMMANDS.has(group)) continue;
      const subcommands = groups.get(group);
      if (!subcommands) {
        if (!commands.has(group)) unknown.push(`haszno ${group}`);
        continue;
      }
      // A separator glued to the group ("haszno shop; ls") ends the command.
      if (/[;,.:)]$/.test(words[0])) continue;
      for (const sub of alternatives(words[1])) {
        if (!subcommands.has(sub)) unknown.push(`haszno ${group} ${sub}`);
      }
    }
  }
  return unknown;
}

// Options that the named command does not have. `text` is one command line, continuation lines included.
function unknownOptions(text, cliOptions, groups) {
  const unknown = [];
  for (const match of text.matchAll(/(?<![\p{L}\p{N}_./@~-])haszno(?=[ \t])/gu)) {
    // Quoted values may hold anything; the command ends at a separator, a comment or the next command.
    const command = text.slice(match.index + match[0].length)
      .replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '""').split(/[;&#)→]|\s\|+\s|(?<=\s)haszno\s/u)[0];
    const words = command.trim().split(/\s+/);
    while (GLOBAL_OPTIONS.has(words[0]?.split('=')[0])) {
      words.splice(0, GLOBAL_OPTIONS.get(words[0].split('=')[0]) && !words[0].includes('=') ? 2 : 1);
    }
    const name = groups.has(words[0]) ? `${words[0]} ${words[1]}` : words[0];
    if (!cliOptions?.[name]) continue;
    const options = [...cliOptions[name], ...(cliOptions[words[0]] ?? [])];
    for (const [option] of command.matchAll(/(?<![\p{L}\p{N}_./-])--[a-z][a-z0-9-]*/gu)) {
      if (options.includes(option) || GLOBAL_OPTIONS.has(option) || option === '--help') continue;
      unknown.push(`haszno ${name} ${option}`);
    }
  }
  return unknown;
}

function missingLinks(line, file) {
  const text = line.replace(CODE_SPAN, '');
  const targets = [
    ...text.matchAll(/\]\(\s*(<[^>]*>|[^()\s]*(?:\([^()\s]*\)[^()\s]*)*)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g),
    ...text.matchAll(/^\s{0,3}\[[^\]^]+\]:\s+(<[^>]*>|\S+)/g),
  ].map((match) => match[1].replace(/^<|>$/g, ''));
  return targets.filter((target) => {
    // External URLs, in-page anchors, site-absolute paths and placeholders are not checked.
    if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target) || /[<>{}]/.test(target) || PLACEHOLDER_LINKS.has(target)) return false;
    let path = target.replace(/[#?].*$/, '');
    try { path = decodeURIComponent(path); } catch { /* keep the literal text */ }
    return path !== '' && !existsSync(resolve(dirname(file), path));
  });
}

export function checkSkill(root, truth) {
  // "pending": names that the skill already uses and no published package has yet. Kept by hand, removed once released.
  const cli = [...truth.cli, ...(truth.pending?.cli ?? [])];
  const commands = new Set(cli.filter((entry) => !entry.includes(' ')));
  const groups = new Map();
  for (const entry of cli) {
    const [group, sub] = entry.split(' ');
    if (sub) groups.set(group, (groups.get(group) ?? new Set()).add(sub));
  }
  const tools = new Set([...truth.localTools, ...truth.hostedOnlyTools, ...(truth.pending?.tools ?? [])]);
  const findings = [];
  const recipes = new Map(); // recipe number → where it is, over every file of references/recipes

  for (const file of markdownFiles(root)) {
    const name = relative(root, file).split(sep).join('/');
    const lines = parseLines(readFileSync(file, 'utf8'));
    lines.forEach(({ line, code }, index) => {
      const report = (message) => findings.push({ file: name, line: index + 1, message });
      const heading = !code && /^\s{0,3}#{1,6}\s/.test(line);

      const commandTexts = code || heading
        ? [line.replace(/`/g, ';')] // a backtick ends the command, as a separator does
        : [...line.matchAll(CODE_SPAN)].map((match) => match[2]);
      if (!code && /^(commands|agents)\//.test(name) && TOOL_LIST.test(line)) {
        commandTexts.push(...[...line.matchAll(/Bash\(([^)]*)\)/g)].map((match) => match[1].replace(/:?\*$/, '')));
      }
      for (const text of commandTexts) {
        for (const command of unknownCommands(text, commands, groups)) report(`unknown command: ${command}`);
        let full = text;
        for (let next = index + 1; code && /\\\s*$/.test(full) && lines[next]?.code; next++) {
          full = `${full.replace(/\\\s*$/, ' ')}${lines[next].line}`;
        }
        for (const option of unknownOptions(full, truth.cliOptions, groups)) report(`unknown option: ${option}`);
      }

      // Tool names are checked everywhere.
      for (const tool of toolNames(line)) if (!tools.has(tool)) report(`unknown tool: ${tool}`);

      if (code) return;
      const recipe = /\/references\/recipes(\.md|\/)/.test(name) && line.match(/^## Recipe (\d+)\b/);
      if (recipe) {
        const first = recipes.get(recipe[1]);
        if (first) report(`duplicate Recipe ${recipe[1]} (first in ${first})`);
        else recipes.set(recipe[1], `${name}:${index + 1}`);
      }
      for (const target of missingLinks(line, file)) report(`broken link: ${target}`);
    });
  }
  return findings;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const scripts = dirname(fileURLToPath(import.meta.url));
  try {
    const root = resolve(process.argv[2] ?? join(scripts, '..'));
    const truth = JSON.parse(readFileSync(process.argv[3] ?? join(scripts, 'truth.json'), 'utf8'));
    const findings = checkSkill(root, truth);
    for (const { file, line, message } of findings) console.log(`${file}:${line}: ${message}`);
    console.log(findings.length ? `${findings.length} finding(s)` : 'Skill check passed');
    process.exitCode = findings.length ? 1 : 0;
  } catch (error) {
    console.error(`check-skill: ${error.message}`);
    process.exitCode = 2;
  }
}
