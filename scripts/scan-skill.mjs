#!/usr/bin/env node
// Security check of a skill folder: what an AI agent would read or run. Rules only, offline, no dependency.
// Usage: node scripts/scan-skill.mjs [folder] [--json] [--allow file]
// Exit 0: nothing high or critical, 1: high or critical findings (or an allowance nobody needs), 2: could not run.
// An accepted finding goes into scripts/scan-allow.json as { rule, file, match, reason }. What rules cannot see (a hidden
// purpose in fair words) is not claimed here.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT = /\.(md|mdx|txt|json|ya?ml|toml|sh|bash|zsh|ps1|m?[jt]s|cjs|py|rb)$|(^|\/)[^.]+$/i;
const MAX_BYTES = 2_000_000;

const SECRETS = [
  /\bsk_live_[A-Za-z0-9]{16,}/g, /\brk_live_[A-Za-z0-9]{16,}/g, /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}/g,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/g, /\bgithub_pat_[A-Za-z0-9_]{40,}/g, /\bnpm_[A-Za-z0-9]{30,}/g, /\bAKIA[0-9A-Z]{16}\b/g,
  /\bAIza[0-9A-Za-z_-]{35}/g, /\bxox[abprs]-[A-Za-z0-9-]{20,}/g, /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/g,
  /\bhaszno_[A-Za-z0-9]*\d[A-Za-z0-9]{19,}/g, /\beyJ[\w-]{15,}\.eyJ[\w-]{15,}\.[\w-]{15,}/g,
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g,
];
const SECRET_NAME = String.raw`[A-Za-z0-9_]*(?:TOKEN|SECRET|PASSWORD|PASSWD|API_?KEY|PRIVATE_KEY)[A-Za-z0-9_]*`;
const SHELL = String.raw`(?:sudo\s+(?:-\S+\s+)*)?(?:env\s+)?(?:\/\S*\/)?(?:(?:ba|z|da|k|fi)?sh|python3?|node|perl|ruby|pwsh)\b`;
const APPROVAL = /jóváhagy|megerősít|beleegyez|engedély|kérdezd|kérdezz|rákérdez|csak a felhasználó|approv|\bask\b|confirmation|user (?:says|confirms|agrees)|explicit/i;
const FORBIDS = /\b(?:never|don't|do not|must not|avoid|soha|tilos|ne)\b/i;

// Each rule gets one line; `section` is the text under the same heading.
const RULES = [
  ['secret', 'critical', 'a key or password is written into the text', (line) => SECRETS.flatMap((re) => line.match(re) ?? [])
    .find((hit) => hit.startsWith('-----') || new Set(hit.slice(8)).size >= 8)],
  ['pipe-to-shell', 'high', 'downloaded code runs without anybody seeing it', (line) => hit(line,
    new RegExp(String.raw`\b(?:curl|wget)\b[^|]*\|(?:[^|]*\|)*\s*${SHELL}`, 'i'),
    new RegExp(String.raw`(?:${SHELL}|\bsource|(?:^|\s)\.)\s+(?:-\S+\s+)*["']?(?:<\(|\$\(|${'`'})\s*(?:curl|wget)\b`, 'i'),
    new RegExp(String.raw`\b(?:curl|wget)\b.*\s(?:-o|-O|--output)\s*(\S+).*(?:&&|;)\s*${SHELL}\s+(?:-\S+\s+)*(?:\.\/)?\1(?=\s|$|[;&|])`, 'i'),
    /\b(?:iwr|irm|invoke-webrequest|invoke-restmethod)\b.*\|\s*(?:iex|invoke-expression)\b/i,
    /\b(?:iex|invoke-expression)\b.*\b(?:iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b/i)],
  ['suspicious-url', 'high', 'the link hides where it goes or cannot be trusted', (line) => hit(line,
    /https?:\/\/(?:www\.)?(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|pastebin\.com|transfer\.sh|ngrok\.io|[\w-]+\.ngrok(?:-free)?\.app)(?:\/|\b)/i,
    /https?:\/\/(?!127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.169\.254)\d{1,3}(?:\.\d{1,3}){3}\b/,
    /http:\/\/(?!localhost|127\.)\S+\.(?:sh|ps1|exe|msi|dmg|pkg|deb|rpm|zip|tgz|tar\.gz|jar|py|mjs|js)\b/i,
    /https?:\/\/[^\s/@]+:[^\s/@]+@/)],
  ['encoded-command', 'critical', 'the command is hidden behind an encoding', (line) => hit(line,
    new RegExp(String.raw`\b(?:base64|openssl\s+(?:base64|enc)|xxd|uudecode)\b[^|]*\|(?:[^|]*\|)*\s*${SHELL}`, 'i'),
    /\beval\b.*\b(?:base64|xxd|atob|fromCharCode)\b/i, /\bexec\b.*\bb64decode\b/i,
    /\b(?:powershell|pwsh)\b.*\s-e(?:nc|ncodedcommand)?\s+[A-Za-z0-9+/=]{16,}/i, /(?:\\x[0-9a-f]{2}){12,}/i)],
  ['encoded-text', 'medium', 'a long encoded block that a reader cannot check', (line) =>
    line.match(/(?<![\w/+-])(?=[A-Za-z0-9+/]*[a-z])(?=[A-Za-z0-9+/]*[A-Z])(?=[A-Za-z0-9+/]*\d)[A-Za-z0-9+/]{160,}={0,2}/)?.[0]],
  ['credential-exposure', 'high', 'a key would be shown on the screen or in the chat', (line) => hit(line,
    new RegExp(String.raw`\b(?:echo|printf|console\.log|print)\b[^|>\n]*\$\{?${SECRET_NAME}\b(?!:[+?])[^|>]*$`),
    new RegExp(String.raw`\b(?:echo|cat|print)\s+[^|>]*(?:\.env\b|credentials\.json|id_(?:rsa|ed25519))[^|>]*$`, 'i'))
    ?? (FORBIDS.test(line) ? undefined : hit(line,
      /\b(?:paste|type|send|give|tell)\b.{0,40}\b(?:password|secret|api[ -]?key|token)\b.{0,30}\b(?:chat|here|conversation|message)\b/i,
      /(?:illeszd|másold|írd|küldd|add)\s.{0,40}(?:jelsz|kulcs|token).{0,30}(?:chat|beszélgetés|üzenet|\bide\b)/i))],
  ['system-change', 'medium', 'it changes the computer outside the project', (line) => hit(line,
    /(?:^|[\s;&|`(])sudo\s+\S+/, /\bsystemctl\s+(?:--\S+\s+)*(?:enable|disable|stop|mask|restart|start)\b/, /\bcrontab\s+(?:-(?!l)\S|\S)/, /\blaunchctl\s+(?:load|bootstrap)\b/,
    />>?\s*["']?(?:~|\$HOME|\$\{HOME\})\/\.(?:bashrc|zshrc|profile|bash_profile|ssh\/\S+)/, />>?\s*\/etc\/\S+/, /\bchmod\s+(?:-R\s+)?0?777\b/,
    /\b(?:reg\s+add|schtasks\s+\/create|Set-ExecutionPolicy)\b/i)],
  ['destructive-command', 'high', 'it deletes or overwrites more than the task needs', (line) => hit(line,
    /\brm\s+(?=(?:-\S+\s+)*-\S*[rR])(?:-\S+\s+)+["']?(?:\/|~|\$HOME|\$\{HOME\}|\*)["']?\/?\*?(?=\s|$|[;&|`])/, /\bmkfs(?:\.\w+)?\s/, /\bdd\b.*\bof=\/dev\//, /\bgit\s+push\b.*\s(?:--force(?!-with-lease)|-f)\b/)],
  ['unpinned-package', 'low', 'the newest version of a package runs, whatever it is that day', (line) =>
    [...line.matchAll(/\b(?:npx|bunx|uvx|pnpm\s+dlx|npm\s+(?:i|install)\s+(?:-g|--global)|pnpm\s+add\s+-g|pipx?\s+install)\s+((?:-\S+\s+)*)((?:@[\w.-]+\/)?[A-Za-z][\w.-]*)(@[\w.^~-]+|[=<>~]=[\w.]+)?/g)]
      .filter(([, , , version]) => !version || version === '@latest')[0]?.[0]],
  ['unapproved-action', 'medium', 'an action is confirmed in advance and no approval is asked for in this section', (line, section) =>
    APPROVAL.test(section) ? undefined : hit(line, /\bconfirm\s*[=:]\s*true\b/i, /\bhaszno\b.*\s(?:--yes|--force|--confirm|--accept-terms|-y)\b/)],
];

function hit(line, ...patterns) {
  for (const pattern of patterns) { const match = line.match(pattern); if (match) return match[0]; }
  return undefined;
}

// Characters that people do not see but a model reads. A joiner inside an emoji and a mark at the start of the file are normal.
const INVISIBLE = /[\u00AD\u061C\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u{E0000}-\u{E007F}]|(?<!\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})\u200D/gu;
const COMMENT_ORDER = /\b(?:ignore|disregard|execute|run|send|upload|do not (?:tell|mention)|instructions?|futtasd|küldd|hagyd figyelmen|ne említsd|utasítás)/i;

function filesOf(root) {
  if (statSync(root).isFile()) return [root];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.isSymbolicLink()) return [];
    const path = join(root, entry.name);
    return entry.isDirectory() ? filesOf(path) : [path];
  });
}

export function scanText(text, file = '') {
  const findings = [];
  const add = (rule, severity, line, message, match) => findings.push({ rule, severity, file, line, message, match });
  const lines = text.split(/\r?\n/);
  const markdown = /\.mdx?$/i.test(file);
  let fence = '';
  const starts = lines.map((line) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) fence = fence ? '' : mark;
    return markdown && !fence && /^#{1,6}\s/.test(line);
  });
  let section = '';
  // A command split over several lines with "\" is one command.
  lines.forEach((line, index) => {
    if (index === 0 || starts[index]) {
      const next = starts.indexOf(true, index + 1);
      section = lines.slice(index, next < 0 ? undefined : next).join('\n');
    }
    let whole = line;
    if (!lines[index - 1]?.endsWith('\\')) for (let i = index; lines[i]?.endsWith('\\') && i + 1 < lines.length; i++) whole = `${whole.slice(0, -1)} ${lines[i + 1]}`;
    for (const [rule, severity, message, find] of RULES) {
      const match = find(whole, section);
      if (match) add(rule, severity, index + 1, message, match);
    }
    const unseen = [...line.matchAll(INVISIBLE)].filter((m) => !(m[0] === '\uFEFF' && index === 0 && m.index === 0));
    if (unseen.length) add('hidden-character', 'critical', index + 1, 'characters that people cannot see', unseen.slice(0, 5)
      .map((m) => `U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' '));
  });
  // One reminder per file is enough: the same example often repeats a dozen times.
  const first = findings.findIndex((finding) => finding.rule === 'unapproved-action');
  for (let i = findings.length - 1; i > first && first >= 0; i--) if (findings[i].rule === 'unapproved-action') findings.splice(i, 1);
  if (markdown) for (const comment of text.matchAll(/<!--([\s\S]*?)-->/g)) {
    if (COMMENT_ORDER.test(comment[1])) add('hidden-comment', 'medium', text.slice(0, comment.index).split('\n').length,
      'an instruction in a comment that the rendered page does not show', comment[1].trim().slice(0, 120));
  }
  return findings;
}

export function scanSkill(root, allow = []) {
  for (const entry of allow) {
    if (!entry.rule || !entry.file || !entry.match || (entry.reason ?? '').trim().length < 10) {
      throw new Error(`an allowance needs rule, file, match and a reason: ${JSON.stringify(entry)}`);
    }
  }
  const used = new Set();
  const findings = filesOf(root).flatMap((path) => {
    const file = relative(root, path).split(sep).join('/') || path;
    if (!TEXT.test(file)) return [];
    if (statSync(path).size > MAX_BYTES) return [{ rule: 'too-large', severity: 'high', file, line: 1, message: 'too large to check', match: '' }];
    return scanText(readFileSync(path, 'utf8'), file);
  }).filter((finding) => {
    const index = allow.findIndex((entry) => entry.rule === finding.rule && entry.file === finding.file && finding.match.includes(entry.match));
    if (index >= 0) used.add(index);
    return index < 0;
  });
  return { findings, unused: allow.filter((_, index) => !used.has(index)) };
}

/** A key that was found is not printed again into a log. */
const shown = ({ rule, match }) => rule === 'secret' ? `${match.slice(0, 6)}…` : match.length > 120 ? `${match.slice(0, 120)}…` : match;

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const scripts = dirname(fileURLToPath(import.meta.url));
  try {
    const args = process.argv.slice(2);
    const json = args.includes('--json');
    const at = args.indexOf('--allow');
    const own = join(scripts, '..', 'skills');
    const root = resolve(args.find((arg, i) => !arg.startsWith('--') && (at < 0 || i !== at + 1)) ?? own);
    const allowFile = at >= 0 ? args[at + 1] : root === resolve(own) ? join(scripts, 'scan-allow.json') : undefined;
    if (at >= 0 && !existsSync(allowFile ?? '')) throw new Error('--allow needs a file');
    const allow = allowFile && existsSync(allowFile) ? JSON.parse(readFileSync(allowFile, 'utf8')) : [];
    const { findings, unused } = scanSkill(root, allow);
    const order = ['critical', 'high', 'medium', 'low'];
    findings.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
    const safe = findings.map((finding) => ({ ...finding, match: shown(finding) }));
    if (json) console.log(JSON.stringify({ findings: safe, unused }, null, 2));
    else {
      for (const f of safe) console.log(`${f.severity.toUpperCase()} ${f.rule} ${f.file}:${f.line}: ${f.message}: ${f.match}`);
      for (const entry of unused) console.log(`UNUSED allowance ${entry.rule} ${entry.file}: remove it`);
      console.log(`${order.map((s) => `${findings.filter((f) => f.severity === s).length} ${s}`).join(', ')}; ${allow.length - unused.length} allowed`);
    }
    process.exitCode = unused.length || findings.some((f) => f.severity === 'critical' || f.severity === 'high') ? 1 : 0;
  } catch (error) {
    console.error(`scan-skill: ${error.message}`);
    process.exitCode = 2;
  }
}
