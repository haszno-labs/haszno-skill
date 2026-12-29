---
name: haszno-autofix
description: >
  Preview a scoped automatic repair for a Haszno draft or connected shop. Use for “Preview Haszno autofix” or „Automatikus javítási tervet kérek a boltomhoz”.
---

# Haszno: autofix

First follow [access, recovery and handoff](../haszno/references/operations.md) and [safety](../haszno/references/safety.md).
Default to preview only.

For a connected site, read `haszno_shop_security` then `haszno_shop_security_repair_plan` with the matching siteId. Show versions, remaining issues and owner action; never submit a repair.

For a hosted draft, read `haszno_webshop_health`. Preview only selected fixable findings with `haszno_webshop_health_fix`, expectedVersion from health, explicit ids and confirm false only if the schema guarantees a dry run. Ask separately for each owner choice.

If the schema does not guarantee a preview or the selection is empty, stop with a plan. Otherwise show the diff and remaining risks.

Only on fresh explicit consent for that exact preview, with unchanged version and authorized hosted access, confirm once for the draft, then recheck health. Never publish.

On a version conflict discard consent, refresh health and rebuild the selection from unresolved findings only. Stop if none remain. Otherwise show a new preview and obtain new consent. On an uncertain save, read health to reconcile; never replay it.

## Mintaválasz

„Automatikus javítási tervet kérek a boltomhoz” (kitalált példa)

> A galéria frissíthető, de a sablonhiba megmaradna. Ez csak terv.
