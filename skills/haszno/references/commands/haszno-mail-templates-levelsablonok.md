## `haszno mail-templates` — e-mail templates of Haszno Mail _(CLI 0.28.0+)_

The same work as the hosted `haszno_email_template_*` tools; steps: `haszno-marketing` skill. A template is not a newsletter and not an automatic letter.

| Command | Type | Description |
|---|---|---|
| `haszno mail-templates [list]` | read | The shop's templates: id, name, subject, version, published or not |
| `haszno mail-templates starters` | read | The ready letters a new one can begin from |
| `haszno mail-templates get <id>` | read | Outline with the block ids, `version`, variables, last changes |
| `haszno mail-templates guide` | read | Blocks, operations, and what makes a good letter. Read it before the first edit |
| `haszno mail-templates check <id> [--links]` | read | What is missing. `--links` also opens the links: once, at the end |
| `haszno mail-templates preview <id> [--vars <json>] [--html <file>]` | read | How the letter reads; `--html` saves the page to look at |
| `haszno mail-templates create <name> [--starter <id> \| --copy-of <id>]` | write (draft) | A new letter from a ready one, as a copy, or empty |
| `haszno mail-templates edit <id> --ops <json> --base-version <n> [--group <id>] [--client <id>]` | write (draft) | Change the draft, all operations or none |
| `haszno mail-templates variants <id> --title <text> --variants <json> --base-version <n> [--group <id>]` | write (offer) | Two or three variants beside the letter; the owner chooses |
| `haszno mail-templates undo <id> (--change <version> \| --group <id>) [--client <id>]` | write (draft) | Take back one change, or everything of one group |
| `haszno mail-templates publish <id> [--expected-version <n> --yes]` | write | Without `--yes` a preview. With it the request waits for the owner |

```bash
haszno mail-templates create "Rendelés visszaigazolása" --starter order-confirmation
haszno mail-templates edit 61 --ops @ops.json --base-version 4
haszno mail-templates publish 61                                  # preview: show it and ask the user first
haszno mail-templates publish 61 --expected-version 5 --yes       # only after the yes
```

- `create`, `edit`, `variants` and `undo` save at once, **without a confirmation question**: show the change and ask first. Letters already in use stay as they are until the owner publishes.
- JSON values can be given inline, as `@file.json`, or as `-` for standard input.
- `--base-version` is the `version` you read last. On a conflict read again and rebuild the change. `--client` is the `client` of your last edit.
- `publish --yes` only asks: the owner decides at the printed address. Say „a jóváhagyásodra vár”, not „kész”.

Exit codes: 0 done, preview or a request that waits, 1 server error, 2 bad value.
