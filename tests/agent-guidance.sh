#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../skills/haszno"

# Reference pages may describe legacy tools. Agent workflows must not execute them.
if grep -nE 'haszno[[:space:]]+(catalog[[:space:]]+)?proposals[[:space:]]+approve|haszno_(proposals_approve|catalog_approve_proposals)[[:space:]]*\(' \
    SKILL.md AGENTS.md references/{recipes,workflows}.md; then
  echo "Agent workflows must leave price approvals to the owner" >&2
  exit 1
else
  [[ $? == 1 ]] || exit 2
fi
for f in SKILL.md AGENTS.md references/tools.md; do
  grep -q 'haszno_account_doctor' "$f"
  grep -q 'haszno_account_whoami' "$f"
done
grep -q 'haszno.com/app/javaslatok' references/recipes.md
if grep -n 'automationPaused' SKILL.md AGENTS.md references/{recipes,workflows,commands}.md; then
  echo "Use paused from the automation endpoint, not the settings field" >&2
  exit 1
else
  [[ $? == 1 ]] || exit 2
fi
# The settings example in tools.md legitimately contains automationPaused.
sed -n '/^### `haszno_automation_get`/,/^---/p' references/tools.md | grep -F '{ paused: boolean'
sed -n '/^### `haszno rules automation`/,/^---/p' references/commands.md | grep -F '`paused`'
echo 'Agent guidance checks passed'
