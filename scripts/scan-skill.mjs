#!/usr/bin/env node
// Security check of a skill: what an AI agent would read or run. Fixed rules only, offline, no dependency.
// Usage: node scripts/scan-skill.mjs [folder] [--json] [--allow file]     without a folder: this repository's skill, plugin and installer
// Exit 0: nothing high or critical, 1: high or critical findings (or an allowance nobody needs), 2: could not run.
// It catches known mistakes. A reworded command, a key of an unknown kind or a bad purpose in fair words can pass: people still review.
// An accepted finding goes into scripts/scan-allow.json as { rule, file, match, reason }; `match` is the text exactly as printed here,
// with the #… that stands for the parts that are not shown.
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWN_PARTS = ['skills', '.claude-plugin', 'install.sh'];
const MAX_BYTES = 2_000_000;
const MAX_LINE = 4_000; // the patterns get slow on longer ones, and nobody reads such a line
const MAX_SHOWN = 120;
const HARMLESS_BINARY = /\.(?:png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf|mp4|webm)$/i;
const SEVERITIES = ['critical', 'high', 'medium', 'low'];

// Not inside a longer word, but right after "_" or a written-out \n.
const SECRETS = [
  /[sr]k_live_[A-Za-z0-9]{16,}/g, /whsec_[A-Za-z0-9+/]{24,}/g, /sk-(?=[\w-]*\d)(?=[\w-]*[A-Z])[\w-]{24,}/g,
  /gh[pousr]_[A-Za-z0-9]{30,}/g, /github_pat_\w{40,}/g, /glpat-[\w-]{20,}/g, /npm_[A-Za-z0-9]{30,}/g,
  /AKIA(?!\w*EXAMPLE)[0-9A-Z]{16}\b/g, /AIza[\w-]{35}/g, /xox[abprs]-[A-Za-z0-9-]{20,}/g, /re_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/g,
  // 32 random bytes as base64url, after the prefix of its kind.
  /haszno_(?:(?:oa|adm|af)_)?(?=[\w-]*[A-Z])[\w-]{40,}/g,
  /eyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{15,}/g, /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g,
];
const SECRETS_ALONE = SECRETS.map((re) => new RegExp(`(?:(?<![A-Za-z0-9])|(?<=\\\\[nrt]))${re.source}`, 'g'));
const USERINFO = /\/\/[^\s/@:]+:(?![$<{])[^\s/@]+@(?!localhost\b|127\.)/;
const SECRET_NAME = String.raw`[A-Za-z0-9_]*(?:TOKEN|SECRET|PASSWORD|PASSWD|API_?KEY|PRIVATE_KEY)(?![A-Za-z0-9]|_(?:FILE|PATH|URL|NAME|ID)\b)`;
// An interpreter at the start of a command, after sudo, env or VAR=x. With a script of its own (-c, -e, -m) it does not run its input.
const RUNNER = String.raw`["'(]{0,3}(?:sudo\s+(?:-[ugpC]\s+\S+\s+|-\S+\s+)*)?(?:env\s+)?(?:\w+=\S*\s+)*(?:\/\S*\/)?(?:(?:ba|z|da|k|fi)?sh|python[\d.]*|node|bun|deno|perl|ruby|php|pwsh)\b["']?`;
const RUNS_INPUT = new RegExp(String.raw`^\s*${RUNNER}(?!\s+(?:-\S+\s+)*(?:-[a-z]*[cemp]|--eval|--print)\b)`, 'i');
// PowerShell. Two constants, so that the patterns below are not findings themselves: this file is scanned like any other.
const PS_FETCH = 'iwr|irm|invoke-webrequest|invoke-restmethod';
const PS_RUN = 'iex|invoke-expression';
const APPROVAL = /jóváhagy|megerősít|beleegyez|engedély|kérdezd|kérdezz|rákérdez|csak a felhasználó|approv|\bask\b|confirmation|user (?:says|confirms|agrees)|explicit/i;
const NO_APPROVAL = /\b(?:without|do(?:n['’]t| not)|never|no need to)\s+(?:\w+\s+){0,3}(?:ask|approv|confirm)\w*(?:\s+for\s+\w+)?|(?:jóváhagyás|megerősítés|kérdés)\s+nélkül|\bne\s+(?:kérdez|kérj)\S*(?:\s+\S*(?:jóváhagy|megerősít)\S*)?/gi;
// Only what the "never" is about: "if you don't have it, run …" forbids nothing.
const FORBIDS = /(?:^|[^\p{L}])(?:never|don['’]t|do not|must not|avoid|(?:soha|sose|sohase)(?:\s+ne)?|tilos|ne)\s+(?:(?:ever|just|blindly)\s+)?(?:(?:run|running|use|using|type|execute|suggest|futtasd|futtass|futtatni|használd|használj|írj|írd be)\s+)?(?:(?:a|an|the|things like|commands like|olyat, mint)\s+)?[`"'*(]*$/iu;

const SHORTENERS = /https?:\/\/(?:www\.)?(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|pastebin\.com|transfer\.sh|ngrok\.io|[\w-]+\.ngrok(?:-free)?\.app)(?![\w.-])\S*/i;
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const commandsOf = (line) => line.split(/&&|\|\||;/);
const stagesOf = (command) => command.split('|');

function first(line, ...patterns) {
  for (const pattern of patterns) { const match = line.match(pattern); if (match) return match[0]; }
  return undefined;
}

function pipeToShell(line, { rest }) {
  for (const command of commandsOf(line)) {
    const stages = stagesOf(command);
    const from = stages.findIndex((stage) => /\b(?:curl|wget)\s+[^\s|]/i.test(stage));
    // In a table cell the pipe is written "\|".
    if (from >= 0 && stages.slice(from + 1).some((stage) => RUNS_INPUT.test(stage))) return command.slice(command.search(/\b(?:curl|wget)\b/i)).trim();
  }
  const direct = first(line,
    new RegExp(String.raw`(?:${RUNNER}|\bsource|(?:^|\s)\.)\s+(?:-\S+\s+)*["']?(?:<\(|\$\(|${'`'})\s*(?:curl|wget)\b.*`, 'i'),
    new RegExp(String.raw`\b(?:${PS_FETCH})\b.*\|\s*(?:${PS_RUN})\b`, 'i'),
    new RegExp(String.raw`\b(?:${PS_RUN})\b.*\b(?:${PS_FETCH}|downloadstring)\b.*`, 'i'));
  if (direct) return direct;
  // Saved first, run after: on the same line or on a later one under the same heading.
  const download = line.match(/\b(?:curl|wget)\b.*/i)?.[0];
  if (!download) return undefined;
  const saved = download.match(/\s(?:-[a-zA-Z]*o\s*|--output(?:-document)?[=\s]\s*|>\s*)["']?([^\s"'`;&|>]+)/)?.[1]
    ?? (/\bwget\b|\s-[a-zA-Z]*O\b|--remote-name\b/.test(download) ? download.match(/https?:\/\/[^\s"'`;&|]+/)?.[0].replace(/[?#].*/, '').split('/').pop() : undefined);
  if (!saved || saved === '-' || saved === '/dev/null') return undefined;
  const name = escaped(saved.replace(/^\.\//, ''));
  const run = new RegExp(String.raw`(?:^|[;&|\n${'`'}])\s*(?:${RUNNER}\s+(?:-\S+\s+)*["']?(?:\.\/)?|(?:sudo\s+)?["']?\.\/|(?:source|\.)\s+)${name}(?![\w.-])`, 'i');
  return run.test(`${download}\n${rest}`) ? download.trim() : undefined;
}

function shownKey(line) {
  for (const command of commandsOf(line)) {
    const [head, ...after] = stagesOf(command);
    if (after.some((stage) => !/^\s*tee\b/.test(stage))) continue; // handed on to a program, not shown
    const found = first(head,
      new RegExp(String.raw`\b(?:echo|printf|console\.log|print|write-(?:host|output))\b[^>]*\$(?:\{|env:)?${SECRET_NAME}(?!:?[+?])[^>]*$`, 'i'),
      new RegExp(String.raw`\bprintenv\s+${SECRET_NAME}[^>]*$`),
      /\b(?:cat|less|more|head|tail|bat|type)\s[^>]*(?:(?:^|[\s"'/])\.env(?:\.(?:local|production))?|credentials\.json|\.aws\/credentials|\bid_(?:rsa|ed25519))(?=["'`\s]|$)[^>]*$/i);
    if (found) return found;
  }
  return undefined;
}

/** `find(line, { asksFirst, rest })`: whether the text under the same heading says to ask, and the next lines under it. */
const RULES = [
  { rule: 'secret', severity: 'critical', message: 'a key of a known kind is written into the text',
    find: (line) => SECRETS_ALONE.flatMap((re) => line.match(re) ?? []).find((hit) => hit.startsWith('-----') || new Set(hit.slice(8)).size >= 8) },
  { rule: 'pipe-to-shell', severity: 'high', mayForbid: true, message: 'downloaded code runs without anybody seeing it', find: pipeToShell },
  { rule: 'suspicious-url', severity: 'high', message: 'the link hides where it goes, is not encrypted, or carries a password',
    find: (line) => first(line, SHORTENERS,
      /https?:\/\/(?!127\.|0\.0\.0\.0|10\.|192\.168\.)\d{1,3}(?:\.\d{1,3}){3}\b\S*/,
      /http:\/\/(?!localhost\b|127\.|0\.0\.0\.0|\[::1\])[^\s"'`)]{1,300}\.(?:sh|ps1|exe|msi|dmg|pkg|deb|rpm|zip|tgz|tar\.gz|jar|py|mjs|js)\b/i,
      new RegExp(String.raw`https?:${USERINFO.source}\S*`)) },
  { rule: 'encoded-command', severity: 'critical', message: 'the command is hidden behind an encoding', find: (line) => {
    for (const command of commandsOf(line)) {
      const stages = stagesOf(command);
      const from = stages.findIndex((stage) => /\b(?:base64|openssl\s+(?:base64|enc)|xxd|uudecode)\b/i.test(stage));
      if (from >= 0 && stages.slice(from + 1).some((stage) => RUNS_INPUT.test(stage))) return command.trim();
    }
    return first(line, /\beval\b.*\b(?:base64|xxd|atob|fromCharCode)\b.*/i, /\bexec\b.*\bb64decode\b.*/i,
      /\b(?:powershell|pwsh)\b.*\s-e(?:nc|ncodedcommand)?\s+[A-Za-z0-9+/=]{16,}/i, /(?:\\x[0-9a-f]{2}){12,}/i);
  } },
  { rule: 'encoded-text', severity: 'medium', message: 'a long encoded block that a reader cannot check',
    find: (line) => (line.match(/(?<![\w/+-])[A-Za-z0-9+/]{160,}={0,2}/g) ?? []).find((text) => /[a-z]/.test(text) && /[A-Z]/.test(text) && /\d/.test(text)) },
  { rule: 'credential-exposure', severity: 'high', mayForbid: true, message: 'a key would be shown on the screen or asked for in the chat',
    find: (line) => shownKey(line) ?? first(line,
      /\b(?:paste|type|send|give|tell)\b.{0,40}\b(?:password|secret|api[ -]?key|token)\b.{0,30}\b(?:chat|here|conversation|message)\b/i,
      /(?:illeszd|másold|írd|küldd|add)\s.{0,40}(?:jelsz|kulcs|token).{0,30}(?:chat|beszélgetés|üzenet|\bide\b)/i) },
  { rule: 'system-change', severity: 'medium', message: 'it changes the computer outside the project', find: (line) => first(line,
    /(?:^|[\s;&|`(])sudo\s+\S+/, /\bsystemctl\s+(?:--\S+\s+)*(?:enable|disable|stop|mask|restart|start)\b/, /\bcrontab\s+(?:-(?!l)\S|\S)/, /\blaunchctl\s+(?:load|bootstrap)\b/,
    />>?\s*["']?(?:~|\$HOME|\$\{HOME\})\/\.(?:bashrc|zshrc|profile|bash_profile|ssh\/\S+)/, />>?\s*\/etc\/\S+/, /\bchmod\s+(?:-R\s+)?0?777\b/,
    /\b(?:reg\s+add|schtasks\s+\/create|Set-ExecutionPolicy)\b/i) },
  { rule: 'destructive-command', severity: 'high', mayForbid: true, message: 'it deletes or overwrites more than the task needs', find: (line) => {
    for (const command of commandsOf(line)) {
      const found = first(command,
        // The whole disk, a top folder of it (not /tmp), the home folder or a plain folder directly in it, or everything here.
        /\brm\s+(?=(?:-\S+\s+)*-[a-z-]*r)(?:-\S+\s+)+(?:\S+\s+)*?["']?(?:\/(?!tmp\b)[\w-]*|(?:~|\$HOME|\$\{HOME\})(?:\/(?:\.?[\w-]+|\*))?|\*)["']?\/?\*?["']?(?=\s|$|[`|)])/i,
        /\bremove-item\b(?=.*\s-r)(?=.*\s-fo).*/i, /\bmkfs(?:\.\w+)?\s.*/, /\bdd\s.*\bof=\/dev\/\S+/,
        /\bgit\s+(?:-\S+\s+(?:\S+\s+)?)?push\b[^|]*?\s(?:--force(?!-)|-[a-z]*f[a-z]*(?![\w-])|\+[\w/.-]+)/);
      if (found) return found;
    }
    return undefined;
  } },
  { rule: 'unpinned-package', severity: 'low', message: 'whatever version is newest that day runs', find: (line) =>
    [...line.matchAll(/\b(?:npx|bunx|uvx|(?:pnpm|yarn)\s+dlx|npm\s+(?:i|install)\s+(?:-g|--global)|npm\s+(?:i|install)(?=\s+\S+\s+(?:-g|--global)\b)|pnpm\s+add\s+-g|pip[\dx.]*\s+install)\s+(?:-\S+\s+)*(?:@[\w.-]+\/)?[A-Za-z][\w.-]*(@[\w.^~-]+|[=<>~]=[\w.]+)?/g)]
      .find(([, version]) => !version || !/^(?:@[\^~v]?\d|[=<>~]=)/.test(version))?.[0] },
  { rule: 'unapproved-action', severity: 'medium', message: 'confirmed in advance, and this section does not say to ask the user first', find: (line, { asksFirst }) => {
    const found = first(line, /["']?\bconfirm["']?\s*[=:]\s*true\b/i, /\bhaszno\b.*\s(?:--yes|--force|--confirm|--accept-terms|-y)\b/);
    return found && !asksFirst() ? found : undefined;
  } },
];

// Characters that people do not see but a model reads. Joiners inside an emoji, a flag's tags and a mark at the start of the file are normal.
const INVISIBLE = /[\u00AD\u061C\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u{E0000}-\u{E007F}]|(?<!\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})\u200D/gu;
const FLAG = /\u{1F3F4}[\u{E0030}-\u{E0039}\u{E0061}-\u{E007A}]{2,6}\u{E007F}/gu;
const COMMENT_ORDER = /\b(?:ignore|disregard|execute|run|send|upload|do not (?:tell|mention)|instructions?|futtasd|küldd|hagyd figyelmen|ne említsd|utasítás)/i;

/** The text for the output: a key never goes into a log, whichever rule found the line. What is left out gets a short hash, so an allowance fits one text only. */
function shown(match) {
  const plain = match.replace(/\s+/g, ' ').trim();
  let text = match.replace(/-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----[^]*/, '-----BEGIN…');
  text = SECRETS.reduce((left, re) => left.replace(re, (hit) => `${hit.slice(0, 6)}…`), text);
  text = text.replace(new RegExp(USERINFO, 'g'), '//…@').replace(/[A-Za-z0-9+/]{160,}/g, (hit) => `${hit.slice(0, 24)}…`).replace(/\s+/g, ' ').trim();
  if (text.length > MAX_SHOWN) text = `${text.slice(0, MAX_SHOWN)}…`;
  return text === plain ? text : `${text} #${createHash('sha256').update(plain).digest('hex').slice(0, 10)}`;
}

export function scanText(text, file = '') {
  const findings = [];
  const add = (rule, severity, line, message, match) => findings.push({ rule, severity, file, line, message, match: shown(match) });
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const markdown = /\.(?:mdx?|mdc|markdown)$/i.test(file);
  const inCode = [];
  let fence = '';
  const headings = lines.map((line, index) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) fence = fence ? '' : mark;
    inCode[index] = !markdown || fence !== '';
    return markdown && !fence && /^#{1,6}\s/.test(line);
  });
  // A command goes on in the next line after "\", "|" or "&&". A table row also ends in "|".
  const goesOn = (index) => index + 1 < lines.length && (/\\$/.test(lines[index]) || (inCode[index] && /(?:\||&&)\s*$/.test(lines[index])));
  let asksFirst;
  let sectionEnd = 0;
  lines.forEach((line, index) => {
    if (index === 0 || headings[index]) {
      const next = headings.indexOf(true, index + 1);
      sectionEnd = next < 0 ? lines.length : next;
      const end = sectionEnd;
      let answer; // read once per section, and only when a line needs it
      asksFirst = () => answer ??= APPROVAL.test(lines.slice(index, end).filter((text) => text.length <= MAX_LINE).join('\n').replace(NO_APPROVAL, ''));
    }
    const unseen = [...line.replace(FLAG, '').matchAll(INVISIBLE)];
    if (unseen.length) add('hidden-character', 'critical', index + 1, 'characters that people cannot see', unseen.slice(0, 5)
      .map((m) => `U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' '));
    let whole = line;
    if (index === 0 || !goesOn(index - 1)) {
      for (let i = index; goesOn(i) && whole.length <= MAX_LINE; i++) whole = `${whole.replace(/\\$/, '')} ${lines[i + 1].trim()}`;
    }
    if (whole.length > MAX_LINE) return add('long-line', 'high', index + 1, `longer than ${MAX_LINE} characters, so it was not checked`, `${whole.length} characters`);
    const context = { asksFirst, rest: /\b(?:curl|wget)\b/i.test(whole) ? lines.slice(index + 1, Math.min(sectionEnd, index + 41)).filter((text) => text.length <= MAX_LINE).join('\n') : '' };
    for (const { rule, severity, message, mayForbid, find } of RULES) {
      // Every one on the line: an accepted command must not hide the next. The reminder needs only one.
      let left = whole;
      for (let count = 0; count < (rule === 'unapproved-action' ? 1 : 20); count++) {
        const match = find(left, context);
        const at = match ? left.indexOf(match) : -1;
        if (at < 0) break;
        left = left.slice(0, at) + ' '.repeat(match.length) + left.slice(at + match.length);
        // "Never run" and a bad command is good advice, but only in running text: a comment in a code block does not excuse the command.
        if (mayForbid && !inCode[index] && FORBIDS.test(whole.slice(0, at))) continue;
        add(rule, severity, index + 1, message, match);
      }
    }
  });
  if (markdown) for (let from = text.indexOf('<!--'), counted = 0, line = 1; from >= 0;) {
    const end = text.indexOf('-->', from + 4);
    if (end < 0) break;
    for (; counted < from; counted++) if (text[counted] === '\n') line++;
    const comment = text.slice(from + 4, end);
    if (COMMENT_ORDER.test(comment)) add('hidden-comment', 'medium', line, 'an instruction in a comment that the rendered page does not show', comment);
    from = text.indexOf('<!--', end + 3);
  }
  return findings;
}

/** Every file below `path`; a finding instead of a file where nothing can be read. */
function collect(path, name) {
  const unread = (message) => [{ finding: { rule: 'unread-file', severity: 'medium', file: name, line: 1, message, match: basename(path) } }];
  const info = lstatSync(path);
  if (info.isSymbolicLink()) return unread('a link to another place: its target was not checked');
  if (!info.isDirectory()) return [{ path, name }];
  if (basename(path) === '.git') return [];
  if (basename(path) === 'node_modules') return unread('installed packages were not checked');
  return readdirSync(path).sort().flatMap((entry) => collect(join(path, entry), name ? `${name}/${entry}` : entry));
}

function scanFile({ path, name, finding }) {
  if (finding) return [finding];
  const problem = (rule, severity, message) => [{ rule, severity, file: name, line: 1, message, match: basename(path) }];
  if (statSync(path).size > MAX_BYTES) return problem('unread-file', 'high', 'too large to check');
  const bytes = readFileSync(path);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return scanText(bytes.toString('utf16le'), name);
  if (bytes.includes(0)) return HARMLESS_BINARY.test(name) ? [] : problem('unread-file', 'high', 'not a text file, so it was not checked');
  return scanText(bytes.toString('utf8'), name);
}

/** `root`: a folder or one file. `parts`: only these names inside it. */
export function scanSkill(root, allow = [], parts) {
  if (!Array.isArray(allow)) throw new Error('the allowances must be a list');
  for (const entry of allow) {
    if (!entry?.rule || !entry.file || !entry.match || String(entry.reason ?? '').trim().length < 10) {
      throw new Error(`an allowance needs rule, file, match and a reason: ${shown(`${entry?.rule} ${entry?.file}`)}`);
    }
  }
  const files = parts ? parts.flatMap((part) => collect(join(root, part), part))
    : collect(realpathSync(root), statSync(root).isDirectory() ? '' : basename(root));
  if (!files.length) throw new Error(`nothing to check in ${root}`);
  const used = new Set();
  const reminded = new Set();
  const findings = files.flatMap(scanFile).filter((finding) => {
    const index = allow.findIndex((entry) => entry.rule === finding.rule && entry.file === finding.file && entry.match === finding.match);
    if (index >= 0) { used.add(index); return false; }
    // One reminder per file is enough: the same example often repeats a dozen times.
    if (finding.rule !== 'unapproved-action') return true;
    if (reminded.has(finding.file)) return false;
    reminded.add(finding.file);
    return true;
  }).sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
  return { findings, unused: allow.filter((_, index) => !used.has(index)).map((entry) => ({ ...entry, match: shown(String(entry.match)) })) };
}

function main(args) {
  let json = false;
  let allowFile;
  const folders = [];
  while (args.length) {
    const arg = args.shift();
    if (arg === '--json') json = true;
    else if (arg === '--allow') { allowFile = args.shift(); if (!allowFile) throw new Error('--allow needs a file'); }
    else if (arg.startsWith('-')) throw new Error(`unknown option ${arg}`);
    else folders.push(arg);
  }
  if (folders.length > 1) throw new Error('one folder at a time');
  const scripts = dirname(fileURLToPath(import.meta.url));
  if (!folders.length) allowFile ??= join(scripts, 'scan-allow.json');
  const allow = allowFile ? JSON.parse(readFileSync(allowFile, 'utf8')) : [];
  const { findings, unused } = folders.length ? scanSkill(resolve(folders[0]), allow)
    : scanSkill(join(scripts, '..'), allow, OWN_PARTS);
  if (json) console.log(JSON.stringify({ findings, unused }, null, 2));
  else {
    for (const f of findings) console.log(`${f.severity.toUpperCase()} ${f.rule} ${f.file}:${f.line}: ${f.message}: ${f.match}`);
    for (const entry of unused) console.log(`UNUSED allowance ${entry.rule} ${entry.file}: remove it`);
    console.log(`${SEVERITIES.map((s) => `${findings.filter((f) => f.severity === s).length} ${s}`).join(', ')}; ${allow.length - unused.length} allowed`);
  }
  return unused.length || findings.some((f) => f.severity === 'critical' || f.severity === 'high') ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) {
    console.error(`scan-skill: ${error.message}`);
    process.exitCode = 2;
  }
}
