#!/usr/bin/env node
// Is the installed plugin older than the newest one on GitHub? /haszno:setup runs this.
// Older: one line. Current, newer, offline or an unreadable answer: no output. Always exit 0.
// It only reads one public file, sends nothing about the user or the shop, and never updates anything.
// Usage: node scripts/plugin-version.mjs [address of the newest package.json]
import { readFileSync } from 'node:fs';

const NEWEST = 'https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/package.json';
const TIMEOUT_MS = 3_000;

const numbers = (version) => /^(\d+)\.(\d+)\.(\d+)/.exec(version)?.slice(1).map(Number);

/** Whether version a comes before version b; false when either is not a version. */
export function isOlder(a, b) {
  const [left, right] = [numbers(a), numbers(b)];
  if (!left || !right) return false;
  const at = left.findIndex((number, i) => number !== right[i]);
  return at >= 0 && left[at] < right[at];
}

try {
  const installed = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const answer = await fetch(process.argv[2] ?? NEWEST, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const newest = answer.ok ? (await answer.json()).version : undefined;
  if (isOlder(installed, newest)) console.log(`Haszno plugin: ${installed} is installed, ${numbers(newest).join('.')} is the newest.`);
} catch { /* offline, or not the expected answer */ }
