# Haszno — Authentication & Credential Modes

---

## Four credential modes

### Mode 1 — Per-shop Bearer token (`Authorization: Bearer haszno_…`)

The agent/MCP/CLI mode. Used for programmatic access to a single shop's data.

**Format:** `haszno_<43 chars base64url>`  
**Env vars:** `HASZNO_API_TOKEN` (preferred) or `HASZNO_API_KEY`  
**Config file:** `~/.config/haszno/config.json` → `{ "apiKey": "haszno_…" }`  
**Target:** `https://haszno.com` only (not self-hosted deployments, see mode 2)

**Scopes:**
- `read` — GET/HEAD/OPTIONS only; write-method requests → 403
- `write` — all methods; also required for `POST /api/agent/proposals`

**Token limits:**
- Max 25 active tokens per shop
- Default expiry: 90 days; max: 365 days. Every new key expires
- An agent asks for a key and a signed-in person approves it. Never ask for, or use, the owner's password

**Getting a key (person or agent):**

| Need | Command (CLI 0.18.0+) |
|---|---|
| Sign this computer in | `haszno login` (`--read-only` for a read key) |
| A separate key for another program | `haszno tokens create --name "<what it is for>"` (`--write` only when it must change data) |
| Claude Code, everything set up (write key, tools, skills and a background listener: ask the owner first) | `curl -fsSL https://haszno.com/claude-install.sh \| bash` |

The command prints a link and a short code, then waits up to 20 minutes. As an agent: run it in the background, show
the owner the link **and** the code, and let them approve in the browser. The page may open by itself: never approve it yourself, not even in a signed-in browser.
`tokens create` prints the link and code on stderr and the key once on stdout, so keep stdout out of your own context:

```bash
(umask 077; haszno tokens create --name "Nightly report" > ~/.config/nightly-report.key)
```

Do not read or print that file; point the program at it. Without the CLI the owner can create a key in the web app
(account menu → API-kulcsok).

**Hosted MCP server, without a key:** the user signs in in the browser and allows reading, or writing too.

| Where | How |
|---|---|
| Claude Code on a computer | The plugin, then `/mcp`; or `claude mcp add --transport http haszno https://haszno.com/api/mcp` |
| Claude Code on the web (claude.ai/code) | claude.ai → Settings → Connectors → Add custom connector: `https://haszno.com/api/mcp?tools=all`. Tools appear in a new session. Without `?tools=all` a claude.ai connector lists only the core tools |

**What a shop token can reach:** its own shop's data on most routes, within its scope and, if the owner limited the key, its areas.
Do not keep a list: `haszno_api_list` shows them, `haszno_api_describe` their risk. The hosted tools `haszno_api_read` and
`haszno_api_call` reach more routes than a direct HTTP call or `haszno api`: there 401 `key_not_accepted_here` means „use these
tools”, not a bad key.

**What it cannot reach:** price-proposal decisions (403, by design), creating and listing keys, account export and deletion.

**Rate limiting on auth failures:**
- `/api/agent/*`: 20 failed Bearer attempts per IP per 15 min → 429
- `/api/mcp`: same 20/15-min cap

---

### Mode 2 — Self-hosted shared key (`x-api-key` header)

For self-hosted Haszno instances. Set `HASZNO_API_KEY` (or legacy `ARFUTAR_API_KEY`) env var on the server.  
Bearer tokens in `/api/agent/*` and `/api/mcp` are exempt from the `x-api-key` check.

**Feed exception:** `GET /feed/*` also accepts `?api_key=<value>` query param (no other route does).

---

### Mode 3 — HTTP Basic (`Authorization: Basic …`)

For the hosted demo dataset on `haszno.com`.  
Provides read/write access to a **shared synthetic demo dataset** — not live shop data.  
The CLI/MCP reads this from `HASZNO_BASIC="user:pass"`.

Failure response:
```json
{ "error": "A demóadatok megtekintéséhez hitelesítés szükséges.", "demo": true }
```
(status 401; the `demo: true` field tells the web app to show a sample instead of an error screen)

---

### Mode 4 — Session cookie (`haszno_session`)

Human-only. Created by `POST /api/v1/auth/login` or `POST /api/v1/auth/register`.

**Required for:**
- Approving / rejecting / rolling back price proposals
- Creating / listing / revoking tokens
- Account export and deletion

> **Never attempt session-only routes from agent code.** A shop token gets 401 or 403 there.

---

## Credential resolution order (CLI and MCP)

1. `HASZNO_API_TOKEN` — preferred for per-shop Bearer tokens
2. `HASZNO_API_KEY` / `ARFUTAR_API_KEY` — also accepted (shop token or legacy key)
3. `~/.config/haszno/config.json` — written by `haszno login` or `haszno_account_configure`
4. `~/.config/arfutar/config.json` — silent backwards-compatibility

The token starting with `haszno_` selects per-shop Bearer mode automatically.
Any other credential (plain string, `x-api-key`) selects legacy/full-access mode.

---

## `haszno login --password` — for scripts

Plain `haszno login` uses the browser approval above. Only `--password`, or `HASZNO_EMAIL` and `HASZNO_PASSWORD` both
set, uses this route:

`POST /api/v1/auth/cli-login` — one step: verifies password, mints a write-scope Bearer token (90-day expiry).  
Returns `{ token, scope: "write", user: { email, name, shopName } }`.  
Rate-limited: 30 attempts/IP/15 min; 10 attempts/email/15 min.

---

## Credential reach summary

| Credential | Agent routes, hosted MCP | Marketplace | Other shop routes | Proposal decisions |
|---|---|---|---|---|
| Bearer `haszno_…` | ✅ by scope | ✅ by scope | ✅ through `haszno_api_read` and `haszno_api_call`; directly only some | ❌ |
| HTTP Basic (demo) | demo data, no MCP | demo data | demo data | ❌ do not use |
| `x-api-key` (self-hosted) | ✅ | ✅ | ✅ | ❌ do not use |
| Session cookie | ❌ | ✅ | ✅ | ✅ the owner |

Bearer tokens are the **only way to get real per-shop data programmatically** on `haszno.com`.
HTTP Basic provides the synthetic demo dataset, not live shop data.

---

## Diagnosing a 401 or 403

| Symptom | Likely cause | Fix |
|---|---|---|
| `401 unauthenticated` on `/api/agent/*` | Token expired, revoked, or format wrong | Reissue token in web app |
| `403 forbidden` on `POST /api/agent/proposals` | Using `read`-scope token | Reissue with `write` scope |
| `403 "Az ügynök-token nem hagyhat jóvá árjavaslatokat."` | Calling approve/reject/rollback with Bearer | Stop, no other key. The owner decides on the web |
| `401 demo` with `demo: true` | Missing HTTP Basic on haszno.com route | Set `HASZNO_BASIC` |
| `403 seller_type_required` | Trying to syndicate a partner ad as `maganszemely` | Shop must be `kereskedo` type |
| `429 rate_limited` | Too many failed auth attempts (20/15 min) | Wait 15 min; check token format |
| `401` on one route only | Called session-only route with Bearer | Use web UI; this endpoint is not agent-accessible |

---

## Version and API path

- `/api/v1/<path>` = canonical form; unversioned `/api/<path>` is accepted but adds `Deprecation: true` header.
- `GET /api/v1` (no auth) → `{ current: "v1", supported: ["v1"] }`
- Every response includes `X-Request-Id` (echo of `X-Request-Id` request header if sent, else server-generated).
- Error bodies: `{ error: string, code: string, requestId: string }` — machine-readable `code`, Hungarian `error` by default; `Accept-Language: en` returns English.
