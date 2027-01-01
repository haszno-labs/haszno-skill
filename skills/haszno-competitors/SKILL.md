---
name: haszno-competitors
description: >
  Compare stored competitor offers for an own Haszno product without paid research. Use for “Benchmark competitors for my Haszno SKU” or „Versenytársi árkép a boltom mentett ajánlataiból”.
---

# Haszno: competitors

First follow [access, recovery and handoff](../haszno/references/operations.md) and [safety](../haszno/references/safety.md).
Read only. Change nothing.

Resolve the own product in `haszno_catalog_list_products`. Read `haszno_catalog_get_market_offers` with its productId.

Compare like variants, currency, tax and pack size. Show source, observation date, confidence and gross price gap; flag unknown shipping or stale matches. No paid refresh, tracking subscription or repricing. A whole rival shop instead of one product: the `haszno-market-data` skill, „One webshop in the market”.

## Mintaválasz

„Versenytársi árkép a boltom mentett ajánlataiból” (kitalált példa)

> A legolcsóbb mentett ajánlat 800 Ft-tal alacsonyabb. A szállítás díját nem ismerem.
