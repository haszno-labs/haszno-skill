## `haszno webshop` — edit the hosted webshop

No command except `publish` changes the live shop, but `tool` can call any hosted tool, also one that publishes: never use
it for that. The owner publishes in Haszno, under Webshop → Ügynökök; a yes in the chat is not enough. Steps:
[Recipe 29](../recipes/29-edit-and-publish-the-hosted.md#recipe-29-edit-and-publish-the-hosted-webshop).

| Command | Type | Description |
|---|---|---|
| `haszno webshop list` | read | The account's webshops |
| `haszno webshop pages` | read | Pages of the draft and the `draftVersion` |
| `haszno webshop inspect [page] [--verbose]` | read | The whole draft, or one page with its widgets |
| `haszno webshop widgets [--category <category>]` | read | Available widgets |
| `haszno webshop widget <type>` | read | Settings and an example of one widget |
| `haszno webshop designs [--kind <kind>]` | read | Page templates, looks, phone menus, checkouts and free extras, with sample shops _(CLI 0.30.0+)_ |
| `haszno webshop guide [section]` | read | The site builder guide |
| `haszno webshop validate` | read | Errors and warnings in the draft |
| `haszno webshop preview [--page <page>]` | read | Address of the published site or page; the draft is not visible there |
| `haszno webshop batch --ops <json> --base-version <n> [--expect <json>] [--dry-run]` | write (draft) | Several page changes in one save |
| `haszno webshop brand --base-version <n> [--primary <color>] [--secondary <color>] [--font <family>] [--display-font <family>] [--logo <url>] [--design <name>]` | write (draft) | Colours, fonts, logo, look: an id from `designs`, with `-ios` for its current version |
| `haszno webshop undo --base-version <n>` | write (draft) | Step the draft back one version |
| `haszno webshop publish --webshop-id <id> --expected-version <n> --approval-code - --yes` | write (**live**) | Make the approved draft live. The owner makes the five-minute code in Haszno and types it into the hidden prompt: never ask for it in the chat. Usually the owner publishes in Haszno |
| `haszno webshop tool <name> [--args <json>]` | depends | Call any hosted `haszno_webshop_*` tool |
| `haszno webshop templates [list\|get <id>]` | read | The shop's own page templates and the ready ones of Haszno, by number or by name such as `coffee` (alias `mintak`) _(CLI 0.31.0+)_ |
| `haszno webshop templates save <name> --from-draft [--pages <pages>] [--look]` | write | Puts pages of the draft aside as a template, at once. Or `--content @template.json`. An old one: `--id <id> --base-version <n>`, preview without `--yes` |
| `haszno webshop templates apply <id> [--pages <pages>] [--no-look] [--copy]` | write (draft) | Preview; saves with its `--base-version <n> --plan-hash <hash> --yes` |
| `haszno webshop templates delete <id>` | write | Preview; deletes with `--base-version <n> --yes` |
| `haszno webshop own-designs [list\|get <id>]` | read | The shop's own HTML designs and the pages that show them (alias `sajat-dizajnok`). `get` writes the code into files with `--html <file> --css <file>` _(CLI 0.31.0+)_ |
| `haszno webshop own-designs upload <file.html> [--css <file>] [--name <name>] [--yes]` | write | Preview: what the server takes out; saves with `--yes`. A new version: `--id <id> --base-version <n>` |
| `haszno webshop own-designs delete <id> [--yes]` | write | Refused while a published page or the draft shows it |
| `haszno webshop studio` | write (draft) | Interactive terminal studio, for people |

- `--slug <slug>` picks the webshop when the account has more than one. `own-designs` and `templates list|get|delete` have no `--slug`: they belong to the account.
- JSON values can be given inline, as `@file.json`, or as `-` for standard input.
- `batch`, `brand`, `undo` and a new template (`templates save`) save at once, without a confirmation question.
- A saved own design is on no page yet: `batch` puts it into the draft with `add_widget`. `designs` lists the ready looks of Haszno, `own-designs` the shop's own files.
  Limits, errors and what is taken out: [uploads, designs and templates](../tools/webshop-uploads.md).
