## Setup and monitoring _(CLI 0.19.0+)_

```bash
haszno init [--yes]                              # sign in, add the hosted MCP server to Claude Code, Codex and Cursor, install the skill
haszno doctor --fix [--yes]                      # shows, then repairs what can be repaired safely
haszno today [--json]                            # CLI 0.26.0+: the five most urgent to-dos over all shops, read only
haszno orders watch [--interval <sec, min 15>]   # prints new orders; --json: one order per line
haszno completion <bash|zsh|fish>                # shell completion script
```

`today` names what it could not read: that is unknown, not fine.

`init` and `doctor --fix` change the agents' config files (with a backup): use `--yes` only when the owner asked for it.
