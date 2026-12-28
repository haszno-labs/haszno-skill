## `haszno security` — known vulnerabilities, also in CI _(CLI 0.35.0+)_

Read only: a `read` token is enough. It repairs nothing. What the answer means: `haszno-shop-health` skill.

| Command | Type | Description |
|---|---|---|
| `haszno security [list] [--site <id>] [--fail-on high\|critical]` | read | Known vulnerabilities of the connected stores and linked code repositories |
| `haszno security plan <siteId>` | read | What a repair would update, and what stays open |

```bash
# In CI: HASZNO_API_TOKEN comes from the secret store of the job, never from the file
haszno security --site <id> --fail-on high --json
```

- `high` means high or critical.
- `--json` adds a `verdict`: `pass`, `found` or `not_checked`, with the reasons.
- Not checked is also: a comparison older than 3 days, a package list older than 3 days (WooCommerce) or 7 days (npm list: let the build send it before the check). Packages no database knows are printed, but do not change the exit code.
- In a public repository leave the list out of the log: it names what is open.

Exit codes: 0 read (with `--fail-on`: everything that can be compared was compared, no such finding), 1 error, 2 bad input. Only with `--fail-on`: 3 such a finding is open, 4 not looked at or not finished. 4 is not a pass.
