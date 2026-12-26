#!/usr/bin/env bash
# install.sh — Haszno egységes telepítő / unified installer
#
# Telepíti a haszno-cli-t, haszno-mcp-t és haszno-skillt egy lépésben.
# Installs haszno-cli, haszno-mcp, and haszno-skill in one step.
#
# Használat / Usage:
#   bash install.sh              # telepítés / install
#   bash install.sh --uninstall  # eltávolítás / uninstall
#   bash install.sh --uninstall --dry-run  # csak lista / preview only
#
# Egysoros telepítés / one-liner:
#   curl -fsSL https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh | bash
#
# Kiadott verziók települnek, nem a legfrissebb main. Felülírás / override (tag, ág vagy commit):
#   HASZNO_CLI_REF=… HASZNO_MCP_REF=… HASZNO_SKILL_REF=…
#
# A skill ezután magától frissül (naponta egyszer néz új kiadás után, és egy napot vár vele). A telepítő maga nem vár: a legújabb
# kiadást teszi fel. / The skill then updates itself, a day after it first saw a release. This installer does not wait.
# Kikapcsolás / no automatic updates of the skill:
#   HASZNO_SKILL_AUTO_UPDATE=0 bash install.sh
#
# Lokális fejlesztési override:
#   HASZNO_SRC_DIR=~/Documents/medusa-shops/haszno-labs bash install.sh

set -euo pipefail

# ---------------------------------------------------------------------------
# Konfiguráció / Configuration
# ---------------------------------------------------------------------------
HASZNO_HOME="${HASZNO_HOME:-$HOME/.haszno}"
HASZNO_SRC_DIR="${HASZNO_SRC_DIR:-}"   # ha üres: GitHub-ról klónoz / empty: clone from GitHub
CLAUDE_SKILL_DIR="${CLAUDE_SKILL_DIR:-$HOME/.claude/skills}"

REPOS=(haszno-cli haszno-mcp haszno-skill)
GITHUB_ORG="haszno-labs"
GITHUB_BASE="https://github.com/${GITHUB_ORG}"
OWNER_FILE=".haszno-installer-owned"
# Pinned releases: change them together with a new release of this installer.
HASZNO_CLI_REF="${HASZNO_CLI_REF:-v0.28.0}"
HASZNO_MCP_REF="${HASZNO_MCP_REF:-v0.16.0}"
# The skill: empty means its newest release on main (a tag vX.Y.Z), so nothing has to be changed here for a new one.
HASZNO_SKILL_REF="${HASZNO_SKILL_REF:-}"
# Never older than this commit of main: the releases before it are from before the skill had its present form.
HASZNO_SKILL_OLDEST=509010d434fbf5af47a47b70a0572b58f9626830
DRY_RUN=false

# Started from a Git hook or with GIT_DIR set, every git command below would work in the user's own project.
for name in ${!GIT_@}; do
  case "$name" in
    GIT_SSL_CAINFO|GIT_SSL_CAPATH|GIT_SSH|GIT_SSH_COMMAND|GIT_ASKPASS|GIT_TERMINAL_PROMPT) ;;
    *) unset "$name" ;;
  esac
done

# ---------------------------------------------------------------------------
# Segédfüggvények / Helpers
# ---------------------------------------------------------------------------
log()  { printf '\033[1;32m[haszno]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[haszno][FIGYELEM]\033[0m %s\n' "$*" >&2; }
err()  { printf '\033[1;31m[haszno][HIBA]\033[0m %s\n' "$*" >&2; exit 1; }
step() { printf '\033[1;34m[haszno] ──▶\033[0m %s\n' "$*"; }

owned_by_installer() {
  local dir="$1" purpose="$2"
  [ ! -L "$dir" ] && [ ! -L "$dir/$OWNER_FILE" ] && [ -f "$dir/$OWNER_FILE" ] &&
    [ "$(cat "$dir/$OWNER_FILE")" = "$purpose" ]
}

official_checkout() {
  local dir="$1" repo="$2" origin
  [ ! -L "$dir" ] && [ -d "$dir/.git" ] && [ ! -L "$dir/.git" ] || return 1
  origin=$(git -C "$dir" config --local --get remote.origin.url) || return 1
  case "${origin%.git}" in
    "$GITHUB_BASE/$repo"|"git@github.com:$GITHUB_ORG/$repo"|"ssh://git@github.com/$GITHUB_ORG/$repo") return 0 ;;
    *) return 1 ;;
  esac
}

