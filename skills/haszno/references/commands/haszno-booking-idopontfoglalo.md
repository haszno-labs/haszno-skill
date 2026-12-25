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

### Prices, hours and closed days

Use CLI 0.25.0 or newer: older ones lose the price of `service add`, the hours of `hours set` and the times of `closure add`.

| Command | Note |
|---|---|
| `haszno booking service add --name <name> --duration <min> [--price <Ft>] [--description <text>]`, `service update <id>` | Saves at once |
| `haszno booking resource add --name <name>`, `resource update <id>` | Saves at once. A resource has no description |
| `haszno booking hours set <file\|->` | Replaces the whole week at once: `{ "hours": [{ "day": "mon", "open": "09:00", "close": "17:00" }] }`. A day left out is closed |
| `haszno booking closure add --date <date> --open <HH:MM> --close <HH:MM> [--label <text>]` | Special hours on one day; without times the whole day is closed |

For a whole setup use `apply`: it has a dry run. Its file has the server's own fields:
[Recipe 27](../recipes/27-booking-oldal-beallitasa-uzleti-leirasbol.md). After every write check with `haszno booking export`.
