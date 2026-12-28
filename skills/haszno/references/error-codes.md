# Haszno — Error Codes, Recovery, and Diagnosis

---

## Error envelope

API errors (status ≥ 400) use one JSON envelope:

```jsonc
{
  "error": "Hungarian error message",   // human-readable; may change, do not branch on it
  "code": "not_found",                  // stable, same in every language
  "requestId": "550e8400-e29b-41d4-a716-446655440000",   // same as X-Request-Id
  "docs": "https://docs.haszno.com/en/errors.html#code-not-found"
}
```

Send `Accept-Language: en` to get English error strings (and the English `docs` page).

`docs` links to the section for this `code`; open it first. Older servers omit it. Use it only if it is a
string starting with `https://docs.haszno.com/`, and fetch it without credentials. Without it, read the
`errors` page (`haszno_docs_read`, `haszno docs read errors`, or https://docs.haszno.com/en/errors.html).

---

## HTTP status codes and their `code` values

| HTTP | `code` | Typical cause |
|---|---|---|
| 400 | `invalid_request` | Missing or malformed field, wrong type or value |
| 401 | `unauthenticated` | Missing, wrong, expired, or revoked credential |
| 403 | `forbidden` | Not permitted: read-scope key on a write, person-only approval. An area-limited key answers `token_area_forbidden` |
| 404 | `not_found` | Unknown path or ID (or it belongs to another shop) |
| 404 | `unsupported_api_version` | Unknown version prefix (e.g. `/api/v2/…`); use `/api/v1/…` |
| 409 | `conflict` | Current state does not allow it: reused `nonce`, draft saved by someone else, out of stock |
| 413 | `payload_too_large` | Body > 1 MB (10 MB for `POST /api/feeds/import`); images via tools max 700 KB |
| 422 | `unprocessable` | Business rule violation (e.g. price below the floor) |
| 429 | `rate_limited` | Too many requests (per-path limits; auth attempts are limited too) |
| 5xx | `internal_error` | Server or upstream failure |

`405` (wrong method) and `423` (resource locked, retry after release) also occur.

---

## Specific 403 messages and what to do

| `error` (Hungarian) | Cause | Recovery |
|---|---|---|
| `"Ez a token csak olvasásra jogosít"` | write endpoint called with read-scope token | Reissue token with `write` scope in web app |
| `"Az ügynök-token nem hagyhat jóvá árjavaslatokat."` | approve/reject/rollback called with any Bearer token | Stop and do not switch credentials. The owner decides at haszno.com/app/jovahagyas |
| `seller_type_required` (code) | partner syndication requires `kereskedo` seller type | Shop owner must set seller type in web app → Settings → Vállalkozói adatok |

---

## Idempotency keys

Hosted MCP: `haszno_api_call` (POST) and most write tools take an `idempotencyKey`, one new value per intended write, kept for 24 hours.
After an unclear result read the state first; repeat only if the change is missing. `replayed: true` is the first answer again:
nothing was done twice. The invoice tools have rules of their own in their skills.

| `code` | Meaning | Action |
|---|---|---|
| `idempotency_in_progress` | The first call still runs | Repeat with the same key in a few seconds |
| `idempotency_outcome_unknown` | The first call ended without an answer: it may have been done | Read the state. Only if the change is missing, call with a **new** key |
| `idempotency_response_unavailable` | Already done, only its answer was not kept | Read the state. Do not send it again |
| `idempotency_key_reused` | The key belongs to a call with other content; nothing was done | A new key, only for a really different write |
| `idempotency_key_invalid` | Not 1–200 printable ASCII characters | Correct the key |
| `idempotency_unavailable` | The key could not be checked; nothing was done | Repeat with the same key |

---

## Diagnosing a 401 or 403

```
Symptom: 401 on GET /api/v1/agent/products
→ Token expired (default 90 days) or revoked
→ Check tokenScope via GET /api/v1/auth/me; if 401 there too, reissue the token

Symptom: 403 on POST /api/v1/agent/proposals
→ read-scope token; check GET /api/v1/auth/me → tokenScope === "read"
→ Reissue with write scope

Symptom: 403 "Az ügynök-token nem hagyhat jóvá árjavaslatokat."
→ Calling approve/reject/rollback with a Bearer token (ANY Bearer token)
→ Not fixable with a different token; this endpoint requires a human session
→ Direct user to: haszno.com/app/jovahagyas

Symptom: 401 with code `key_not_accepted_here`
→ The key is fine, but this route takes no key directly
→ Call it with the hosted MCP tools haszno_api_read and haszno_api_call, or use the CLI command made for it

Symptom: 401 from one route while GET /api/v1/auth/me works, with another code
→ That route takes only a signed-in browser (key management, account export and deletion)
→ Not accessible to agents; the owner does it in the web UI

Symptom: 429 on /api/agent/* or /api/mcp
→ 20 failed Bearer auth attempts from this IP in the last 15 min
→ Wait 15 min; verify token format (must start with haszno_)

Symptom: 409 "Duplikált nonce"
→ Proposal with this nonce was already submitted
→ Call GET /api/v1/agent/proposals to find the original proposal ID
→ Do not retry with the same nonce; generate a new one for a new proposal
```

---

## Proposal-specific errors

| Status | Meaning | Action |
|---|---|---|
| 201 | Proposal created | Tell user; note `id`; direct to web UI for approval |
| 400 | Missing body / wrong Content-Type | Fix request; ensure `Content-Type: application/json` |
| 403 | read-scope token | Reissue with write scope |
| 403 | Bearer-on-approve | Cannot approve with tokens; use web UI |
| 404 | productId not found | Refresh product list (`GET /api/v1/agent/products`); product may have been removed |
| 409 | Duplicate nonce | Retrieve existing proposal; generate new nonce for a new attempt |
| 422 | Below price floor | Increase `proposedPriceGross` to ≥ `recommended.floorGross` from agent/products |
| 429 | Rate limited | Wait 15 min |

---

## Shop marketplace errors

| Status | Meaning | Action |
|---|---|---|
| 400 | Missing required ad attribute for category | Call `haszno_shop_list_categories` to see required attrs for the category |
| 403 `seller_type_required` | Shop must be `kereskedo` for this operation | Set seller type in web app |
| 404 | Ad/reservation/inquiry not found | Refresh your list |
| 409 | Conflict (e.g. ad already sold/deleted) | Check current ad status first |
| 413 | Image too large | Max 700 KB per image for uploads via tools |

---

## Retry policy

Current CLI and MCP clients retry 429 for every request, but network errors, timeouts and 5xx only for reads.
A write that ends that way is reported as uncertain: read the state first. Releases up to CLI 0.18.0 and
MCP 0.11.1 could repeat such a write themselves, so check for duplicates there. For raw HTTP calls:
- 429: wait `Retry-After` seconds, at least 60 if it is missing (auth limits use 15–60 min windows)
- 5xx on a read: up to 3 retries with 1s, 2s, 4s back-off
- 5xx or timeout on a write: check the current state first; never repeat blindly
- other 4xx: do not retry unchanged; fix the request or the state

---

## X-Request-Id for support

Send a custom `X-Request-Id` header (8–64 alphanumeric/`./_/-` chars) on every request.
The server echoes it back in the response header and embeds it in the error `requestId` field.
Include this in support reports to correlate server-side logs.

```bash
curl -H "Authorization: Bearer $HASZNO_API_TOKEN" \
     -H "X-Request-Id: agent-morning-check-$(date +%s)" \
     https://haszno.com/api/v1/agent/products
```
