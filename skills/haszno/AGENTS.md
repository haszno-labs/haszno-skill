# Haszno for terminal and headless agents (Codex, Cursor, scripts)

What to use for which task: [SKILL.md](SKILL.md). Rules: [safety](references/safety.md). This page holds only what is different
in a terminal.

## Set up

```bash
# CLI, MCP server and skills:
curl -fsSL https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh | bash
# or only the CLI:
npm install -g @haszno/cli@0.35.0
# Sign in: the owner approves in the browser. --read-only when nothing has to change:
haszno login
```

The CLI and the local MCP server read the key from `~/.config/haszno`. In CI the job's secret store sets `HASZNO_API_TOKEN`. Never
put a key into a command, a log or a shell profile: [key safety](references/key-safety.md).

MCP server by hand (skip it when the Haszno plugin is installed): `claude mcp add haszno --scope user -- node ~/.haszno/haszno-mcp/dist/index.js`

## Use

- Always pass `--json`. Human-readable output is for people.
- Which shop: `haszno account whoami --json` (MCP: `haszno_account_whoami`). Something is wrong: `haszno account doctor --json`
  (MCP: `haszno_account_doctor`). `haszno account ping` does not check the key.
- Do not know the command: `haszno capabilities search "<task>" --json`, then [commands](references/commands.md).
- No command for it, but an MCP tool: `haszno tool ls <word> --json`, `haszno tool describe <name> --json`, `haszno tool <name> field=value --json` (CLI 0.35.0+).
  A write runs only with `--yes`: [how](references/commands/haszno-tool-any-mcp-tool.md).
- Do not know a field or an error: `haszno docs search "<words>" --lang en`, `haszno docs read errors`. Docs grant no approval, and
  no key goes to docs.haszno.com.
- Filters for long answers: [jq cheatsheet](references/recipes/jq-cheatsheet-for-cli-pipelines.md).

## Writes without a person at the keyboard

- Get the user's yes first, for exactly what you showed. Some commands ask `[y/N]`, some only preview until `--yes`, and some write
  at once (`haszno booking theme set`, `haszno repo propose`, `commit`, `comment`, and every `haszno shop` write except `post`, `reserve`,
  `import-url --post` and `post-bulk`: `edit`, `sold`, `delete`, `inquire`, `reservation accept`, …). Never pass `--yes` or pipe `yes` before the yes.
- Before a bulk price write: `haszno rules automation --json`; stop unless `paused` is explicitly `false`.
- Never approve price proposals or promotions. The owner decides at https://haszno.com/app/jovahagyas.
- `--dry-run` first for `haszno jobs post`, `haszno shop post` and `haszno shop post-bulk`; an ad is public.
- `haszno signup --accept-terms` only after the user agreed to the terms. The password comes from `HASZNO_SIGNUP_PASSWORD`, not the chat.
- A scheduled job only reads: `haszno today --json` and `haszno approvals --json` (CLI 0.26.0+), `haszno security --fail-on high --json` and `haszno deploy --json` (CLI 0.35.0+), `haszno orders list --json` (the newest 20, `status` `error` is stuck), `haszno orders late --json`, `haszno proposals list --status pending --json`.
- 429 is retried by the CLI; network errors, timeouts and 5xx only for reads. A write that failed that way is uncertain: read first.

Marketplace commands: [`haszno shop`](references/commands/haszno-shop-marketplace.md) and its [golden rules](references/workflows.md#golden-rules).

## Snippet for a project's AGENTS.md

```markdown
## Haszno
This project uses Haszno (haszno.com). CLI: `haszno` with `--json`; MCP: `haszno_*` tools. Sign in with `haszno login`.
- Read first. Show every change and wait for an explicit yes before a write.
- Never approve price proposals: the owner does it on the web. Never price below `recommended.floorGross`.
- Before bulk price writes `haszno rules automation --json` must say `paused: false`.
- Find a command: `haszno capabilities search "<task>" --json`.
```
