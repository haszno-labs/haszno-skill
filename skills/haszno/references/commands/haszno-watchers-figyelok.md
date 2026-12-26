## `haszno watchers` — the shop's watchers (figyelők) _(CLI 0.30.0+)_

Needs a shop token; everything but the list needs `write` scope. What each kind finds: `haszno-watchers` skill.

| Command | Type | Description |
|---|---|---|
| `haszno watchers [list] [--kind <kind>] [--limit <n>]` | read | Which watchers are on and what they found |
| `haszno watchers on <kind...> [--yes]` | write | Switch watchers on |
| `haszno watchers off <kind...> [--yes]` | write | Switch watchers off; what they found is hidden |
| `haszno watchers costs [--payment-fee <pct>] [--shipping <Ft>] [--yes]` | write | The shop's own costs that `haszon` counts with. One given: the other stays. None given: shows them |
| `haszno watchers run` | write | Look again now, **without a confirmation question**; once in 10 minutes |
| `haszno watchers dismiss <id...> [--yes]` | write | „Most nem”: put findings aside for 30 days |
| `haszno watchers act <kind> <id[=value]...> [--percent <n>] [--yes]` | write | Ask the owner to act on findings |

```bash
haszno watchers off elfekvo                 # preview: show it and ask the user first
haszno watchers off elfekvo --yes           # only after the yes
haszno watchers act utanrendeles 812=40     # preview; with --yes it waits for the owner's approval
```

- Without `--yes` nothing changes, except with `run`.
- `act` works for `utanrendeles`, `hirdetes`, `haszon`, `dragulas` and `elfekvo`. It never acts by itself: the owner decides at the printed address.
- The value is the quantity for `utanrendeles`, and exactly the price the finding shows for `haszon` and `dragulas`, where it is required.
- The other kinds only tell, also the six newest (`kozel`, `kategoria`, `hianyzo`, `bolti_kereses`, `eredmeny`, `kepleiras`, _CLI 0.31.0+_): the signed-in person acts on the page.
- `elfekvo` needs `--percent` 10, 15, 20 or 30.

Exit codes: 0 done, preview or a request that waits, 1 server error, 2 bad value.
