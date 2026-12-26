## Workspace modules (`haszno_modules_*`)

Hosted and local MCP server. Same rules as [`haszno modules`](../commands/haszno-modules-workspace-modules.md#haszno-modules--workspace-modules). The write tools need the shop
owner's write token, and every one of them the user's yes: tell the price and ask first.

| Tool | Type | Parameters |
|---|---|---|
| `haszno_modules_manifest` | read | optional `moduleId`. Start here: state, pages, commands and tools of each module |
| `haszno_modules_list_prices` | read | none |
| `haszno_modules_list_my` | read | none |
| `haszno_modules_enable` | write | `moduleId`. No `confirm` parameter: get the user's yes first. `on: false` with a link means payment is needed |
| `haszno_modules_disable` | write | `moduleId`, `confirm: true` |
| `haszno_modules_cancel` | write | `moduleId`, `confirm: true` |
| `haszno_modules_resume` | write | `moduleId`, `confirm: true` |
| `haszno_modules_activate` | write | `moduleId`, `confirm: true`. Older way; use `haszno_modules_enable` |
