## `haszno jobs` — álláskeresés, és álláshirdetések cégként _(READ / WRITE)_

### `haszno jobs search [text]`, `best`, `chance <id>` _(read, CLI 0.37.0+)_

For somebody **looking** for a job; no company profile needed. Steps: [Recipe 25](../recipes/25-allas-keresese-es-jelentkezes.md).

```bash
haszno jobs search raktáros --place Békéscsaba --km 30 --json
haszno jobs best --place Békéscsaba --limit 5 --json    # needs a CV or skills on Haszno
haszno jobs chance <id> --json
```

Filters: `--place`, `--km` (0–200), `--country`, `--remote`, `--sector`, `--posted 24h|3d|7d|30d`, `--limit`; `search` also `--salary`, `--page`.

> The commands below post job ads. **Requires a company seller profile** (kereskedő). Otherwise run `haszno signup --company`
> or `haszno shop profile seller-type kereskedo …`. Posting **publishes publicly** —
> always `--dry-run` first, show the preview to the user, and only then re-run with `--yes`.

### `haszno jobs fields [--json]` _(read)_

List the accepted enum values. Run it before `post` instead of guessing.

| Flag | Values |
|---|---|
| `--field` (szakterület) | `it`, `ertekesites`, `ugyfelszolgalat`, `adminisztracio`, `penzugy`, `marketing`, `vendeglatas`, `epitoipar`, `gyartas`, `logisztika`, `egeszsegugy`, `oktatas`, `mezogazdasag`, `szepsegipar`, `egyeb` |
| `--employment` (foglalkoztatás) | `teljes`, `resz`, `diak`, `alkalmi`, `vallalkozo`, `gyakornok` |
| `--workplace` (munkavégzés) | `helyszini`, `hibrid`, `tavmunka` |
| `--experience` (tapasztalat) | `palyakezdo`, `1_3`, `3_5`, `5_plusz` |
| `--salary-period` | `ora`, `nap`, `ho`, `projekt` |
| `--salary-type` | `brutto`, `netto` |

### `haszno jobs post ...` _(write — publishes; requires `--yes`)_

```bash
# Preview (nothing is published):
haszno jobs post --title "Webshop ügyfélszolgálati munkatárs" \
  --description "Rendelések és reklamációk kezelése, e-mailes ügyfélkapcsolat." \
  --field ugyfelszolgalat --employment teljes --workplace hibrid --experience palyakezdo \
  --salary 450000 --salary-period ho --salary-type brutto --headcount 2 \
  --county Budapest --city Újbuda \
  --contact-name "Kovács Anna" --contact-email "munka@pelda.hu" --dry-run --json

# Publish — only after the user approved the preview:
haszno jobs post … --yes --json
```

Required: `--title`, `--description` (min 30 chars), `--county`, `--city`, `--contact-name`, `--contact-email` (CLI 0.15.0+).
Flags: `--title`, `--description`, `--field`, `--employment`, `--workplace`, `--experience`,
`--salary <Ft>`, `--salary-period`, `--salary-type`, `--headcount <n>`, `--county`, `--city`,
`--contact-name`, `--contact-email`, `--contact-phone`, `--show-phone` (publish the phone number —
only if the user asks), `--image <file>`, `--dry-run`, `--yes`, `--json`. Do not invent salary,
headcount or requirements — ask the user.

### `haszno jobs list [--json]` _(read)_

Own job ads with id, status and applicant count.

### `haszno jobs edit <id> [flags]` _(write — runs at once)_

Change a live ad. There is no preview and no question: show the user the change and wait for a yes first.
Takes the field flags of `post`; `--image`, `--dry-run` and `--yes` exist only on `post`.

### `haszno jobs close <id>` / `haszno jobs reopen <id>` _(write — runs at once)_

Close an ad (no more applicants) or reopen it. Neither asks back: confirm with the user first.

Applicants are handled with MCP tools, not the CLI: `haszno_shop_job_applicants_list`,
`haszno_shop_job_applicant_update`, `haszno_shop_job_applicant_cv_download`.
