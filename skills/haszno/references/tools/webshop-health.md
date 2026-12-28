## Check of a Haszno webshop, clicks and review comments (`haszno_webshop_*`) _(hosted, shop token)_

When to use them: `haszno-webshop` skill. `slug` is only needed with more than one webshop.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_webshop_health` | `outside?` | Read only. `findings` (`fix` or `improve`), what is ready to repair, `version`. `outside: true` also opens the links and pictures |
| `haszno_webshop_health_fix` | `expectedVersion`, `ids?` | **confirm.** Repairs what is `fixable`, as one new draft. Publishes nothing |
| `haszno_webshop_element_stats` | `days?` (7 or 30), `page?` | Read only. What visitors press on the published pages. `state` `offline` (visitors cannot open the shop) or `old` (published before counting began): a zero says nothing |
| `haszno_webshop_review_comments` | `status?` (`open`, `done`, `all`), `limit?`, `offset?` | Read only. What guests of the review link wrote |
| `haszno_webshop_review_comment_update` | `commentId`, `status?`, `reply?` | **confirm.** The guest reads the reply: show `guestWillRead` |

- **confirm** means a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
- `decide: true` on a finding: the owner has to choose. Name it in the question, and send its id in `ids` only after that yes.
- `outsideNotChecked`: the links and pictures were not opened. Say so.
