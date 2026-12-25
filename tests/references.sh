#!/usr/bin/env bash
# Relative links and anchors in skills/, commands/ and agents/ must resolve; every skill description fits 1024 characters.
set -euo pipefail
cd "$(dirname "$0")/.."

node - <<'EOF'
const fs = require('fs')
const path = require('path')
const errors = []

const walk = (dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.md') ? [path.join(dir, e.name)] : [])

// Lines outside fenced code blocks.
function prose(file) {
  let fence = ''
  return fs.readFileSync(file, 'utf8').split('\n').filter((line) => {
    const mark = /^\s*(`{3,}|~{3,})(.*)$/.exec(line)
    if (fence) {
      if (mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = ''
      return false
    }
    if (mark) fence = mark[1]
    return !mark
  })
}

// GitHub heading anchors: lower case, punctuation dropped, spaces to hyphens, repeats numbered.
function anchors(file) {
  const seen = new Map()
  return new Set(prose(file).flatMap((line) => {
    const h = /^#{1,6}\s+(.*?)\s*$/.exec(line)
    if (!h) return []
    const slug = h[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/(^|\s)_(.+?)_(?=\s|$)/g, '$1$2').toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replace(/ /g, '-')
    const n = seen.get(slug) ?? 0
    seen.set(slug, n + 1)
    return [n ? `${slug}-${n}` : slug]
  }))
}

const files = ['skills', 'commands', 'agents'].flatMap(walk)

for (const file of files) {
  const text = prose(file).join('\n').replace(/`[^`\n]*`/g, '')
  for (const [, link] of text.matchAll(/\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)) {
    // External URLs and placeholders such as ${CLAUDE_PLUGIN_ROOT}, <file> or ![caption](url).
    if (/^[a-z][a-z0-9+.-]*:|[{}<>]|^url$/i.test(link)) continue
    const [target, anchor] = link.split('#')
    const to = target ? path.join(path.dirname(file), decodeURI(target)) : file
    if (!fs.existsSync(to)) errors.push(`${file}: missing file ${link}`)
    else if (anchor && !anchors(to).has(decodeURIComponent(anchor))) errors.push(`${file}: missing anchor ${link}`)
  }
}

// Names the server's rule engine does not have: a rule using them is saved but never runs.
for (const file of files) {
  for (const [name] of fs.readFileSync(file, 'utf8').matchAll(/market_update|generate_proposal|schedule:daily/g)) {
    errors.push(`${file}: unknown rule name ${name}`)
  }
}

const skills = fs.readdirSync('skills', { withFileTypes: true }).filter((e) => e.isDirectory())
  .map((e) => path.join('skills', e.name, 'SKILL.md'))
if (!skills.length) errors.push('skills: no skill found')
for (const skill of skills) {
  if (!fs.existsSync(skill)) {
    errors.push(`${skill}: missing`)
    continue
  }
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(skill, 'utf8'))?.[1] ?? ''
  // The value on the "description:" line, or the indented block below it.
  const found = /^description:[ \t]*(.*)((?:\r?\n(?:[ \t]+.*)?)*)/m.exec(front)
  const lines = found ? [found[1].replace(/^[>|][+-]?$/, ''), ...found[2].split('\n')] : []
  const value = lines.map((l) => l.trim()).filter(Boolean).join(' ').replace(/^(["'])(.*)\1$/, '$2')
  const length = [...value].length
  if (!length) errors.push(`${skill}: no description`)
  else if (length > 1024) errors.push(`${skill}: description is ${length} characters (limit 1024)`)
  else console.log(`${skill}: description ${length}/1024 characters`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('Reference checks passed')
EOF
