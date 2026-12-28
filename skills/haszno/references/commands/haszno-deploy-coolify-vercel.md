## `haszno deploy` — the owner's own Coolify and Vercel _(CLI 0.35.0+)_

Needs a shop token, `redeploy --yes` needs `write` scope. The owner connects the account on https://haszno.com/app/bekotesek.

| Command | Type | Description |
|---|---|---|
| `haszno deploy [status [application]] [--on coolify\|vercel]` | read | Applications and their last deployment |
| `haszno deploy log <deployment> [--on coolify\|vercel] [--lines <n>]` | read | State and the end of the build log (1–300 lines, default 100) |
| `haszno deploy redeploy <application> [--on coolify\|vercel] [--yes] [--wait] [--timeout <minutes>]` | write | Build again. Without `--yes` a preview; `--wait` only with `--yes` (1–120 minutes, default 15) |

```bash
haszno deploy redeploy minta-bolt                 # preview: show it and ask the user first
haszno deploy redeploy minta-bolt --yes --wait    # only after the yes
```

- Coolify builds the newest commit of the branch. Vercel builds its last production version again, not a newer commit.
- `ambiguous`: nothing started, because another application of that name exists or a connection could not be read. The message names the ids: show them, ask, and use the id.
- The waiting ran out? The build goes on: look with `haszno deploy log`, do not start another.
- Restart, stopping a deployment and the log of the running application: [tools](../tools/deployments.md), with [`haszno tool`](haszno-tool-any-mcp-tool.md).

- One is already running? No second one starts, and `--wait` waits for that one.

Exit codes: 0 done or preview, with `--wait`: it passed. 1 error, failed, result unknown or nothing started. 2 bad input. 3 (`--wait`, `not_started`) another deployment was already running and that one passed: look at its commit, it may be an older one.