pinned_ref() {
  case "$1" in
    haszno-cli) printf '%s' "$HASZNO_CLI_REF" ;;
    haszno-mcp) printf '%s' "$HASZNO_MCP_REF" ;;
    haszno-skill) printf '%s' "$HASZNO_SKILL_REF" ;;
  esac
}

# The commit of a tag, an origin branch or a commit id.
resolve_ref() {
  local dir="$1" ref="$2" candidate
  for candidate in "refs/tags/$ref" "refs/remotes/origin/$ref" "$ref"; do
    git -C "$dir" rev-parse --verify --quiet "$candidate^{commit}" && return 0
  done
  return 1
}

# The newest release tag of the skill that is on main and not older than HASZNO_SKILL_OLDEST; without one, that commit.
newest_skill_release() {
  local dir="$1" tag
  while read -r tag; do
    if [[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] &&
      git -C "$dir" merge-base --is-ancestor "$HASZNO_SKILL_OLDEST" "refs/tags/$tag^{commit}" 2>/dev/null &&
      git -C "$dir" merge-base --is-ancestor "refs/tags/$tag^{commit}" refs/remotes/origin/main 2>/dev/null; then
      printf '%s' "$tag"
      return 0
    fi
  done < <(git -C "$dir" tag --list 'v*' --sort=-v:refname)
  printf '%s' "$HASZNO_SKILL_OLDEST"
}

# What to install in a checkout that has the newest tags.
wanted_ref() {
  if [ "$2" = haszno-skill ] && [ -z "$HASZNO_SKILL_REF" ]; then newest_skill_release "$1"; else pinned_ref "$2"; fi
}

# Moves an existing checkout forward to the wanted release, never back.
update_checkout() {
  local dir="$1" repo="$2" commit
  { git -C "$dir" fetch --quiet --tags origin &&
    commit=$(resolve_ref "$dir" "$(wanted_ref "$dir" "$repo")") &&
    git -C "$dir" merge --ff-only --quiet "$commit"; } ||
    warn "  A frissítés nem sikerült, folytatás a meglévő verzióval."
}

remove_owned() {
  local path="$1"
  if "$DRY_RUN"; then
    log "Eltávolítaná / Would remove: $path"
  else
    rm -rf -- "$path"
    log "Eltávolítva / Removed: $path"
  fi
}

# ---------------------------------------------------------------------------
# Előfeltételek ellenőrzése / Check prerequisites
# ---------------------------------------------------------------------------
check_prerequisites() {
  step "Előfeltételek ellenőrzése... / Checking prerequisites..."

  command -v git >/dev/null 2>&1 || err "A 'git' nem található. Telepítsd: https://git-scm.com"
  command -v node >/dev/null 2>&1 || err "A 'node' nem található. Telepítsd: https://nodejs.org (node>=20 szükséges)"
  command -v npm >/dev/null 2>&1  || err "Az 'npm' nem található. Node.js-sel együtt szokott érkezni."

  local node_ver
  node_ver=$(node -e 'process.stdout.write(process.versions.node)')
  local node_major
  node_major=$(echo "$node_ver" | cut -d. -f1)
  if [ "$node_major" -lt 20 ]; then
    err "Node.js >= 20 szükséges (jelenlegi: $node_ver). Frissítsd: https://nodejs.org"
  fi

  log "node $node_ver, npm $(npm --version) — OK"
}

# ---------------------------------------------------------------------------
# Repo klónozása / frissítése — Strategy:
#   1. HASZNO_SRC_DIR megadva → helyi másolat cp/rsync
#   2. gh elérhető és autentikált → gh repo clone
#   3. Fallback → git clone (nyilvános HTTPS)
# ---------------------------------------------------------------------------
ensure_repo() {
  local repo="$1"
  local dest="$HASZNO_HOME/$repo"

  step "Repó: $repo"
  if [ -L "$dest" ]; then
    err "A telepítés célja egy szimbolikus link; nem írjuk felül: $dest"
  fi
  if [ -e "$dest" ] && ! owned_by_installer "$dest" git && ! owned_by_installer "$dest" copy; then
    if [ -z "$HASZNO_SRC_DIR" ] && official_checkout "$dest" "$repo"; then
      # Keep legacy installs updateable without claiming their files for uninstall.
      update_checkout "$dest" "$repo"
    else
      [ -d "$dest" ] || err "A telepítés célja nem könyvtár: $dest"
      warn "Meglévő könyvtár, nincs felülírás / Existing directory, not replaced: $dest"
    fi
    return 0
  fi

  # Helyi forrás override
  if [ -n "$HASZNO_SRC_DIR" ]; then
    local src="$HASZNO_SRC_DIR/$repo"
    if owned_by_installer "$dest" git; then
      err "A cél egy Git-klón; helyi másolathoz használj másik HASZNO_HOME könyvtárat: $dest"
    fi
    if [ ! -d "$src" ]; then
      err "HASZNO_SRC_DIR=$HASZNO_SRC_DIR megadva, de '$src' nem létezik."
    fi
    if [ -d "$dest" ]; then
      log "  Frissítés helyi forrásból: $src → $dest"
      rsync -a --delete --exclude="$OWNER_FILE" --exclude='.git' --exclude='node_modules' --exclude='dist' \
        "$src/" "$dest/"
    else
      log "  Másolás helyi forrásból: $src → $dest"
      mkdir -p "$dest"
      rsync -a --exclude="$OWNER_FILE" --exclude='.git' --exclude='node_modules' --exclude='dist' \
        "$src/" "$dest/"
    fi
    # Claim only directories the installer created, never a pre-existing checkout.
    [ -e "$dest/$OWNER_FILE" ] || printf '%s\n' copy > "$dest/$OWNER_FILE"
    return 0
  fi

  # GitHub klón/pull
  if owned_by_installer "$dest" copy; then
    err "A cél egy helyi másolat; Git-klónhoz használj másik HASZNO_HOME könyvtárat: $dest"
  fi
  if [ -d "$dest/.git" ] && [ ! -L "$dest/.git" ]; then
    log "  Már megvan, frissítés."
    update_checkout "$dest" "$repo"
    return 0
  fi

  clone_repo "$repo" "$dest"
}

# Keep both clone attempts off the final path. A failed gh checkout can leave
# a nonempty directory even when the public HTTPS repo is otherwise accessible.
clone_repo() (
  local repo="$1" dest="$2" stage checkout='' gh_checkout url ref commit
  stage=$(mktemp -d "$HASZNO_HOME/.$repo.clone.XXXXXXXX") \
    || err "Nem sikerült ideiglenes könyvtárat létrehozni / Cannot create staging directory: $HASZNO_HOME"
  trap 'rm -rf -- "$stage"' EXIT

  # gh CLI preferált (privát repókhoz)
  if command -v gh >/dev/null 2>&1; then
    if gh auth status >/dev/null 2>&1; then
      gh_checkout="$stage/gh/$repo"
      mkdir "$stage/gh"
      log "  Klónozás: gh repo clone ${GITHUB_ORG}/${repo} $dest"
      if gh repo clone "${GITHUB_ORG}/${repo}" "$gh_checkout" -- --quiet; then
        checkout="$gh_checkout"
      else
        warn "  A gh klónozás nem sikerült / gh clone failed. Fallback: git clone (HTTPS)."
      fi
    else
      warn "  gh telepítve, de nincs bejelentkezve. Fallback: git clone (HTTPS)."
    fi
  fi

  if [ -z "$checkout" ]; then
    checkout="$stage/$repo"
    url="${GITHUB_BASE}/${repo}.git"
    log "  Klónozás: git clone $url"
    git clone --quiet "$url" "$checkout" || err "Klónozás sikertelen: $url"
  fi

  # Stay on the default branch (uninstall compares it with its upstream), at the pinned release.
  ref=$(wanted_ref "$checkout" "$repo")
  commit=$(resolve_ref "$checkout" "$ref") && git -C "$checkout" reset --quiet --keep "$commit" \
    || err "A rögzített verzió nem található / Pinned version not found: $repo $ref"

  printf '%s\n' git > "$checkout/$OWNER_FILE"
  # -n can succeed without moving when something has appeared at the target.
  mv -n -- "$checkout" "$HASZNO_HOME/" && [ ! -e "$checkout" ] \
    || err "A cél nem írható felül / Cannot move checkout into place: $dest"
)

# ---------------------------------------------------------------------------
# Build: npm install + npm run build
# ---------------------------------------------------------------------------
build_package() {
  local repo="$1"
  local dest="$HASZNO_HOME/$repo"
  step "Build: $repo"
  if ! owned_by_installer "$dest" git && ! owned_by_installer "$dest" copy &&
    { [ -n "$HASZNO_SRC_DIR" ] || ! official_checkout "$dest" "$repo"; }; then
    [ -f "$dest/dist/index.js" ] || err "Meglévő könyvtár build nélkül; használj másik HASZNO_HOME könyvtárat: $dest"
    warn "Meglévő build használata módosítás nélkül: $dest"
    return 0
  fi
  ( cd "$dest" &&
    if [ -f package-lock.json ]; then npm ci --quiet; else npm install --quiet --no-package-lock; fi &&
    npm run build )
  log "  $repo: build kész."
}

# ---------------------------------------------------------------------------
# CLI linkelése globálisan
# ---------------------------------------------------------------------------
link_cli() {
  local cli_dir="$HASZNO_HOME/haszno-cli"
  step "CLI globális linkelése..."
  if command -v haszno >/dev/null 2>&1; then
    log "  Meglévő 'haszno' parancs: nem írjuk felül."
    return 0
  fi

  # Próbáljuk meg npm link-kel
  local npm_root npm_prefix
  npm_root=$(npm root -g) || return 1
  npm_prefix=$(npm prefix -g) || return 1
  if [ ! -e "$npm_root/@haszno/cli" ] && [ ! -L "$npm_root/@haszno/cli" ] &&
    [ ! -e "$npm_prefix/bin/haszno" ] && [ ! -L "$npm_prefix/bin/haszno" ] &&
    ( cd "$cli_dir" && npm link --quiet 2>/dev/null ); then
    log "  'haszno' elérhető (npm link)."
    return 0
  fi

  # Fallback: ~/.local/bin symlink
  local bin_dir="$HOME/.local/bin"
  mkdir -p "$bin_dir" || return 1
  local cli_bin="$cli_dir/dist/index.js"
  local link_target="$bin_dir/haszno"

  if [ ! -f "$cli_bin" ]; then
    warn "  dist/index.js nem létezik: $cli_bin — CLI linkelés kihagyva."
    return 1
  fi

  if [ -e "$link_target" ] || [ -L "$link_target" ]; then
    warn "  Meglévő CLI bejegyzés, nincs felülírás: $link_target"
    return 0
  fi
  if [ ! -x "$cli_bin" ]; then
    { owned_by_installer "$cli_dir" git || owned_by_installer "$cli_dir" copy ||
      { [ -z "$HASZNO_SRC_DIR" ] && official_checkout "$cli_dir" haszno-cli; }; } &&
      [ ! -L "$cli_bin" ] && chmod +x -- "$cli_bin" || return 1
  fi
  ln -s "$cli_bin" "$link_target" || return 1
  log "  Symlink: $link_target → $cli_bin"
  log "  Győződj meg róla, hogy a \$PATH tartalmazza: $bin_dir"
}

# ---------------------------------------------------------------------------
# MCP regisztrálása Claude Code-ban
# ---------------------------------------------------------------------------
register_mcp() {
  step "MCP regisztrálása Claude Code-ban..."

  if ! command -v claude >/dev/null 2>&1; then
    warn "  'claude' parancs nem található — MCP regisztrálás kihagyva."
    warn "  Kézzel: claude mcp add haszno --scope user -- node $HASZNO_HOME/haszno-mcp/dist/index.js"
    return 0
  fi

  local mcp_bin="$HASZNO_HOME/haszno-mcp/dist/index.js"
  if [ ! -f "$mcp_bin" ]; then
    warn "  MCP dist nem létezik: $mcp_bin — regisztrálás kihagyva."
    return 1
  fi

  # Ellenőrzés: már regisztrálva van-e? A $HOME-ból kérdezzük: egy projekt saját .mcp.json-ja nem számít.
  if (cd "$HOME" && claude mcp get haszno) >/dev/null 2>&1; then
    log "  'haszno' MCP már regisztrálva van — kihagyás."
    return 0
  fi

  claude mcp add haszno --scope user -- node "$mcp_bin" || return 1
  log "  MCP 'haszno' regisztrálva."
}

# ---------------------------------------------------------------------------
# Skill másolása ~/.claude/skills/haszno-ba
# ---------------------------------------------------------------------------
install_skill() {
  step "Skill telepítése: ~/.claude/skills/haszno/"

  local skill_src="$HASZNO_HOME/haszno-skill/skills/haszno"
  local skill_dest="$CLAUDE_SKILL_DIR/haszno"

  if [ ! -d "$skill_src" ]; then
    warn "  Skill forrás nem található: $skill_src — kihagyás."
    return 1
  fi

  # A release that can update itself gets a folder of its own under $HASZNO_HOME/skill, and the skill is a link to it.
  local refresh="$1" updater="$HASZNO_HOME/haszno-skill/standalone/update/update.mjs"
  if [ -z "$HASZNO_SRC_DIR" ] && [ -f "$updater" ]; then
    if { [ -e "$skill_dest" ] || [ -L "$skill_dest" ]; } && [ "$refresh" != true ] && ! self_updating_skill; then
      warn "  Meglévő skill, nincs felülírás, és magától sem frissül / Existing skill, not replaced and not updated: $skill_dest"
      return 0
    fi
    set -- install --from "$HASZNO_HOME/haszno-skill" --link "$skill_dest"
    [ ! "$refresh" = true ] || set -- "$@" --replace
    # Somebody who asks for a certain version wants to stay on it.
    case "${HASZNO_SKILL_AUTO_UPDATE:-}" in 0|off|OFF|false|no) set -- "$@" --no-auto ;; esac
    [ -z "$HASZNO_SKILL_REF" ] || set -- "$@" --no-auto
    node "$updater" "$@" || return 1
    log "  Skill: $skill_dest"
    if [[ "$(node "$skill_dest/update/update.mjs" status)" == *'"automatic": "on"'* ]]; then
      log "  A skill naponta egyszer új kiadást keres, és magától frissül. Állapot, kikapcsolás, vissza az előzőre:"
      log "  The skill looks for a new release once a day and updates itself. State, switching it off, going back:"
      log "    node \"$skill_dest/update/update.mjs\" status | off | back"
    else
      log "  Az automatikus frissítés ki van kapcsolva. Kézi frissítés, visszakapcsolás:"
      log "  Automatic updates are off. Updating by hand, switching them on:"
      log "    node \"$skill_dest/update/update.mjs\" now | on"
    fi
    return 0
  fi

  if [ "$1" = true ] && [ ! -L "$skill_dest" ]; then
    rsync -a --delete --exclude="$OWNER_FILE" "$skill_src/" "$skill_dest/" || return 1
    log "  Skill frissítve: $skill_dest"
    return 0
  elif [ -e "$skill_dest" ] || [ -L "$skill_dest" ]; then
    warn "  Meglévő skill, nincs felülírás / Existing skill, not replaced: $skill_dest"
    return 0
  fi
  mkdir -p "$CLAUDE_SKILL_DIR" || return 1
  cp -a "$skill_src" "$skill_dest" || return 1
  printf '%s\n' skill > "$skill_dest/$OWNER_FILE" || return 1
  log "  Skill másolva: $skill_dest"
}

