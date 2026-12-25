#!/usr/bin/env node
// The hosted server has built-in guides (the haszno_*_skill tools), and some pages here say the same.
// One source: the server's guide. The pages here follow it: a word-for-word copy, or a shorter page that must keep
// the guide's figures, names and addresses. scripts/guides.json says which page belongs to which guide.
//
//   node scripts/check-guides.mjs                     the pages here: copies unchanged, no figure or name lost (offline)
//   node scripts/check-guides.mjs <server list>       also: did a guide change on the server? (address or .json, see server-list.mjs)
//   node scripts/check-guides.mjs <server checkout>   the same, against the text of the guides
//   … --accept                                        after you brought the pages up to date: remember this state of the
//                                                     guides, and with a checkout rewrite the word-for-word copies
//
// A fact in guides.json is a text that stands in both, or ["text of the guide", "text of the page"].
// Exit 0: together, 1: drifted apart, 2: the check could not run.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint, guideText, isCheckout, readServerList } from './server-list.mjs';

const oneLine = (text) => text.replace(/\s+/g, ' ');

/** What is wrong with the pages of this repository. `texts` (guide → its text) is known only with a checkout. */
export function pageFindings(root, { guides }, texts = {}) {
  const findings = [];
  for (const [guide, { copy, sha256, pages = {} }] of Object.entries(guides)) {
    if (copy && fingerprint(readFileSync(join(root, copy), 'utf8')) !== sha256) {
      findings.push(`${copy}: not the text of ${guide}. Change the guide on the server first, then copy it with --accept`);
    }
    for (const [page, facts] of Object.entries(pages)) {
      const text = oneLine(readFileSync(join(root, page), 'utf8'));
      for (const fact of facts) {
        const [there, here] = Array.isArray(fact) ? fact : [fact, fact];
        if (!text.includes(here)) findings.push(`${page}: "${here}" is missing, ${guide} says "${there}"`);
        if (texts[guide] !== undefined && !oneLine(texts[guide]).includes(there)) {
          findings.push(`${page}: ${guide} no longer says "${there}"`);
        }
      }
    }
  }
  return findings;
}

/** Guides that changed on the server since a person last compared them with the pages here. */
export function guideFindings({ guides, notRestated }, server) {
  const findings = [];
  for (const [guide, { copy, sha256, pages = {} }] of Object.entries(guides)) {
    if (server[guide] === undefined) findings.push(`${guide}: the server has no such guide any more`);
    else if (server[guide] !== sha256) {
      findings.push(`${guide} changed on the server: compare it with ${[copy, ...Object.keys(pages)].filter(Boolean).join(', ')}, then run --accept`);
    }
  }
  for (const guide of Object.keys(server)) {
    // The parts of a guide ("haszno_site_builder_skill/pages") matter only where a page here restates them.
    if (guide.includes('/') || notRestated[guide] || Object.keys(guides).some((known) => known.split('/')[0] === guide)) continue;
    findings.push(`${guide}: a new guide. Add it to scripts/guides.json, with the page that says the same or under notRestated`);
  }
  return findings;
}

async function main() {
  const scripts = dirname(fileURLToPath(import.meta.url));
  const args = process.argv.slice(2);
  const accept = args.includes('--accept');
  const [from] = args.filter((arg) => arg !== '--accept');
  const root = resolve(process.env.HASZNO_SKILL_ROOT ?? join(scripts, '..'));
  const file = join(root, 'scripts', 'guides.json');
  const known = JSON.parse(readFileSync(file, 'utf8'));
  if (accept && !from) throw new Error('--accept needs the server list or a server checkout');

  const texts = {};
  let server;
  if (from && isCheckout(from)) {
    for (const [guide, where] of Object.entries(known.guides)) texts[guide] = guideText(from, where);
    server = Object.fromEntries(Object.entries(texts).map(([guide, text]) => [guide, fingerprint(text)]));
  } else if (from) {
    server = (await readServerList(from)).guides;
    if (!server) throw new Error(`${from} has no guides`);
  }

  if (accept) {
    for (const [guide, entry] of Object.entries(known.guides)) {
      if (server[guide] === undefined) continue;
      entry.sha256 = server[guide];
      if (entry.copy && texts[guide] !== undefined) writeFileSync(join(root, entry.copy), `${texts[guide].trim()}\n`);
    }
    writeFileSync(file, `${JSON.stringify(known, null, 2)}\n`);
  }
  const findings = [...pageFindings(root, known, texts), ...(server ? guideFindings(known, server) : [])];
  for (const finding of findings) console.log(finding);
  console.log(findings.length ? `${findings.length} finding(s)` : `Guides check passed${server ? '' : ' (offline: the pages only)'}`);
  process.exitCode = findings.length ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`check-guides: ${error.message}`);
    process.exitCode = 2;
  });
}
