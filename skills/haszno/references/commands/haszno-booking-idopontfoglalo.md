## haszno booking — Időpontfoglaló (appointment booking)

Needs a shop token; changes need `write` scope. **No command here asks a question before it writes**, except where `--yes` is noted:
show the change and ask the user first. Never invent a price.

| Command | What it does |
|---|---|
| `haszno booking status --json` | Checklist and next step. Use `--json` |
| `haszno booking export` | The whole setup as JSON: page, services, resources, hours, closures. Also a backup |
| `haszno booking apply <file\|-> [--dry-run] [--yes]` | Services, resources, hours and page in one call. Without `--yes` a dry run |
| `haszno booking theme set …` | Look of the page. The live page changes at once |
| `haszno booking service list` / `resource list` | Current entries |
| `haszno booking service remove <id>` / `resource remove <id>` | Hides the entry; earlier bookings stay |
| `haszno booking closure add --date <YYYY-MM-DD>` / `closure remove <id>` | A whole closed day |
| `haszno booking publish --yes` / `unpublish --yes` | Refused (422) without a service, a resource and opening hours |
| `haszno booking appointments --from <YYYY-MM-DD> --to <YYYY-MM-DD> --json` | Booked appointments. Both dates are required |

Theme options: `--accent <hex>`, `--background light|soft|dark`, `--radius sharp|soft|round`, `--font inter|serif|rounded`,
`--logo <url>`, `--cover <url>`, `--headline <text>`, `--button <text>`.

### Use `apply` for services, prices and hours

Up to CLI 0.24.0 some single commands do not do what they print. Use `haszno booking apply` or the hosted MCP tools instead:

| Command | Problem |
|---|---|
| `haszno booking service add`, `service update` with `--price` | The price is not saved |
| `haszno booking hours set` | The server refuses the format (400) |
| `haszno booking closure add` with `--open`, `--close` | The hours are not saved: the whole day is closed |

The file for `apply` has the server's own fields: see the example in
[Recipe 27](../recipes/27-booking-oldal-beallitasa-uzleti-leirasbol.md). After every write check with `haszno booking export`.
