#!/usr/bin/env bash
set -euo pipefail

installer="$(cd "$(dirname "$0")/.." && pwd)/install.sh"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export HOME="$tmp/home" HASZNO_HOME="$tmp/home/.haszno"
export GIT_CONFIG_GLOBAL="$HOME/.gitconfig" GIT_CONFIG_NOSYSTEM=1
export HASZNO_SRC_DIR="$tmp/src" CLAUDE_SKILL_DIR="$tmp/home/.claude/skills"
export CLAUDE_CONFIG_DIR="$tmp/claude"
export npm_config_prefix="$tmp/npm" npm_config_audit=false npm_config_fund=false npm_config_offline=true
mkdir -p "$tmp/bin" "$HOME/.config/haszno" "$CLAUDE_CONFIG_DIR" "$HASZNO_HOME" "$HASZNO_SRC_DIR/haszno-skill/skills/haszno"
ln -s "$(command -v node)" "$tmp/bin/node"
ln -s "$(command -v npm)" "$tmp/bin/real-npm"
cat > "$tmp/bin/npm" <<'EOF'
#!/usr/bin/env bash
if [ "${HASZNO_TEST_FORCE_FALLBACK:-}" = true ] && [ "${1:-}" = link ]; then
  exit 1
fi
exec "$(dirname "$0")/real-npm" "$@"
EOF
chmod +x "$tmp/bin/npm"
export PATH="$tmp/bin:$npm_config_prefix/bin:$HOME/.local/bin:/usr/bin:/bin"
printf 'keep\n' > "$HASZNO_HOME/personal.txt"
printf 'keep\n' > "$HOME/.config/haszno/config.json"
printf 'sample\n' > "$HASZNO_SRC_DIR/haszno-skill/skills/haszno/SKILL.md"
printf 'old\n' > "$HASZNO_SRC_DIR/haszno-skill/skills/haszno/old.txt"

for repo in cli mcp; do
  src="$HASZNO_SRC_DIR/haszno-$repo"
  mkdir -p "$src"
  printf '{"name":"@haszno/%s","version":"1.0.0","bin":{"haszno":"dist/index.js"},"scripts":{"build":"mkdir -p dist && cp main.js dist/index.js"}}\n' "$repo" > "$src/package.json"
  printf '#!/usr/bin/env node\n' > "$src/main.js"
  (cd "$src" && npm install --package-lock-only --ignore-scripts --quiet)
done

cat > "$tmp/bin/claude" <<'EOF'
#!/usr/bin/env bash
config="$CLAUDE_CONFIG_DIR/.claude.json"
case "$2" in
  get) test -f "$config" || test -f .mcp.json ;;
  add)
    node -e 'console.log(JSON.stringify({mcpServers:{haszno:{type:"stdio",command:"node",args:[process.argv[1]],env:{}}}}))' "${!#}" > "$config"
    ;;
  remove) test "$4" = --scope && test "$5" = user && rm -- "$config" ;;
  *) exit 1 ;;
esac
EOF
chmod +x "$tmp/bin/claude"

# Started from a project that has a haszno server of its own, the user-level one is still added.
mkdir "$tmp/project"
printf '{"mcpServers":{"haszno":{}}}\n' > "$tmp/project/.mcp.json"
(cd "$tmp/project" && bash "$installer" >/dev/null)
test -f "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
test -L "$npm_config_prefix/bin/haszno"
test -f "$CLAUDE_CONFIG_DIR/.claude.json"
printf 'updated\n' > "$HASZNO_SRC_DIR/haszno-skill/skills/haszno/SKILL.md"
rm -- "$HASZNO_SRC_DIR/haszno-skill/skills/haszno/old.txt"
bash "$installer" >/dev/null
grep -Fxq updated "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
test ! -e "$CLAUDE_SKILL_DIR/haszno/old.txt"
bash "$installer" --uninstall --dry-run > "$tmp/plan"
grep -Fq 'Would remove' "$tmp/plan"
grep -Fq 'Would remove: @haszno/cli (npm link)' "$tmp/plan"
grep -Fq 'Would remove: Claude MCP haszno' "$tmp/plan"
test -d "$HASZNO_HOME/haszno-cli"
test -f "$CLAUDE_CONFIG_DIR/.claude.json"
bash "$installer" --uninstall
for repo in haszno-cli haszno-mcp haszno-skill; do test ! -e "$HASZNO_HOME/$repo"; done
test ! -L "$npm_config_prefix/bin/haszno"
test ! -e "$CLAUDE_SKILL_DIR/haszno"
test ! -e "$CLAUDE_CONFIG_DIR/.claude.json"
test -f "$HASZNO_HOME/personal.txt"
test -f "$HOME/.config/haszno/config.json"
bash "$installer" --uninstall >/dev/null

