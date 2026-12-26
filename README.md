# haszno-skill

**English** | [Magyar](README.hu.md)

[![Haszno skill on skills.sh](https://skills.sh/b/haszno-labs/haszno-skill)](https://skills.sh/haszno-labs/haszno-skill)
[![GitHub stars](https://img.shields.io/github/stars/haszno-labs/haszno-skill)](https://github.com/haszno-labs/haszno-skill)

**The Haszno plugin for coding agents**: skills, commands, specialist agents and the hosted MCP server for
[haszno.com](https://haszno.com) in one install.

---

## What is this?

A plugin that makes your coding agent know Haszno, like the Vercel plugin does for Vercel. It contains:

| Part | What it gives |
|---|---|
| Hosted MCP server | Your products, prices, orders, market data and webshop as tools. You sign in in the browser, no key to copy |
| `haszno` skill | The whole platform: how your shops are doing, orders, stock, product texts, marketplace. One page of safety rules and step-by-step recipes |
| Topic skills | `haszno-api`, `haszno-pricing`, `haszno-market-data`, `haszno-webshop`, `haszno-connect-shop`, `haszno-booking`, `haszno-orders`, `haszno-marketing`, `haszno-restaurant-gym`, `haszno-supplier`, `haszno-szamlazzhu`: the agent loads only what the task needs |
| Commands | `/haszno:setup`, `/haszno:status`, `/haszno:prices`, `/haszno:google`, `/haszno:webshop`, `/haszno:orders`, `/haszno:texts`, `/haszno:restock` |
| Specialist agents | `pricing-advisor`, `order-advisor`, `google-advisor`, `webshop-builder`, `integration-engineer` |
| Session start | A few lines of context, only in a folder that uses Haszno |

The plugin collects no usage data. Which parts work depends on what your tool supports; the skills and the MCP server are
the common part.

`install.sh` is a separate way in: it installs the `haszno` command line tool, a local MCP server and the main skill.

---

## Install the plugin

For Claude Code, Codex, Cursor, GitHub Copilot CLI, Kimi Code, Grok Build and VS Code, whichever the installer finds on your
computer (needs Node.js 18 or later). We test it in Claude Code and Codex:

```bash
npx plugins add haszno-labs/haszno-skill
```

Or inside Claude Code, without Node.js for the installation:

```
/plugin marketplace add haszno-labs/haszno-skill
/plugin install haszno@haszno
```

Then start a new session and sign in: in Claude Code run `/mcp` and choose the Haszno server, or run `/haszno:setup`. If you have
more than one shop, you pick one there. The shop's owner also decides whether the agent may write; everyone else gives read access.

Update in Claude Code: `claude plugin marketplace update haszno && claude plugin update haszno@haszno`, then start a new session.
In other tools run the install command again. `/haszno:setup` tells you when your plugin is older than the newest version on
GitHub; it never updates by itself.

No session start text wanted? Set `HASZNO_PLUGIN_CONTEXT=off` where you start your agent.

Used the script below before? Remove what it installed, or you get the skill and the tools twice: see
[Uninstall](#uninstall) (this also removes the `haszno` command). To keep the command, remove only the old MCP server
(`claude mcp remove haszno --scope user`) and the folder `~/.claude/skills/haszno`.

Only the skills, for any other agent: `npx skills add haszno-labs/haszno-skill`. Install all of them: the topic skills link to
the `haszno` skill.

---

## Use it in the claude.ai chat

The chat has no command line, so there is a separate version of the skill without the commands. It is one file, made from the
same pages:

1. Build it (Node.js 20 or later and `zip`): `node scripts/build-chat.mjs`. The file is `dist/chat/haszno.zip`.
2. In the Claude sidebar open Plugins ([claude.ai/plugins](https://claude.ai/plugins)), then Add → Upload plugin, and choose the
   file. If you still see the Customize menu: Customize → Skills → “+” → Create skill → Upload a skill. Code execution has to be
   switched on in Claude's settings.
3. Connect your shop: [claude.ai/customize/connectors](https://claude.ai/customize/connectors) → Add → Add custom connector, with
   the address `https://haszno.com/api/mcp`, then sign in. Pictures: [haszno.com/mcp](https://haszno.com/mcp).

The uploaded skill does not update itself: build and upload it again after a new version. The build stops when a command would
stay in the text. What is left out or worded differently is listed in `scripts/chat.json`; after changing a skill, read
`node scripts/build-chat.mjs --dropped`.

---

## Install everything with the script

Use this when you also want the `haszno` command line tool.

```bash
curl -fsSL https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh | bash
```

Or by cloning:

```bash
git clone https://github.com/haszno-labs/haszno-skill.git /tmp/haszno-skill-install
bash /tmp/haszno-skill-install/install.sh
```

### Local source (for development):

```bash
HASZNO_SRC_DIR=~/src/haszno-labs \
  bash install.sh
```

### Uninstall

Download the installer and preview what it would remove before running it:

```bash
curl -fsSLo haszno-install.sh https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh
bash haszno-install.sh --uninstall --dry-run
bash haszno-install.sh --uninstall
```

The uninstaller keeps CLI login settings, other tools and files, and any skill
or checkout it cannot identify as installer-owned and unchanged. For older
installations without ownership markers it can remove matching CLI links and
the matching Claude MCP registration but leaves the unmarked directories for
manual review. Use the same overrides as during installation if you used
`HASZNO_HOME`, `CLAUDE_SKILL_DIR`, or `HASZNO_SRC_DIR`.
To refresh an old, unmarked development copy made with `HASZNO_SRC_DIR`,
choose a new `HASZNO_HOME`; the installer will not overwrite the old copy.

---

## Configuration

Sign in once; you approve the key in the browser:

```bash
haszno login
```

The installer installs pinned releases, not the newest `main`. See the top of `install.sh` to override them.
How to handle keys: [key safety](skills/haszno/references/key-safety.md).

The legacy `ARFUTAR_API_URL` / `ARFUTAR_API_KEY` env vars and the `~/.config/arfutar`
directory are also read silently if `~/.config/haszno` does not yet exist —
backward-compatible.

---

## Loading the skill in Claude Code

After installation the skill is automatically available at `~/.claude/skills/haszno/`.
Keywords such as `haszno`, `haszno.com`, `dropshipping`, `árajánlat`, `automatika`,
`termékötlet` and similar automatically load it.

For how-to questions and unknown error codes the skill reads the docs: `haszno_docs_search` /
`haszno_docs_read`, `haszno docs search|read`, or https://docs.haszno.com/llms.txt, depending on what
your version offers.

Repo checks: `npm test`, `npm run check`, `npm run scan`, `bash tests/agent-guidance.sh` and
`bash tests/references.sh` (links, anchors, description length).

Does an agent finish everyday tasks with this skill? `node scripts/eval-tasks.mjs <model>` gives it 27 tasks in Hungarian
in a made-up shop behind a pretend server, never in a real one, and checks facts: the tools called, nothing written before
the owner's yes, the right figures. It uses your signed-in `claude` command and spends its quota. For a few tasks only, add
their names from `evals/tasks.json`.

---

## Registering the MCP server in Claude Code

Only for the script install: the plugin already brings its server.

```bash
claude mcp add haszno --scope user -- node ~/.haszno/haszno-mcp/dist/index.js
```

`install.sh` does this automatically if the `claude` command is available.

---

## Haszno Shop — free marketplace

The Haszno Shop is a free classified-ads marketplace. No plans, no fees.

**Quick start:**

```bash
haszno login            # one-time — saves token for CLI + MCP
haszno shop search "iPhone 14" --json         # find ads
haszno shop post --title "Billy polc" --category butor --price 8000 \
  --condition hasznalt --county Budapest --dry-run   # preview an ad
```

**Shop features:**

| Feature | CLI | MCP |
|---|---|---|
| Price negotiation / counter-offer | `haszno shop reservation counter <id> --price <Ft>` | `haszno_shop_counter_offer` |
| Accept seller's counter-offer | `haszno shop reservation accept-counter <id>` | `haszno_shop_accept_counter` |
| Reservation messaging | `haszno shop reservation messages/message <id>` | `haszno_shop_list_messages` / `haszno_shop_send_message` |
| Leave a review | `haszno shop reservation review <id> --rating 1-5` | `haszno_shop_review` |
| Reply to inquiry | `haszno shop inquiry reply <id> --message ...` | `haszno_shop_reply_inquiry` |
| Saved searches + e-mail alerts | `haszno shop saved-search add/list/remove` | `haszno_shop_save_search` / `haszno_shop_list_saved_searches` / `haszno_shop_delete_saved_search` |
| Price-drop watch | `haszno shop watch/unwatch <adId>` | `haszno_shop_watch_price` |
| Import from external URL | `haszno shop import-url <url> [--post]` | `haszno_shop_import_from_url` |
| Ad creation draft (server-side) | `haszno shop draft show/save/clear` | `haszno_shop_get_draft` / `haszno_shop_save_draft` / `haszno_shop_clear_draft` |
| Bulk posting (CSV or photo folder) | `haszno shop post-bulk <src> [--from-photos] [--dry-run] [--yes]` | — |
| AI background removal | `haszno shop post --remove-bg` | `haszno_shop_remove_background` |
| Delete ad | `haszno shop delete <id>` | _(use `haszno_shop_set_ad_status`)_ |
| Session token management | `haszno tokens list/revoke` / `haszno logout` | — |

Mention Haszno in a marketplace request (`haszno hirdetés`, `haszno foglalás`, `add fel Hasznóra`) to load the skill.
Questions about your own shops („hogy mennek a boltjaim?”, "what should I reorder") load it without the name too.

See `skills/haszno/references/recipes.md` Recipes 9–21 for step-by-step workflows.

---

## Related repos

These three repos together form the Haszno agent SDK:

| Repo | Description |
|---|---|
| [haszno-labs/haszno-cli](https://github.com/haszno-labs/haszno-cli) | `haszno` CLI — from shell and cron |
| [haszno-labs/haszno-mcp](https://github.com/haszno-labs/haszno-mcp) | MCP server — for Claude Desktop / Claude Code |
| [haszno-labs/haszno-skill](https://github.com/haszno-labs/haszno-skill) | Claude skill + unified installer (this repo) |

**How they work together:**

- The **skill** (`skills/haszno/SKILL.md`) tells the agent when and how to use the Haszno
  tools: it prefers the MCP in an interactive Claude Desktop / Claude Code session, and falls
  back to the CLI when MCP is unavailable.
- The **CLI** and the **MCP** share the same API key and configuration directory
  (`~/.config/haszno`), so `haszno login` (or setting the env vars) configures both at once.
- `install.sh` (in this repo) installs all three packages in a single run.

---

## Documentation

Full developer docs: [https://docs.haszno.com/en/](https://docs.haszno.com/en/)

---

## Requirements

- `git`
- `node >= 20`
- `npm`
- `claude` _(optional — required for automatic MCP registration)_

---

## License

MIT — see [LICENSE](LICENSE).
