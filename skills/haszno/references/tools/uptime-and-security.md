## Uptime and known vulnerabilities (`haszno_shop_uptime`, `haszno_shop_security*`) _(hosted, shop token)_

How to read them and what to say: `haszno-shop-health` skill.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_shop_uptime` | none | Read only. Each connected store as `down`, `slow`, `blocked`, `new` or `up`, and `since`. Looks every 3 minutes |
| `haszno_shop_security` | `siteId?`, `limit?` (1–100 findings a site, default 10) | Read only. Stores and linked code repositories: `findings`, `counts`, `unknownPackages`, `checkedAt` |
| `haszno_shop_security_repair_plan` | `siteId` | Read only. `state`, `updates`, `staying`, `last` |
| `haszno_shop_security_request_repair` | `siteId` | **confirm.** Only asks: `approvalUrl`, `expiresAt`, `actionId` for `haszno_api_call_status` |

- **confirm** means a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
- `demo: true`: made-up findings of the sample account.
- `alreadyWaiting`: a request is open, give its address again. `planChanged: true`: that waiting request would update nothing. The owner rejects it on https://haszno.com/app/jovahagyas; then show the new plan and ask again. `outcome_unknown`: look at `haszno_list_approvals`.
- `why: "newer"` on an item of the last repair: a newer version than the approved one is out, so it was left out. Show the new plan and ask again.
- The route that starts a repair refuses every key. Do not look for another one.
