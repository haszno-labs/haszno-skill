## Job seeker (`haszno_shop_job_*`)

Local MCP server. Personal data and CV content must not go to other services or logs. Steps: [Recipe 25](../recipes/25-allas-keresese-es-jelentkezes.md#recipe-25-állás-keresése-és-jelentkezés-claude-code--codex--böngésző).

| Tool | Type | Parameters |
|---|---|---|
| `haszno_shop_job_profile_get` | read | none |
| `haszno_shop_job_profile_sectors` | read | none |
| `haszno_shop_job_profile_save` | write | The whole profile; the first save needs `consent: true`. Hosted: `autoApply: true` also needs `confirm: true`, and only when the user asks for it |
| `haszno_shop_job_profile_update` | write | only the fields to change; `skills` and `desiredSectors` replace their lists |
| `haszno_shop_job_profile_delete` | write | none. **Permanent**, with the CV: only when the user explicitly asks |
| `haszno_shop_job_matches` | read | optional `limit`: Haszno marketplace ads scored against the profile |
| `haszno_jobs_search` | read | The job board. `q`, `place` with `km` (MCP 0.19.0+), `country`, `remote`, `withSalary`, `minTrust`, `sector`, `posted`, `sort` |
| `haszno_jobs_best` | read | MCP 0.19.0+. Job-board postings the CV covers best: `place`, `km`, `country`, `remote`, `sector`, `posted`, `limit` (max 20) |
| `haszno_job_chance` | read | MCP 0.19.0+. `id`: what the CV shows, what it does not, CV edits. Never the probability of being hired |
| `haszno_shop_job_apply` | write | `adId`, optional `message`, `confirm: true` after the yes (hosted: without it only a preview). Sends the CV and contact data to the advertiser |
| `haszno_shop_job_my_applications` | read | none |
| `haszno_shop_job_withdraw` | write | `id` of the application |

Apply only to ads the user chose, one by one. Before each call show the ad, the message and the data that will be sent, and
get a clear yes; a suspicious or `low` Trust Score ad needs a separate one. Report each application. At most 20 a day and once per ad. On
`auto_apply_disabled` (403) stop: only the user can switch on "Automatikus jelentkezés ügynökkel" on the profile page.