# Legacy directories, a custom skill, an unrelated CLI and remote MCP survive.
mkdir -p "$HASZNO_HOME/haszno-cli" "$CLAUDE_SKILL_DIR/haszno" "$HOME/.local/bin"
printf 'keep\n' > "$HASZNO_HOME/haszno-cli/work.txt"
printf 'keep\n' > "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
ln -s "$tmp/other-cli" "$HOME/.local/bin/haszno"
printf '{"mcpServers":{"haszno":{"type":"http","url":"https://example.invalid/mcp"}}}\n' > "$CLAUDE_CONFIG_DIR/.claude.json"
bash "$installer" --uninstall >/dev/null
test -f "$HASZNO_HOME/haszno-cli/work.txt"
test -f "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
test "$(readlink "$HOME/.local/bin/haszno")" = "$tmp/other-cli"
grep -Fq 'https://example.invalid/mcp' "$CLAUDE_CONFIG_DIR/.claude.json"
rm -- "$HOME/.local/bin/haszno"

# A signed-in gh that leaves a partial checkout must fall back to public Git.
rm -- "$HASZNO_SRC_DIR/haszno-mcp/package-lock.json"
for repo in haszno-cli haszno-mcp haszno-skill; do
  src="$HASZNO_SRC_DIR/$repo"
  printf 'dist/\nnode_modules/\n.env\n' > "$src/.gitignore"
  git -C "$src" init -q -b main
  git -C "$src" add .
  git -C "$src" -c user.name=Test -c user.email=test@example.invalid commit -qm fixture
  ln -s "$src/.git" "$src.git"
done
cat > "$tmp/bin/gh" <<'EOF'
#!/usr/bin/env bash
case "$1 $2" in
  'auth status') test "${HASZNO_TEST_GH_AUTH:-true}" = true ;;
  'repo clone')
    printf '%s\n' "$3" >> "$HASZNO_TEST_GH_CLONES"
    if [ "${HASZNO_TEST_GH_SUCCEEDS:-false}" = true ]; then
      exec git clone --quiet "$HASZNO_TEST_REPO_ROOT/${3##*/}.git" "$4"
    fi
    mkdir -p "$4"
    printf 'incomplete checkout\n' > "$4/partial"
    if [ -n "${HASZNO_TEST_CLAIM_DEST:-}" ]; then
      mkdir "$HASZNO_TEST_CLAIM_DEST"
      printf 'keep\n' > "$HASZNO_TEST_CLAIM_DEST/personal"
    fi
    exit 1
    ;;
  *) exit 2 ;;
esac
EOF
chmod +x "$tmp/bin/gh"
git config --global "url.file://$HASZNO_SRC_DIR/.insteadOf" https://github.com/haszno-labs/
export HASZNO_HOME="$HOME/git-install" CLAUDE_SKILL_DIR="$HOME/git-skills" HASZNO_TEST_FORCE_FALLBACK=true
export HASZNO_TEST_GH_CLONES="$tmp/gh-clones"
# The fixtures have no release tags: follow their main branch.
export HASZNO_CLI_REF=main HASZNO_MCP_REF=main HASZNO_SKILL_REF=main
unset HASZNO_SRC_DIR
bash "$installer" >/dev/null
diff -u <(printf 'haszno-labs/haszno-%s\n' cli mcp skill) "$HASZNO_TEST_GH_CLONES"
for repo in haszno-cli haszno-mcp haszno-skill; do
  grep -Fxq git "$HASZNO_HOME/$repo/.haszno-installer-owned"
  test ! -e "$HASZNO_HOME/$repo/partial"
