---
description: See which orders, returns and claims wait for the shop, most urgent first, and handle them one by one.
argument-hint: "[order number, buyer question or topic, or empty for everything that waits]"
---

# /haszno:orders

Query: `$ARGUMENTS` (empty means everything that waits). Reply in the user's language.
This command ends with a list and one question. It changes nothing without a yes to that one order.

## Preflight

Haszno must answer and be signed in. If not, point to `/haszno:setup` and stop.

## Plan

Read what waits, sort it by urgency, show it, then handle what the user picks. For a long list the `order-advisor` agent
can do the reading, only when this session's Haszno tools start with
`mcp__plugin_haszno_haszno__`, `mcp__haszno__` or `mcp__Haszno_MCP__`: it has no others. Otherwise (another connector name, or only the
command line) do the reading here.

## Steps

1. **One order named?** `haszno_list_orders` with `orderId`, or find the shop's own number in the list, then `haszno_get_order`.
   Skip to step 5.
2. **Orders.** `haszno_list_pending_orders` (wait for the owner), `haszno_list_orders` with `status: "error"` (stuck),
   `haszno_list_dispatch_delay_alerts`, or `haszno orders late --json` (late at the supplier).
3. **After the sale.** `haszno_list_returns` (`pending`), or `haszno returns --status pending --json` (CLI 0.26.0+), `haszno_list_warranty_claims` with `status: "nyitott"`,
   `haszno_list_unpaid_cod`, `haszno_incoming_messages` with `unreadOnly: true`.
4. **Show the list,** oldest promise to a buyer first: order number, what waits, since when, what you would do. At most ten rows,
   then how many are left.
5. **Ask which one to handle.** The steps and their traps are in
   `${CLAUDE_PLUGIN_ROOT}/skills/haszno-orders/SKILL.md`. Show the change and ask the user first, for each order: the request
   itself is not yet the yes.
   **A message:** answer with the tool that `openWith` names for its `source`; `haszno_reply_to_conversation` only for `company_chat`
   (a supplier or reseller). Name the recipient before sending. The buyer of an ordinary webshop order cannot be written to from
   Haszno: say so, and offer a text for the owner's own mailbox.

## Verification

- `next` in a list means more rows: read on, or say that the list goes on. `more` in `haszno_incoming_messages`: call it with a
  higher `limit` (at most 100). `truncated`: say how many are missing.
- A source that did not answer is „nem tudtam megnézni”, never „nincs”.
- After a write read the order or the return again. After a timeout read first, never send it twice.

## Summary

What was handled, with order numbers. What still waits, and for whom: the user, the supplier, the courier or the buyer.

## Next steps

- `/haszno:restock` when orders are late because the goods ran out.
- Refunds: the owner, at https://haszno.com/app/visszaruk.
- `/haszno:status` for the rest of the shop.
