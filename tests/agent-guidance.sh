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
grep -q 'haszno.com/app/jovahagyas' references/recipes.md
# The pause state is `automationPaused` in the shop settings and `paused` in the automation answers.
grep -F 'stop unless `paused` is explicitly `false`' AGENTS.md
grep -F '`haszno_get_shop_settings` → `automationPaused`, ennek híján `haszno_automation_get` vagy `haszno rules automation --json` → `paused`. Az érték legyen pontosan `false`. Ha szünetel, hiányzik a mező vagy nem tudod ellenőrizni, állj meg' SKILL.md
grep -F '`haszno_get_shop_settings` → `automationPaused` (hosted)' references/workflows.md
grep -F 'It must be `false`. If true, missing or unreadable, report and stop.' references/workflows.md
edits=$(sed -n '/^## Recipe 2:/,/^## Recipe 3:/p' references/recipes.md)
[[ "$edits" == *'(`automationPaused`)'*'Stop unless the value is explicitly false'* ]]
[[ "$edits" == *'With a shop token stop this recipe here'* && "$edits" == *'needs a new preview and confirmation'* ]]
review=$(sed -n '/^## Recipe 3:/,/^## Recipe 4:/p' references/recipes.md)
[[ "$review" == *haszno_proposals_list* && "$review" != *haszno_automation_get* && "$review" != *'rules automation'* ]]
[[ "$review" == *'disappearing from the pending list alone does not prove approval'* ]]
sed -n '/^### `haszno_automation_get`/,/^---/p' references/tools.md | grep -F '{ paused: boolean'
sed -n '/^### `haszno rules automation`/,/^---/p' references/commands.md | grep -F '`paused`'
sed -n '/^### `haszno_get_shop_settings`/,/^---/p' references/tools.md | grep -F 'unless `automationPaused` is exactly `false`'
echo 'Agent guidance checks passed'
