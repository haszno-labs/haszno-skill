---
name: haszno-developer
description: >
  Debug Haszno client integration errors and prepare a sanitized reproduction. Use for “Debug my Haszno SDK rate limit” or „Fejlesztői hibajegyet kérek a Haszno integrációhoz”.
---

# Haszno: developer

First follow [access, recovery and handoff](../haszno/references/operations.md) and [safety](../haszno/references/safety.md).
Read only. Change nothing.

Collect client version, operation, status, timestamp and redacted error only. Search `haszno_docs_search`, then `haszno_docs_read` for the matching section. Compare the documented inputs to the advertised schema.

Return a minimal synthetic example, expected versus actual result and a safe next diagnostic. Respect Retry-After; no raw request dumps, credential changes or mutation retries.

## Mintaválasz

„Fejlesztői hibajegyet kérek a Haszno integrációhoz” (kitalált példa)

> A 429 túl sok kérést jelez. A következő olvasás előtt várd ki a Retry-After idejét.