done
test -z "$(compgen -G "$HASZNO_HOME/.*.clone.*")"
test -L "$HOME/.local/bin/haszno"
test -x "$HOME/.local/bin/haszno"
test ! -e "$HASZNO_HOME/haszno-mcp/package-lock.json"
rm -- "$HASZNO_HOME/haszno-mcp/.haszno-installer-owned"
rm -- "$CLAUDE_SKILL_DIR/haszno/.haszno-installer-owned"
printf 'new\n' > "$tmp/src/haszno-mcp/new.txt"
git -C "$tmp/src/haszno-mcp" add new.txt
git -C "$tmp/src/haszno-mcp" -c user.name=Test -c user.email=test@example.invalid commit -qm update
printf 'legacy update\n' > "$tmp/src/haszno-skill/skills/haszno/SKILL.md"
git -C "$tmp/src/haszno-skill" -c user.name=Test -c user.email=test@example.invalid commit -qam update
bash "$installer" >/dev/null
test -f "$HASZNO_HOME/haszno-mcp/new.txt"
test ! -e "$HASZNO_HOME/haszno-mcp/.haszno-installer-owned"
grep -Fxq 'legacy update' "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
test ! -e "$CLAUDE_SKILL_DIR/haszno/.haszno-installer-owned"
printf 'keep\n' >> "$HASZNO_HOME/haszno-skill/.git/info/exclude"
printf 'private\n' > "$HASZNO_HOME/haszno-skill/keep"
printf 'keep\n' > "$HASZNO_HOME/haszno-mcp/.env"
bash "$installer" --uninstall >/dev/null
test ! -e "$HASZNO_HOME/haszno-cli"
test ! -L "$HOME/.local/bin/haszno"
test -f "$HASZNO_HOME/haszno-skill/keep"
test -f "$CLAUDE_SKILL_DIR/haszno/SKILL.md"
test -f "$HASZNO_HOME/haszno-mcp/.env"

# An unauthenticated gh skips gh clone and uses public Git directly.
: > "$HASZNO_TEST_GH_CLONES"
HASZNO_TEST_GH_AUTH=false HASZNO_HOME="$HOME/public-install" CLAUDE_SKILL_DIR="$HOME/public-skills" bash "$installer" >/dev/null
test ! -s "$HASZNO_TEST_GH_CLONES"
grep -Fxq git "$HOME/public-install/haszno-skill/.haszno-installer-owned"

# A destination that appears while cloning belongs to another process.
race_home="$HOME/concurrent-install"
if HASZNO_HOME="$race_home" HASZNO_TEST_CLAIM_DEST="$race_home/haszno-cli" bash "$installer" >"$tmp/race-log" 2>&1; then
  printf 'Installer unexpectedly overwrote a concurrently created checkout.\n' >&2
  exit 1
fi
grep -Fq 'Cannot move checkout into place' "$tmp/race-log"
grep -Fxq keep "$race_home/haszno-cli/personal"
test ! -e "$race_home/haszno-cli/.haszno-installer-owned"
test -z "$(compgen -G "$race_home/.*.clone.*")"

