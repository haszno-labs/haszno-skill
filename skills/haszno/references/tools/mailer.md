## Haszno Mail for developers: own domain and figures (`haszno_mailer_*`) _(hosted, shop token)_

For letters that the owner's own program sends from its own domain. No tool sends a letter. Page: https://haszno.com/app/mailer. Templates: `haszno-marketing` skill.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_mailer_overview` | none | Read only. `canSend`, usage, domains, and the `next` step |
| `haszno_mailer_domain` | `domainId` | Read only. The DNS records to add, each with its state |
| `haszno_mailer_stats` | `days?` (7 or 30) | Read only. Sent, delivered, bounced; opened or clicked `null` means not measured |
| `haszno_mailer_domain_add` | `name` | **confirm.** Free. The first one switches Haszno Mail on; letters above the free recipients cost credits, `credits_per_recipient` each. Ask for the domain, never guess it |
| `haszno_mailer_domain_verify` | `domainId` | **confirm.** Runs in the background: read the domain again a minute later |

- **confirm** means a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
- Hand the DNS records over letter for letter. They go beside the existing ones: the owner deletes nothing, or the present mailboxes may stop.
