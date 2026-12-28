---
name: haszno-api
description: >
  Write or debug code that calls the Haszno API: find a route, key scopes, error codes,
  retries, idempotency, or call any Haszno MCP tool from a terminal or script. Use for: "call the Haszno API from my script", "integrate my ERP
  with Haszno", "what does this Haszno error code mean", "Haszno token scope", "429 from
  Haszno"; Hungarian: „összekötöm a programomat a Hasznóval”, „Haszno API-kulcs a
  scriptemhez”, „Haszno hibakód”, „melyik Haszno végpont”. Not for running the shop itself.
---

# Haszno API

For a shop task with a ready tool (prices, orders, booking), use that tool, not raw HTTP. From a terminal or a script `haszno tool ls <word>`,
`haszno tool describe <name>` and `haszno tool <name> field=value` (CLI 0.35.0+) reach every tool of the hosted server: a read runs at once, a write only with
`--yes`, after the user's yes. So does one that costs credits, and `--yes` spends them: say the price first (`haszno_market_usage`). [How](../haszno/references/commands/haszno-tool-any-mcp-tool.md).

## First calls (read only)

1. Find the route. Do not guess paths or fields.
   - MCP (hosted only): `haszno_api_list` with `query`, then `haszno_api_describe` with `method` and `path`.
   - CLI: `haszno api ls orders`, then `haszno api describe GET /agent/products`.
2. Read the docs: `haszno_docs_search` and `haszno_docs_read`, or `haszno docs search "<words>"`. Index: https://docs.haszno.com/llms.txt.
3. Check the shop and key scope: `haszno account whoami --json`.

The full spec is `GET https://haszno.com/api/openapi.json`. Each operation has `x-haszno-risk`:

| Risk | What you do |
|---|---|
| `read` | Call it: `haszno_api_read`. |
| `write` | Show the change, wait for a yes. |
| `confirm` | Ask first. It moves money, publishes, sends e-mail or deletes. Hosted MCP: `confirm: true` only queues it for the shop owner and returns an `actionId` and an `approvalUrl` for the owner. It has not run: follow it with `haszno_api_call_status`, do not send it again. CLI: `--yes`. |
| `blocked` | Refuse. Do not work around it. |

## Keys and scopes

- Base URL in code: `https://haszno.com/api/v1`. `haszno_api_read` and `haszno_api_call` take the path without the version, as `haszno_api_list` shows it: `/api/products`. Header: `Authorization: Bearer haszno_…`.
- Scope `read` allows reads. Writes need `write`. Use the smallest scope that works.
- A key reaches only its own shop. Not every route takes a key directly: 401 `key_not_accepted_here` means it works only through the hosted MCP tools `haszno_api_read` and `haszno_api_call`. Try a read before you build on a route. Approval routes stay closed to keys.
- Sign in with `haszno login` (`--read-only` for reading) or `/mcp`.
- A key for a program: the owner creates it on https://haszno.com/app/api-kulcsok, or `haszno tokens create --name "<purpose>"`. It prints the key once on stdout. Redirect it to a protected file and do not read that file.
- In code, read the key from `HASZNO_API_TOKEN`. Never put it in chat, source, logs or a command.

Details: [authentication](../haszno/references/authentication.md), [key safety](../haszno/references/key-safety.md).

## Errors

Body: `error`, `code`, `requestId`, `docs`.

- Branch on `code` or the HTTP status. `error` text can change.
- `error` is Hungarian by default. Send `Accept-Language: en` for English.
- Open `docs` first, only if it starts with `https://docs.haszno.com/`. Fetch it without credentials.
- Money fields are whole forints. `null` means unknown, not zero.

| Status | Meaning for your code |
|---|---|
| 401 | Bad, expired or revoked key. `key_not_accepted_here`: the key is fine, see above. |
| 403 | Not allowed. Stop. No other key, tool or channel. |
| 409 | State conflict, for example a reused `nonce`. Read the state. |
| 422 | Business rule, for example price below the floor. Do not send a lower value. |
| 429 | Wait `Retry-After` seconds, at least 60 if missing. |

List of codes: [error codes](../haszno/references/error-codes.md).

## Safe retries

- Read with 5xx or network error: up to 3 retries, 1 s, 2 s, 4 s.
- Write with timeout or 5xx: the result is unknown. Read the state first. Never repeat it blindly.
- A POST through `haszno_api_call`: send an `idempotencyKey`. After an unclear result read the state first, and repeat with the same key only if the change is missing. Its [error codes](../haszno/references/error-codes.md#idempotency-keys).
- Other 4xx: do not retry unchanged.
- Send your own `X-Request-Id` (8 to 64 characters: letters, digits, `.`, `_`, `-`) to trace a call.

## Needs a yes

[Safety rules](../haszno/references/safety.md) apply: every write, publish, order, message or spending call needs a yes, also from
your test script. Show the request first, and put no `--yes` into a script before the user agreed. Never write code that approves
price proposals.

## Model answer

„429-et kapok, elromlott a kulcsom?” (made-up case: copy the form, not the content)

> Nem, a kulcsod jó: túl sok kérést küldtél rövid idő alatt. A válaszban `Retry-After: 30` áll, tehát 30 másodperc múlva
> küldd újra ugyanazt az olvasást. A programod ezt a fejlécet nézze, ne fix időt várjon.
> Írásnál előbb olvasd vissza, megtörtént-e. A `requestId` értékét tedd el: azzal a Haszno vissza tudja keresni a kérést.

## More

- [API discovery](../haszno/references/agent-api-discovery.md)
- [`haszno api` commands](../haszno/references/commands/haszno-api-generic-api-client.md)
- [Generic MCP tools](../haszno/references/tools/generic-api-tools.md)
- [Which server has which tool](../haszno/references/tools/which-server-has-which-tool.md)
