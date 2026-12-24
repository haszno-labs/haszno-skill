## `haszno oneletrajz` — job-seeker profile (alias: `haszno jobseeker`)

The profile at `https://haszno.com/shop/oneletrajzom`. The user creates it and consents to data sharing on that page.

| Command | Type | Description |
|---|---|---|
| `haszno oneletrajz show` | read | The stored profile |
| `haszno oneletrajz sectors` | read | Valid values for `--sectors` |
| `haszno oneletrajz set [--name <name>] [--email <address>] [--phone <number>] [--headline <text>] [--about <text>] [--skills <list>] [--add-skills <list>] [--sectors <list>]` | write | Change only the given fields |

`set` saves at once. `--skills` and `--sectors` replace the whole list; `--add-skills` keeps the existing skills. Write only
facts the user gave you. Finding and applying for jobs: [Recipe 25](../recipes/25-allas-keresese-es-jelentkezes.md#recipe-25-állás-keresése-és-jelentkezés-claude-code--codex--böngésző).
