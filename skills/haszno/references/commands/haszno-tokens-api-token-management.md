## `haszno tokens` — API token management

### `haszno tokens list [--json]` _(read — session auth required)_

List active API tokens for the current account.
Needs a signed-in browser session, so an API key gets an error: send the owner to the web UI.

**Output fields:** `id, name, scope, createdAt, lastUsedAt, expiresAt`

---

### `haszno tokens revoke <id>` _(write — session auth required)_

Revoke an API token by its ID.
Requires session-based authentication.
