# Command conventions (for authors)

One file per command: `commands/<name>.md`, run as `/haszno:<name>`.

## Frontmatter

- `description`: one sentence, what the command does.
- `argument-hint`: only if the command takes input. Read it in the body as `$ARGUMENTS`.

## Sections, in this order

1. **Preflight**: is Haszno reachable, which shop is active. Stop here if not.
2. **Plan**: what will be read, what could be written, where it stops.
3. **Steps**: numbered. Name the MCP tool first, then the CLI command.
4. **Verification**: how to check the result by reading it back.
5. **Summary**: what to tell the user, in their language.
6. **Next steps**: at most three offers. Do not start them.

Keep each command 30 to 70 lines.

## Rules

- The skill rules apply: `skills/haszno/SKILL.md`. Do not weaken or restate all of them.
- Preview, then an explicit yes, before any write, publish, order, message or spending.
- Use only names from `scripts/truth.json`. If unsure, leave it out.
- The plugin connects the hosted MCP server. Some tools are stdio only, so give a hosted tool or a CLI command too:
  `skills/haszno/references/tools/which-server-has-which-tool.md`.
- Point to reference files with `${CLAUDE_PLUGIN_ROOT}/skills/haszno/references/...`. Do not copy them.
- Missing data is „nincs adat”, never 0. Names the user sees in Haszno stay Hungarian.
- Never ask for, print or pass a key.