# Is the skill a link to a folder that this installer made?
self_updating_skill() {
  local dest="$CLAUDE_SKILL_DIR/haszno" target
  [ -L "$dest" ] && target=$(cd -P "$dest" 2>/dev/null && pwd) && [ -f "$target/.haszno-release.json" ] &&
    [ "$(dirname "$target")" = "$(cd -P "$HASZNO_HOME/skill/versions" 2>/dev/null && pwd)" ]
}

# ---------------------------------------------------------------------------
# Eltávolítás / Uninstall
# ---------------------------------------------------------------------------
# The downloaded versions, unless the user changed something in one of them. The version in use judges them all: a changed one may
# have lost its own update.mjs.
remove_skill_versions() {
  local updater="$1" version
  for version in "$HASZNO_HOME"/skill/versions/*; do
    if ! node "$updater" verify "$version"; then
      warn "Megmarad: módosított skill / Keeping a modified skill: $version"
      return 0
    fi
  done
  remove_owned "$HASZNO_HOME/skill"
}

uninstall() {
  step "Eltávolítás / Uninstalling..."

  local repo dest changes updater npm_root npm_prefix npm_cli keep_cli=false
  local cli_bin="$HASZNO_HOME/haszno-cli/dist/index.js"
  local skill_dest="$CLAUDE_SKILL_DIR/haszno"
  local skill_src="$HASZNO_HOME/haszno-skill/skills/haszno"
  if self_updating_skill && node "$skill_dest/update/update.mjs" verify; then
    updater="$(cd -P "$skill_dest" && pwd)/update/update.mjs"
    remove_owned "$skill_dest"
    remove_skill_versions "$updater"
  elif owned_by_installer "$skill_dest" skill &&
    diff -qr -x "$OWNER_FILE" "$skill_src" "$skill_dest" >/dev/null 2>&1; then
    remove_owned "$skill_dest"
  elif [ -e "$skill_dest" ] || [ -L "$skill_dest" ]; then
    warn "Megmarad: nem igazolt vagy módosított skill / Keeping unverified or modified skill: $skill_dest"
  fi

  # Read user-scope Claude configuration without probing or starting any MCP server.
  local claude_config="${CLAUDE_CONFIG_DIR:-$HOME}/.claude.json"
  if [ -f "$claude_config" ]; then
    if command -v node >/dev/null 2>&1 && node - "$claude_config" "$HASZNO_HOME/haszno-mcp/dist/index.js" <<'NODE'
try {
  const config = JSON.parse(require('node:fs').readFileSync(process.argv[2], 'utf8'));
  const server = config.mcpServers?.haszno;
  if (server?.type === 'stdio' && server.command === 'node' &&
      Array.isArray(server.args) && server.args.length === 1 && server.args[0] === process.argv[3] &&
      Object.keys(server.env ?? {}).length === 0) process.exit(0);
} catch {}
process.exit(1);
NODE
    then
      if "$DRY_RUN"; then
        log "Eltávolítaná / Would remove: Claude MCP haszno"
      else
        command -v claude >/dev/null 2>&1 || err "A Claude CLI szükséges az MCP eltávolításához."
        claude mcp remove haszno --scope user || err "A Haszno MCP eltávolítása nem sikerült."
      fi
    fi
  fi

  local link_target="$HOME/.local/bin/haszno"
  if [ -L "$link_target" ] && [ "$(readlink "$link_target")" = "$cli_bin" ]; then
    remove_owned "$link_target"
  fi

  if command -v npm >/dev/null 2>&1 && npm_root=$(npm root -g) && npm_prefix=$(npm prefix -g); then
    npm_cli="$npm_root/@haszno/cli"
    if [ -L "$npm_cli" ] && [ -d "$HASZNO_HOME/haszno-cli" ] &&
      [ "$(cd -P "$npm_cli" && pwd)" = "$(cd -P "$HASZNO_HOME/haszno-cli" && pwd)" ]; then
      # Removing a global package may unlink its bin; don't touch it if the bin was replaced.
      local npm_bin="$npm_prefix/bin/haszno"
      local expected_bin="../lib/node_modules/@haszno/cli/dist/index.js"
      if { [ ! -e "$npm_bin" ] && [ ! -L "$npm_bin" ]; } ||
        { [ -L "$npm_bin" ] && { [ "$(readlink "$npm_bin")" = "$expected_bin" ] || [ "$(readlink "$npm_bin")" = "$cli_bin" ]; }; }; then
        if "$DRY_RUN"; then
          log "Eltávolítaná / Would remove: @haszno/cli (npm link)"
        else
          npm uninstall --global --quiet @haszno/cli || err "A Haszno npm-link eltávolítása nem sikerült."
        fi
      else
        warn "Megmarad: módosított npm parancs / Keeping replaced npm command: $npm_bin"
        keep_cli=true
      fi
    fi
  fi

  # Remove only tracked downloads. A legacy or locally changed working copy is kept.
  for repo in "${REPOS[@]}"; do
    dest="$HASZNO_HOME/$repo"
    if [ "$repo" = haszno-cli ] && "$keep_cli"; then
      warn "Megmarad az npm-link célkönyvtára / Keeping the linked npm checkout: $dest"
      continue
    fi
    if owned_by_installer "$dest" git && [ -d "$dest/.git" ] && [ ! -L "$dest/.git" ] &&
      changes=$(GIT_OPTIONAL_LOCKS=0 git -C "$dest" status --short -- . ":(exclude)$OWNER_FILE") && [ -z "$changes" ] &&
      changes=$(git -C "$dest" ls-files --others --ignored --exclude-standard -- . ':(exclude,top)dist' ':(exclude,top)node_modules') &&
      [ -z "$changes" ] &&
      changes=$(git -C "$dest" for-each-ref --format='%(refname)' --no-merged '@{upstream}' refs/heads refs/tags refs/stash) &&
      [ -z "$changes" ] &&
      git -C "$dest" merge-base --is-ancestor HEAD '@{upstream}'; then
      remove_owned "$dest"
    elif owned_by_installer "$dest" copy && [ -n "$HASZNO_SRC_DIR" ] && [ -d "$HASZNO_SRC_DIR/$repo" ] &&
      changes=$(rsync -rclni --delete --exclude="$OWNER_FILE" --exclude='.git' --exclude='node_modules' --exclude='dist' \
        "$HASZNO_SRC_DIR/$repo/" "$dest/") && [ -z "$changes" ]; then
      remove_owned "$dest"
    elif [ -e "$dest" ] || [ -L "$dest" ]; then
      warn "Megmarad: régi, ismeretlen vagy módosított könyvtár / Keeping legacy, unverified or modified directory: $dest"
    fi
  done
  log "Ellenőrzés kész / Cleanup check complete."
}

# ---------------------------------------------------------------------------
# Shellcheck futtatása (ha elérhető)
# ---------------------------------------------------------------------------
run_shellcheck() {
  if command -v shellcheck >/dev/null 2>&1; then
    local script_path
    script_path="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"
    if [ -f "$script_path" ]; then
      shellcheck "$script_path" && log "shellcheck: OK" || warn "shellcheck figyelmeztetések — nem blokkoló."
    fi
  fi
}

# ---------------------------------------------------------------------------
# Összefoglaló / Summary
# ---------------------------------------------------------------------------
print_summary() {
  printf '\n'
  log "======================================================"
  log " Haszno telepítés kész!"
  log "======================================================"
  log " CLI:    haszno --help"
  log " MCP:    haszno_* tools in Claude Code (ha regisztrálva)"
  log " Skill:  $CLAUDE_SKILL_DIR/haszno/SKILL.md"
  log " Google Ads: haszno ads status  (marketing-skillek: haszno ads skills install)"
  log ""
  log " Bejelentkezés: haszno login   (jóváhagyás a böngészőben)"
  log ""
  log " Eltávolítás: töltsd le a friss telepítőt, majd: bash haszno-install.sh --uninstall --dry-run"
  printf '\n'
}

# ---------------------------------------------------------------------------
# Belépési pont / Entry point
# ---------------------------------------------------------------------------
main() {
  case "${1:-}" in
    --uninstall|uninstall)
      case "${2:-}" in
        '') [ "$#" -eq 1 ] || err "Használat: install.sh --uninstall [--dry-run]" ;;
        --dry-run) [ "$#" -eq 2 ] || err "Használat: install.sh --uninstall [--dry-run]"; DRY_RUN=true ;;
        *) err "Használat: install.sh --uninstall [--dry-run]" ;;
      esac
      uninstall
      return 0
      ;;
    '') ;;
    *) err "Használat: install.sh [--uninstall [--dry-run]]" ;;
  esac
  # Shellcheck futtatása induláskor (nem blokkoló)
  run_shellcheck

  log "Haszno telepítő indul... (HASZNO_HOME=$HASZNO_HOME)"
  mkdir -p "$HASZNO_HOME"

  check_prerequisites

  # Compare with the old source before pulling new skill files; do not overwrite local edits.
  local refresh_skill=false
  if [ ! -L "$CLAUDE_SKILL_DIR/haszno" ] &&
    { owned_by_installer "$CLAUDE_SKILL_DIR/haszno" skill ||
      { [ -z "$HASZNO_SRC_DIR" ] && official_checkout "$HASZNO_HOME/haszno-skill" haszno-skill; }; } &&
    diff -qr -x "$OWNER_FILE" "$HASZNO_HOME/haszno-skill/skills/haszno" "$CLAUDE_SKILL_DIR/haszno" >/dev/null 2>&1; then
    refresh_skill=true
  fi

  # 1. Repók klónozása/frissítése
  for repo in "${REPOS[@]}"; do
    ensure_repo "$repo"
  done

  # 2. CLI és MCP build
  build_package "haszno-cli"
  build_package "haszno-mcp"
  # skill-nek nincs build lépése (tiszta fájlok)

  # 3. CLI linkelése
  link_cli || warn "CLI linkelés részlegesen sikertelen — ellenőrizd kézzel."

  # 4. MCP regisztrálása
  register_mcp || warn "MCP regisztrálás részlegesen sikertelen — ellenőrizd kézzel."

  # 5. Skill telepítése
  install_skill "$refresh_skill" || warn "Skill telepítés részlegesen sikertelen — ellenőrizd kézzel."

  print_summary
}

main "$@"
