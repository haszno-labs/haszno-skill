---
name: haszno-conversion
description: >
  Haszno conversion funnel diagnosis, page clicks and checkout drop-off. Use for “Diagnose my Haszno conversion rate” or „Hol esnek ki a látogatók a boltom tölcséréből?”.
---

# Haszno: conversion

First follow [access, recovery and handoff](../haszno/references/operations.md) and [safety](../haszno/references/safety.md).
Read only. Change nothing.

For a hosted shop read `haszno_webshop_element_stats` for 7 or 30 days. Use only live elements with `enough` true. For a connected shop read `haszno_get_store_stats` for sales context.

Compute purchase conversion only with positive visits and a known purchase count for the same store and window. With zero or missing visits, report conversion as unavailable. Clicks and units are not purchases. Identify one test and its success metric, not a proven cause.

## Mintaválasz

„Hol esnek ki a látogatók a boltom tölcséréből?” (kitalált példa)

> 18 rendelést látok, de látogatószám nélkül nem tudok konverziót számolni.
