#!/usr/bin/env node
// Regenerates the "cli", "cliOptions", "localTools" and "versions" parts of scripts/truth.json
// from the installed npm packages:
//
//   npm install -g @haszno/cli @haszno/mcp && node scripts/update-truth.mjs
//
// The CLI is read with `haszno help --json` and `haszno <group> --help`; the MCP
// server with tools/list over stdio (newline-delimited JSON-RPC). Both run with
// an empty temporary HOME and without any API key.
//
// "hostedOnlyTools" is left unchanged: that list comes from a private repo (the
// hosted endpoint https://haszno.com/api/v1/mcp) and must be updated by hand.
// This repo is public: add only hosted tools that the skill documents, never the full list.
//
// HASZNO_CLI_DIR / HASZNO_MCP_DIR override the package directories.
// Usage: node scripts/update-truth.mjs [truth.json]
import { execFile, execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const TIMEOUT_MS = 30_000;
const truthPath = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), 'truth.json'));

function installed(name, variable) {
  const dir = process.env[variable]
    ?? join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), '@haszno', name);
  const { bin, version } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return { version, entry: resolve(dir, typeof bin === 'string' ? bin : Object.values(bin)[0]) };
}

function cliCommands(entry, options) {
  const run = (...args) => execFileSync(process.execPath, [entry, ...args], { ...options, encoding: 'utf8' });
  const commands = [];
  for (const { name, aliases = [], hasSubcommands } of JSON.parse(run('help', '--json')).commands) {
    const names = [name, ...aliases].flatMap((value) => value.split('|'));
    if (!hasSubcommands) {
      commands.push(...names);
      continue;
    }
    // The "Commands:" block ends at the first blank or unindented line; examples follow it.
    const lines = run(name, '--help').split('\n');
    const start = lines.findIndex((line) => /^Commands:/.test(line));
    if (start < 0) throw new Error(`no "Commands:" block in "haszno ${name} --help"`);
    const before = commands.length;
    for (const line of lines.slice(start + 1)) {
      if (!/^\s+\S/.test(line)) break;
      // Deeper indented lines are wrapped descriptions.
      const sub = line.match(/^  ([a-z][A-Za-z0-9|-]*)(?=\s|$)/)?.[1];
      if (!sub) continue;
      for (const group of names) commands.push(...sub.split('|').filter((value) => !/[A-Z]/.test(value)).map((value) => `${group} ${value}`));
    }
    if (commands.length === before) throw new Error(`no subcommands found in "haszno ${name} --help"`);
  }
  return [...new Set(commands)].sort();
}

// Long options of every command, from "haszno <command> --help"; a few at a time, each is a Node process.
async function cliOptions(entry, commands, options) {
  const found = {};
  // The groups too: "haszno ads" has options that every ads command accepts.
  const queue = [...new Set(commands.flatMap((command) => [command.split(' ')[0], command]))].filter((command) => !/(^| )help$/.test(command));
  const worker = async () => {
    for (let command = queue.shift(); command; command = queue.shift()) {
      const { stdout } = await promisify(execFile)(process.execPath, [entry, ...command.split(' '), '--help'], options);
      // A deeper group ("shop reservation counter") has its options one level down: not judged.
      if (command.includes(' ') && /^Commands:/m.test(stdout)) continue;
      const flags = [...stdout.matchAll(/^\s+(?:-\w, )?(--[a-z][a-z0-9-]*)/gm)].map((match) => match[1]);
      found[command] = [...new Set(flags)].filter((flag) => flag !== '--help').sort();
    }
  };
  await Promise.all([1, 2, 3].map(worker));
  return Object.fromEntries(Object.entries(found).sort(([a], [b]) => (a < b ? -1 : 1)));
}

function mcpTools(entry, options) {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, [entry], { ...options, stdio: ['pipe', 'pipe', 'inherit'] });
    const tools = [];
    let id = 1;
    const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    const finish = (error) => {
      clearTimeout(timer);
      child.kill();
      if (error) fail(error);
      else done([...new Set(tools)].sort());
    };
    const timer = setTimeout(() => finish(new Error('MCP server timed out')), TIMEOUT_MS);
    child.on('error', finish);
    child.on('exit', (code) => finish(new Error(`MCP server exited early (code ${code})`)));
    child.stdin.on('error', finish);
    createInterface({ input: child.stdout }).on('line', (line) => {
      let message;
      try { message = JSON.parse(line); } catch { return; }
      if (message.id !== id) return;
      if (message.error) return finish(new Error(`MCP error: ${message.error.message}`));
      if (id === 1) {
        send({ method: 'notifications/initialized' });
      } else {
        tools.push(...message.result.tools.map((tool) => tool.name));
        if (!message.result.nextCursor) return finish();
      }
      const cursor = message.result.nextCursor;
      send({ id: ++id, method: 'tools/list', params: cursor ? { cursor } : {} });
    });
    send({
      id,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'update-truth', version: '1' } },
    });
  });
}

const cli = installed('cli', 'HASZNO_CLI_DIR');
const mcp = installed('mcp', 'HASZNO_MCP_DIR');
const home = mkdtempSync(join(tmpdir(), 'haszno-truth-'));
try {
  // Pass only what is needed to run Node, so no key or user configuration leaks in.
  const options = {
    cwd: home,
    env: { PATH: process.env.PATH, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: join(home, '.config') },
    timeout: TIMEOUT_MS,
  };
  const previous = JSON.parse(readFileSync(truthPath, 'utf8'));
  const commands = cliCommands(cli.entry, options);
  const truth = {
    versions: { cli: cli.version, mcp: mcp.version },
    cli: commands,
    cliOptions: await cliOptions(cli.entry, commands, options),
    localTools: await mcpTools(mcp.entry, { cwd: options.cwd, env: options.env }),
    hostedOnlyTools: previous.hostedOnlyTools,
  };
  if (!truth.cli.length || !truth.localTools.length) throw new Error('empty result; truth file not written');
  writeFileSync(truthPath, `${JSON.stringify(truth, null, 2)}\n`);
  console.log(`Wrote ${truthPath}: ${truth.cli.length} commands, ${truth.localTools.length} local tools`);
} finally {
  rmSync(home, { recursive: true, force: true });
}
