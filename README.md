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
| Topic skills | `haszno-api`, `haszno-pricing`, `haszno-market-data`, `haszno-webshop`, `haszno-connect-shop`, `haszno-booking`, `haszno-orders`, `haszno-packing`, `haszno-shop-health`, `haszno-marketing`, `haszno-restaurant-gym`, `haszno-supplier`, `haszno-szamlazo`, `haszno-szamlazzhu`, `haszno-watchers`, `haszno-pages`: the agent loads only what the task needs |
| Commands | `/haszno:setup`, `/haszno:status`, `/haszno:prices`, `/haszno:google`, `/haszno:webshop`, `/haszno:orders`, `/haszno:texts`, `/haszno:restock`, `/haszno:pack`, `/haszno:security`, `/haszno:feedback` |
| Operations | `haszno-ceo`, `haszno-profit`, `haszno-competitors`, `haszno-conversion`, `haszno-autofix`, `haszno-launch`, `haszno-growth`, `haszno-developer`, `haszno-learn` |
| Shortcuts | `/haszno:ceo`, `/haszno:profit`, `/haszno:competitors`, `/haszno:conversion`, `/haszno:autofix`, `/haszno:launch`, `/haszno:growth`, `/haszno:developer`, `/haszno:learn` |
| Specialist agents | `pricing-advisor`, `order-advisor`, `google-advisor`, `webshop-builder`, `integration-engineer` |
| Session start | A few lines of context, only in a folder that uses Haszno |

The plugin collects no usage data. Which parts work depends on what your tool supports; the skills and the MCP server are
the common part.

`install.sh` is a separate way in: it installs the `haszno` command line tool, a local MCP server and the main skill.

---

## What can it do?

