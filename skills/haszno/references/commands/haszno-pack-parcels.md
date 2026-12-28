## `haszno pack` — packing, labels, end of the day _(CLI 0.35.0+)_

Needs a shop token, everything with `--yes` needs `write` scope. The order of the steps: `haszno-packing` skill.

| Command | Type | Description |
|---|---|---|
| `haszno pack [list]` | read | What waits to be packed |
| `haszno pack labels` | read | Labels to print, printed today, and orders without one |
| `haszno pack labels --print [--yes]` | write | Today's labels in one PDF, and marks them printed |
| `haszno pack done <id...> [--yes]` | write | Marks orders packed |
| `haszno pack undo <id...> [--yes]` | write | Takes the packed mark back |
| `haszno pack close <carrier> [--yes]` | write | Closes the day at the carrier (`mpl`). Final |

```bash
haszno pack labels --print          # preview: show it and ask the user first
haszno pack labels --print --yes    # only after the yes; the address opens where a member is signed in
```

- `<id>` is the first column of the list, not the order number of the shop.
- Without `--yes` every write is only a preview.
- After an unclear answer look at `haszno pack` and `haszno pack labels` before you run it again. They do not show a closing: for that run `haszno pack close <carrier>` without `--yes`, show the open parcels and the last closing, and close again only after a new yes.

Exit codes: 0 done or preview, 1 error or something was left out, 2 bad input.
