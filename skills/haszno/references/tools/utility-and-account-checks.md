## Utility and account checks

### `haszno_ping` _(read-only)_

Public health only. A successful ping does not verify credentials.

### `haszno_account_doctor` _(read-only, when available)_

Checks health, then authentication. Returns status and verified scope without
account details. If health fails, authentication is skipped. Check local
credentials on 401; stop on 403. Never ask for secrets in chat.

### `haszno_account_whoami` _(read-only)_

Use to identify the connected shop and scope, including on older servers
without doctor. Do not paste raw account details into diagnostic reports.

---

### `haszno_account_configure` _(write — confirm required)_

Save API credentials to `~/.config/haszno/config.json`. Run this once to configure
both the CLI and MCP server.

**Parameters:**
- `apiUrl` _(string, optional)_ — API base URL (default: `https://haszno.com`)
- `apiKey` _(string)_ — shop token (`haszno_…`) or legacy API key
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ ok: true }`
