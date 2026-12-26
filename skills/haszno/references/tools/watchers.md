## Watchers (`haszno_watchers_*`) _(hosted, shop token)_

Seventeen daily checks of the shop's own data. What each finds and how the work goes: `haszno-watchers` skill. All but the list need a `write` key.

Kinds: `csomag`, `utanrendeles`, `hirdetes`, `haszon`, `dragulas`, `google`, `kulcsszo`, `kozel`, `kategoria`, `hianyzo`, `bolti_kereses`, `eredmeny`, `kepleiras`, `szezon`, `visszakuldes`, `kifogyott_masnal`, `elfekvo`.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_watchers_list` | `kind?`, `limit?` (1–100, default 20) | Read only. `watchers`, `findings`, `total`, `costs`, `maySwitch`, `checkedAt`, `running`, `page`. Never the buyer's name or e-mail |
| `haszno_watchers_set` | `on?`, `off?` (lists of kinds), `costs?` (`paymentFeePct` 0–20, `shippingCostNetPerUnit` 0–50 000) | **confirm.** Without it before and after |
| `haszno_watchers_run` | none | Looks at once, without a preview: ask the user first. 429 `watch_too_soon` within 10 minutes |
| `haszno_watchers_dismiss` | `ids` (at most 100) | **confirm.** „Most nem”: back after 30 days at the earliest |
| `haszno_watchers_request_action` | `kind` (`utanrendeles`, `hirdetes`, `haszon`, `dragulas`, `elfekvo`), `items` (`id`, `value?`; at most 100), `percent?` (only `elfekvo`) | **confirm.** Only asks: the owner decides at the `approvalUrl` |

- **confirm** means a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
- `value`: the quantity for `utanrendeles` (left out: the suggested one); for `haszon` and `dragulas` required, exactly the `neededGross` of the finding.
- The other kinds only tell: no tool acts on them (a route answers 403 `watch_person_only`), the signed-in person presses the button on the `page`.
- `elfekvo` needs `percent`: 10, 15, 20 or 30.
- A request answers `pending: true`, `approvalUrl`, `expiresAt` and an `actionId` for `haszno_api_call_status`. Do not send it again.
