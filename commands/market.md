---
description: Show where a webshop stands in the market, and what to look at first.
argument-hint: "[domain: own or rival webshop; empty means the own connected store]"
---

# /haszno:market

Domain: `$ARGUMENTS`. Reply in the user's language. This command only reads. It spends no credits before a yes.

## Preflight

Haszno must be signed in. If not, point to `/haszno:setup` and stop.
Rules: `${CLAUDE_PLUGIN_ROOT}/skills/haszno/references/safety.md`.

## Plan

Own connected store: free. Any other webshop: the price first, the report after the yes.

## Steps

1. **Whose shop?** No domain, or one of `haszno_list_shop_connections`: the own store, go to 2. Else go to 3.
2. **Own store.** `haszno_store_market_picture` with `part`: `price_standing`, `openings`, `rivals`, then only what the question
   needs. Several stores: `connectionId`. Go to 5.
3. **Another shop: the price.** `haszno_market_shop_report` with `domain` and `estimate: true`, or `haszno data shop-report <domain>`.
   Choose only the `sections` the question needs. No such tool on this server: `haszno_market_shop_analysis`, one analysis a
   call; `haszno_market_usage` with its `tool` tells the price of each. Say what it costs at most and how many credits are left. End your turn.
4. **After the yes.** The same call without `estimate`, or with `--yes`; else only the analyses you priced. Once: a lost answer may have been charged, so say so
   and do not repeat it. `stopped` means the credits ran out: report what came.
5. **Write the answer** as in the `haszno-market-data` skill, „One webshop in the market”.

## Verification

- Every figure has its source and date. What is `null` or in `missing` is „nincs adat”.
- No price to set, and no advice to follow a rival.

## Summary

Three findings with their numbers, the details, what is unknown, what to look at first.

## Next steps

- Own prices: `/haszno:prices`. Own product texts: `/haszno:texts`. Following a rival: the `haszno-market-data` skill.