# Fail attempts to clone via public HTTPS, without contacting GitHub.
ln -s "$(command -v git)" "$tmp/bin/real-git"
cat > "$tmp/bin/git" <<'EOF'
#!/usr/bin/env bash
if [ "${HASZNO_TEST_GIT_FAILS:-false}" = true ] && [ "$1" = clone ] &&
  [[ "${3:-}" == https://github.com/haszno-labs/* ]]; then
  printf '%s\n' "$3" >> "$HASZNO_TEST_GIT_CLONES"
  mkdir -p "$4"
  printf 'incomplete checkout\n' > "$4/partial"
  exit 1
fi
exec "$(dirname "$0")/real-git" "$@"
EOF
chmod +x "$tmp/bin/git"
export HASZNO_TEST_REPO_ROOT="$tmp/src" HASZNO_TEST_GIT_CLONES="$tmp/git-clones"

# An authenticated gh clone installs directly without trying public Git.
gh_home="$HOME/gh-install"
: > "$HASZNO_TEST_GH_CLONES"
HASZNO_HOME="$gh_home" CLAUDE_SKILL_DIR="$HOME/gh-skills" HASZNO_TEST_GH_SUCCEEDS=true HASZNO_TEST_GIT_FAILS=true bash "$installer" >/dev/null
diff -u <(printf 'haszno-labs/haszno-%s\n' cli mcp skill) "$HASZNO_TEST_GH_CLONES"
test ! -e "$HASZNO_TEST_GIT_CLONES"
for repo in haszno-cli haszno-mcp haszno-skill; do
  grep -Fxq git "$gh_home/$repo/.haszno-installer-owned"
done
test -z "$(compgen -G "$gh_home/.*.clone.*")"

# If both transports fail after leaving files, the final checkout stays absent
# and a retry into the same installation home starts from a clean state.
retry_home="$HOME/retry-install"
: > "$HASZNO_TEST_GH_CLONES"
if HASZNO_HOME="$retry_home" HASZNO_TEST_GIT_FAILS=true bash "$installer" >"$tmp/retry-log" 2>&1; then
  printf 'Installer unexpectedly succeeded after both clones failed.\n' >&2
  exit 1
fi
grep -Fxq haszno-labs/haszno-cli "$HASZNO_TEST_GH_CLONES"
grep -Fxq https://github.com/haszno-labs/haszno-cli.git "$HASZNO_TEST_GIT_CLONES"
grep -Fq 'Klónozás sikertelen:' "$tmp/retry-log"
test ! -e "$retry_home/haszno-cli"
test -z "$(compgen -G "$retry_home/.*.clone.*")"
HASZNO_HOME="$retry_home" CLAUDE_SKILL_DIR="$HOME/retry-skills" bash "$installer" >/dev/null
for repo in haszno-cli haszno-mcp haszno-skill; do
  grep -Fxq git "$retry_home/$repo/.haszno-installer-owned"
done
test -z "$(compgen -G "$retry_home/.*.clone.*")"
# A fresh install lands on the pinned release, not on the newest commit.
git -C "$tmp/src/haszno-mcp" tag pinned 'HEAD~1'
HASZNO_MCP_REF=pinned HASZNO_HOME="$HOME/pinned-install" CLAUDE_SKILL_DIR="$HOME/pinned-skills" bash "$installer" >/dev/null
test "$(git -C "$HOME/pinned-install/haszno-mcp" rev-parse HEAD)" = "$(git -C "$tmp/src/haszno-mcp" rev-parse 'HEAD~1')"

# A release that does not exist stops the install and leaves no checkout behind.
if HASZNO_CLI_REF=v999.0.0 HASZNO_HOME="$HOME/missing-ref" bash "$installer" >"$tmp/ref-log" 2>&1; then
  printf 'Installer unexpectedly installed a missing release.\n' >&2
  exit 1
fi
grep -Fq 'Pinned version not found' "$tmp/ref-log"
test ! -e "$HOME/missing-ref/haszno-cli"

# The skill's newest release on main is installed, in a folder of its own that can update itself.
repo="$(cd "$(dirname "$0")/.." && pwd)"
skill_src="$tmp/src/haszno-skill"
commit() { git -C "$skill_src" add -A && git -C "$skill_src" -c user.name=Test -c user.email=test@example.invalid commit -qm "$1"; }
oldest=$(git -C "$skill_src" rev-parse HEAD)
sed "s/^HASZNO_SKILL_OLDEST=.*/HASZNO_SKILL_OLDEST=$oldest/" "$installer" > "$tmp/install.sh"
unset DISABLE_AUTOUPDATER DISABLE_UPDATES CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC HASZNO_SKILL_AUTO_UPDATE
export HASZNO_SKILL_REF='' HASZNO_HOME="$HOME/self-update" CLAUDE_SKILL_DIR="$HOME/self-update-skills"
skill="$CLAUDE_SKILL_DIR/haszno"
git -C "$skill_src" tag v9.0.0 "$oldest~1"
bash "$tmp/install.sh" >/dev/null
test ! -L "$skill" # no release yet: a plain copy, as before
cp -R "$repo/standalone" "$skill_src/"
mkdir -p "$skill_src/scripts"
cp "$repo/scripts/scan-skill.mjs" "$repo/scripts/scan-allow.json" "$skill_src/scripts/"
printf '{"version":"1.0.0"}\n' > "$skill_src/package.json"
printf '{"1.0.0":{"hu":"a","en":"a"}}\n' > "$skill_src/scripts/changes.json"
printf 'release\n' > "$skill_src/skills/haszno/SKILL.md"
commit release
git -C "$skill_src" tag v1.0.0
printf 'not released\n' > "$skill_src/skills/haszno/SKILL.md"
commit later
git -C "$skill_src" checkout -q -b side
commit_side=$(git -C "$skill_src" -c user.name=Test -c user.email=test@example.invalid commit-tree -p HEAD -m side 'HEAD^{tree}')
git -C "$skill_src" tag v2.0.0 "$commit_side" # not on main
git -C "$skill_src" checkout -q main

bash "$tmp/install.sh" > "$tmp/self-log" # an unchanged copy of the earlier installer is replaced
grep -Fq 'magától frissül' "$tmp/self-log"
test -L "$skill"
grep -Fxq release "$skill/SKILL.md"
[[ "$(node "$skill/update/update.mjs" status)" == *'"automatic": "on"'* ]]
HASZNO_SKILL_AUTO_UPDATE=0 bash "$tmp/install.sh" > "$tmp/self-off"
if grep -Fq 'magától frissül' "$tmp/self-off"; then exit 1; fi # nothing is promised that will not happen
grep -Fq 'Automatic updates are off' "$tmp/self-off"
bash "$tmp/install.sh" >/dev/null # the choice stays
[[ "$(node "$skill/update/update.mjs" status)" == *'"automatic": "off (off)"'* ]]
bash "$tmp/install.sh" --uninstall --dry-run > "$tmp/self-plan"
grep -Fq "Would remove: $skill" "$tmp/self-plan"
test -L "$skill"
printf 'mine\n' > "$skill/mine.md"
bash "$tmp/install.sh" --uninstall >/dev/null 2>&1
test -f "$skill/mine.md"
rm -- "$skill/mine.md"
# A changed older version stays, also when its own update.mjs is gone.
older="$HASZNO_HOME/skill/versions/0.9.0-aaaaaaaaaaaa"
cp -R "$(cd -P "$skill" && pwd)" "$older"
rm -r -- "$older/update"
printf 'mine\n' > "$older/mine.md"
bash "$tmp/install.sh" --uninstall >/dev/null 2>&1
test ! -L "$skill"
grep -Fxq mine "$older/mine.md"
rm -r -- "$HASZNO_HOME/skill"
# A GIT_DIR of the session does not lead the installer into the project of the user.
git init -q "$tmp/users-project"
find "$tmp/users-project" -type f | sort > "$tmp/before"
GIT_DIR="$tmp/users-project/.git" GIT_WORK_TREE="$tmp/users-project" GIT_INDEX_FILE="$tmp/users-project/index" bash "$tmp/install.sh" >/dev/null
find "$tmp/users-project" -type f | sort | diff - "$tmp/before"
test -L "$skill"
bash "$tmp/install.sh" --uninstall >/dev/null
test ! -L "$skill"
test ! -e "$HASZNO_HOME/skill"
# Somebody's own folder or link is not taken over.
mkdir -p "$skill"
printf 'mine\n' > "$skill/SKILL.md"
bash "$tmp/install.sh" >/dev/null 2>&1
grep -Fxq mine "$skill/SKILL.md"
rm -r -- "$skill"
ln -s "$tmp/project" "$skill"
bash "$tmp/install.sh" >/dev/null 2>&1
test "$(readlink "$skill")" = "$tmp/project"
rm -- "$skill"
# A version that was asked for stays.
HASZNO_SKILL_REF=v1.0.0 bash "$tmp/install.sh" > "$tmp/self-pinned"
if grep -Fq 'magától frissül' "$tmp/self-pinned"; then exit 1; fi
[[ "$(node "$skill/update/update.mjs" status)" == *'"automatic": "off (off)"'* ]]

# macOS has bash 3.2: nothing of a later one.
if grep -nE '\b(declare|local) -[A-Za-z]*[Ang]|\bmapfile\b|\breadarray\b|\bcoproc\b|\$\{[^}]*(\^|,,|@[QEPAa])\}|&>>|\|&|\bwait -n\b|\[\[? -v ' "$installer"; then
  printf 'install.sh uses something that bash 3.2 does not have.\n' >&2
  exit 1
fi
printf 'Installer/uninstaller checks passed.\n'
