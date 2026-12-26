## `haszno webshop` — edit the hosted webshop

Everything except `publish` changes only the draft, but `tool` can call any hosted tool, also one that publishes: never use
it for that. The owner publishes in Haszno, under Webshop → Ügynökök; a yes in the chat is not enough. Steps:
[Recipe 29](../recipes/29-edit-and-publish-the-hosted.md#recipe-29-edit-and-publish-the-hosted-webshop).

| Command | Type | Description |
|---|---|---|
| `haszno webshop list` | read | The account's webshops |
| `haszno webshop pages` | read | Pages of the draft and the `draftVersion` |
| `haszno webshop inspect [page] [--verbose]` | read | The whole draft, or one page with its widgets |
| `haszno webshop widgets [--category <category>]` | read | Available widgets |
| `haszno webshop widget <type>` | read | Settings and an example of one widget |
| `haszno webshop designs [--kind <kind>]` | read | Page templates, looks, phone menus, checkouts and free extras, with sample shops _(CLI 0.29.0+)_ |
| `haszno webshop guide [section]` | read | The site builder guide |
| `haszno webshop validate` | read | Errors and warnings in the draft |
| `haszno webshop preview [--page <page>]` | read | Address of the published site or page; the draft is not visible there |
| `haszno webshop batch --ops <json> --base-version <n> [--expect <json>] [--dry-run]` | write (draft) | Several page changes in one save |
| `haszno webshop brand --base-version <n> [--primary <color>] [--secondary <color>] [--font <family>] [--display-font <family>] [--logo <url>] [--design <name>]` | write (draft) | Colours, fonts, logo, look: an id from `designs`, with `-ios` for its current version |
| `haszno webshop undo --base-version <n>` | write (draft) | Step the draft back one version |
| `haszno webshop publish --webshop-id <id> --expected-version <n> --approval-code - --yes` | write (**live**) | Make the approved draft live. The owner makes the five-minute code in Haszno and types it into the hidden prompt: never ask for it in the chat. Usually the owner publishes in Haszno |
| `haszno webshop tool <name> [--args <json>]` | depends | Call any hosted `haszno_webshop_*` tool |
| `haszno webshop studio` | write (draft) | Interactive terminal studio, for people |

- `--slug <slug>` picks the webshop when the account has more than one.
- JSON values can be given inline, as `@file.json`, or as `-` for standard input.
- `batch`, `brand` and `undo` save at once, without a confirmation question.