| Area | Command or skill | Guide |
|---|---|---|
| Shop and orders | `/haszno:status`, `/haszno:orders` | [Webshop](https://docs.haszno.com/en/webshop.html) |
| Products and pricing | `/haszno:prices`, `/haszno:texts` | [Automations](https://docs.haszno.com/en/automations.html) |
| Stock, restock and packing | `/haszno:restock`, `/haszno:pack` | [Restocking](https://docs.haszno.com/en/restock.html) |
| Webshop editor | `/haszno:webshop` | [Webshop](https://docs.haszno.com/en/webshop.html) |
| Market and SEO data | `/haszno:google`, `haszno-market-data` | [Data API](https://docs.haszno.com/en/data-api.html) |
| Marketing and blog | `haszno-marketing`; articles: `haszno-webshop` | [Marketing](https://docs.haszno.com/en/marketing.html) |
| Studio: pictures and videos | ask in your own words; it uses credits | [Studio](https://docs.haszno.com/en/studio.html) |
| Results as a private page | `haszno-pages` | [What Haszno can do](https://docs.haszno.com/en/capabilities.html) |
| Watchers and automations | `haszno-watchers`, `haszno-pricing` | [Automations](https://docs.haszno.com/en/automations.html) |
| Booking | `haszno-booking` | [Booking](https://docs.haszno.com/en/booking.html) |
| Restaurant and gym | `haszno-restaurant-gym` | [Restaurant](https://docs.haszno.com/en/restaurant.html) |
| Invoices | `haszno-szamlazzhu`, `haszno-szamlazo` (test invoices for now) | [Invoices](https://docs.haszno.com/en/invoices.html) |
| Shop security and deployments | `/haszno:security`; or ask "is the new version live?" | [Deployments](https://docs.haszno.com/en/deployments.html) |

You need no command: ask in your own words, and the agent picks the skill. The full list, with what to say and which tool it starts with:
[capability map](skills/haszno/references/capability-map.md). Everything Haszno does: [What Haszno can do](https://docs.haszno.com/en/capabilities.html).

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

How it stays up to date: [Updates](#updates).

No session start text wanted? Set `HASZNO_PLUGIN_CONTEXT=off` where you start your agent.

Used the script below before? Remove what it installed, or you get the skill and the tools twice: see
[Uninstall](#uninstall) (this also removes the `haszno` command). To keep the command, remove only the old MCP server
(`claude mcp remove haszno --scope user`) and the folder `~/.claude/skills/haszno`.

Only the skills, for any other agent: `npx skills add haszno-labs/haszno-skill`. Install all of them: the topic skills link to
the `haszno` skill.

---

## Use it in Claude Code on the web

[claude.ai/code](https://claude.ai/code) takes its tools from your claude.ai connectors:

1. In claude.ai open Settings → Connectors ([claude.ai/customize/connectors](https://claude.ai/customize/connectors)). If Haszno is already there, remove
   it first, so that it is not connected twice.
2. Add custom connector, with the address `https://haszno.com/api/mcp?tools=all`. Without `?tools=all` a claude.ai connector lists only the core tools.
3. Sign in to Haszno, and allow writing if the agent should also change things.
4. Start a new session in Claude Code: the tools are there.

On your own computer the plugin above is enough, or only the server: `claude mcp add --transport http haszno https://haszno.com/api/mcp`.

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

The uploaded skill cannot update itself: build and upload it again after a new version. It knows its own version. The build stops when a command would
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

## Updates

| How you installed it | What happens |
|---|---|
| Claude Code, `npx plugins add` | Claude Code updates it itself: the command above switches that on, unless you say no |
| Claude Code, `/plugin marketplace add` | Off until somebody switches it on. Run `/haszno:setup` once (it asks, and switches it on after your yes), or use `/plugin` → Marketplaces → haszno |
| Codex | Codex updates it itself when you start it in the terminal. If the update changed our start-up script, Codex asks you to approve it again |
| `install.sh` | The skill looks for a new release once a day and updates itself a day after it first saw one. More below. The `haszno` command and the local MCP server do not: you get one line when there is a newer one |
| Uploaded to claude.ai or the Claude desktop app | Cannot update itself. Upload the new file |
| `npx skills add` | By hand: `npx skills update` |
| Your own `git clone` or copy | By hand: `git pull`, and copy it again |

Claude Code looks within about ten minutes of your first message, and the new version is there in the next session. It follows
the newest state of the `main` branch directly: no release, no waiting day. By hand, or in another tool: `claude plugin marketplace update haszno &&
claude plugin update haszno@haszno`, or the install command again.

### The copy that `install.sh` makes

It looks when you start Claude Code, in the background, at most once a day. No network: nothing happens. After an update, one line in
the next session says which version came and what changed. Other agents do not start this look, so there you run `now` yourself.

```bash
node ~/.claude/skills/haszno/update/update.mjs status   # version, on or off, last look, last error, what waits
node ~/.claude/skills/haszno/update/update.mjs back     # back to the version before
node ~/.claude/skills/haszno/update/update.mjs off      # no updates by itself; "on" switches it back
node ~/.claude/skills/haszno/update/update.mjs now      # update now, without the waiting day; says how old the release is
```

`HASZNO_SKILL_AUTO_UPDATE=0` switches it off too, also when you run the installer.

- It installs only a published release of this repository, never an older version than yours.
- It waits a day, twice over: GitHub has to say that the release and its file are at least 24 hours old, and your computer has to have
  seen exactly the same content at least 24 hours before. So a new version comes at the earliest a day after your computer first saw it,
  with the next start of Claude Code. If the content changes meanwhile, the day starts again and you are told.
  The day has to go by on your computer's clock and on GitHub's.
- The installer itself does not wait: `install.sh` puts the newest release in place at once, however new it is.
- If the Haszno plugin is installed in Claude Code too, this copy does not update: Claude Code then uses the plugin's. Keep one of the two.
- A session that is open during an update reads the new pages from then on. To have only the new ones, start a new session.
- The release has to match its tag, a commit on `main`, and the fingerprint of every file. Then the security check of the version you
  already have reads the new files. If anything is wrong, your version stays and you are told. If only a rule of
  your version stops an honest release, the next one may pass, or run the installer again: it does not make these checks.
- Did you change something in the skill? Then it is not overwritten: you are told what you changed and how to switch.
- What it cannot protect you from: somebody who takes over our GitHub account and is not noticed for a day. The scan finds known patterns, not every bad intention.

**Installed with the script before version 0.7.0?** That copy cannot update itself yet. Run the installer once more, then it can.
On Windows the script works only inside WSL; without it, use the plugin.

---

## Configuration

Sign in once; you approve the key in the browser:

```bash
haszno login
```

The installer installs released versions, not the newest `main`. See the top of `install.sh` to override them.
How to handle keys: [key safety](skills/haszno/references/key-safety.md).

The legacy `ARFUTAR_API_URL` / `ARFUTAR_API_KEY` env vars and the `~/.config/arfutar`
directory are also read silently if `~/.config/haszno` does not yet exist —
backward-compatible.

---

## Loading the skill in Claude Code

With the plugin the skills are there in the next session. The script installs the main skill at `~/.claude/skills/haszno/`.
The agent loads a skill by its description: anything about Haszno, and everyday shop questions such as "how are my shops doing"
or "what should I reorder", also without the name.

For how-to questions and unknown error codes the skill reads the docs: `haszno_docs_search` /
`haszno_docs_read`, `haszno docs search|read`, or https://docs.haszno.com/llms.txt, depending on what
your version offers.

Repo checks: `npm test`, `npm run check`, `npm run scan`, `bash tests/agent-guidance.sh` and
`bash tests/references.sh` (links, anchors, description length).

A change that people install needs a new `version` in `package.json` (and in `.codex-plugin/plugin.json`) and one line for the users in
`scripts/changes.json`; `node scripts/release.mjs check` tells you, and `node scripts/release.mjs accepted` whether the copies of the last
release would take it. They never take a new allowance in `scripts/scan-allow.json` for a page of the skill: if the scan stops a page, change the page. After the merge the release workflow makes the tag and the release.

Does an agent finish everyday tasks with this skill? `node scripts/eval-tasks.mjs <model>` gives it 72 tasks in Hungarian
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
