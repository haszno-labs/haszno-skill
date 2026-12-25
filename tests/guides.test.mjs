import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { fingerprint, guideText } from '../scripts/server-list.mjs';

const script = fileURLToPath(new URL('../scripts/check-guides.mjs', import.meta.url));
const known = JSON.parse(readFileSync(new URL('../scripts/guides.json', import.meta.url), 'utf8'));

const GUIDE = '# Writing\n\nUse `haszno_blog_save` and wait 10\nseconds. At most ${MAX} pictures.';
const FILES = {
  'scripts/guides.json': JSON.stringify({
    guides: {
      haszno_blog_skill: { file: 'blog.ts', name: 'blogSkill', values: { MAX: 'limits.ts' }, copy: 'skills/blog.md', pages: { 'skills/short.md': ['10 seconds', ['At most 3 pictures', 'legfeljebb 3 kép']] } },
    },
    notRestated: { haszno_repo_skill: 'reason' },
  }),
  'skills/blog.md': 'old text\n',
  'skills/short.md': 'Várj 10 seconds, legfeljebb 3\nkép.',
  'server/blog.ts': `export const blogSkill = \`${GUIDE.replaceAll('`', '\\`')}\`\n`,
  'server/limits.ts': 'export const MAX = 3\n',
};

// A small skill with a server checkout next to it.
function setUp(t) {
  const root = mkdtempSync(join(tmpdir(), 'guides-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (name, text) => { mkdirSync(dirname(join(root, name)), { recursive: true }); writeFileSync(join(root, name), text); };
  for (const [name, text] of Object.entries(FILES)) write(name, text);
  const run = (...args) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: { ...process.env, HASZNO_SKILL_ROOT: root } });
    return { status, output: stdout + stderr };
  };
  const list = (guides) => { write('list.json', JSON.stringify({ tools: ['haszno_today'], guides })); return join(root, 'list.json'); };
  return { root, write, run, list, server: join(root, 'server'), read: (name) => readFileSync(join(root, name), 'utf8') };
}

test('the pages of this repository follow the guides they name', () => {
  assert.equal(spawnSync(process.execPath, [script]).status, 0);
  for (const [guide, { sha256, copy, pages }] of Object.entries(known.guides)) {
    assert.match(sha256, /^[0-9a-f]{64}$/, guide);
    assert.ok(copy || Object.values(pages).every((facts) => facts.length), guide);
  }
});

test('--accept copies the guide word for word and remembers it', (t) => {
  const { run, server, read, list } = setUp(t);
  assert.equal(run().status, 1);
  assert.equal(run(server, '--accept').status, 0);
  const text = GUIDE.replace('${MAX}', '3');
  assert.equal(read('skills/blog.md'), `${text}\n`);
  assert.equal(run().status, 0);
  assert.equal(run(server).status, 0);
  assert.equal(run(list({ haszno_blog_skill: fingerprint(text), haszno_repo_skill: fingerprint('x') })).status, 0);
});

test('a guide that changed on the server fails, and names the pages to compare', (t) => {
  const { run, server, write, list } = setUp(t);
  run(server, '--accept');
  const byList = run(list({ haszno_blog_skill: fingerprint('new text') }));
  assert.equal(byList.status, 1);
  assert.match(byList.output, /haszno_blog_skill changed on the server: compare it with skills\/blog\.md, skills\/short\.md/);
  write('server/limits.ts', 'export const MAX = 5\n');
  const byText = run(server);
  assert.equal(byText.status, 1);
  assert.match(byText.output, /no longer says "At most 3 pictures"/);
});

test('a page edited on its own fails', (t) => {
  const { run, server, write } = setUp(t);
  run(server, '--accept');
  write('skills/short.md', 'Várj 20 seconds, legfeljebb 3 kép.');
  assert.match(run().output, /skills\/short\.md: "10 seconds" is missing/);
  write('skills/short.md', FILES['skills/short.md']);
  write('skills/blog.md', 'our own words\n');
  const { status, output } = run();
  assert.equal(status, 1);
  assert.match(output, /skills\/blog\.md: not the text of haszno_blog_skill/);
});

test('a new, a removed and an unusable guide list', (t) => {
  const { run, server, list, root } = setUp(t);
  run(server, '--accept');
  const { output } = run(list({ haszno_gym_skill: fingerprint('x'), 'haszno_blog_skill/part': fingerprint('x') }));
  assert.match(output, /haszno_blog_skill: the server has no such guide any more/);
  assert.match(output, /haszno_gym_skill: a new guide/);
  assert.doesNotMatch(output, /haszno_blog_skill\/part/);
  writeFileSync(join(root, 'page.json'), '<html></html>');
  assert.equal(run(join(root, 'page.json')).status, 2);
  assert.equal(run('--accept').status, 2);
});

test('a guide text is read exactly or not at all', (t) => {
  const { server, write } = setUp(t);
  assert.throws(() => guideText(server, { file: 'blog.ts', name: 'blogSkill' }), /MAX is not known/);
  assert.throws(() => guideText(server, { file: 'blog.ts', name: 'other' }), /no text named other/);
  write('server/odd.ts', 'export const odd = `a\\nb`\n');
  assert.throws(() => guideText(server, { file: 'odd.ts', name: 'odd' }), /unexpected escape/);
});
