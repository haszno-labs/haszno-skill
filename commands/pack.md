---
description: Show what to pack today and which orders have no label, make one PDF of the labels, mark packed, close the carrier's day.
argument-hint: "[order numbers, \"labels\", \"close\", or empty for the whole day]"
---

# /haszno:pack

Query: `$ARGUMENTS` (empty means the whole day). Reply in the user's language.
This command only shows the day first. Every step that writes has its own yes.

## Preflight

Haszno must answer and be signed in. If not, point to `/haszno:setup` and stop.

## Plan

Read what waits and which labels exist, show it, then go on in this order: missing label, print, pack, mark packed, close the day.

## Steps

The traps of each step: `${CLAUDE_PLUGIN_ROOT}/skills/haszno-packing/SKILL.md`.

1. **Read.** `haszno_packing_list` and `haszno_labels_today`, or `haszno pack --json` and `haszno pack labels --json`. Keep both the
   order number (to show) and the `orderId` (to send).
2. **Show one table,** oldest first, at most 20 rows, then how many are left:

   | Rendelés | Darab | Címke | Megjegyzés |
   |---|---|---|---|

   Label: „nyomtatható”, „kinyomtatva” or „nincs”. In the last column who is packing it now, and „próba” for a practice label.
3. **Missing labels.** Ask the user first, order by order: the shop's own carrier account may charge. Then
   `haszno_create_order_shipping_label`.
4. **Print.** `haszno_labels_print` without `confirm`, ask the user first, then once with `confirm: true`. Or `haszno pack labels --print`,
   then the same with `--yes`. Give the address of the PDF: it opens where a member of the shop is signed in.
5. **Mark packed,** only what the user says is packed: `haszno_packing_mark`, or `haszno pack done <id...>`. Print comes before this.
6. **Close the day,** only when asked and as the last step: `haszno_carrier_close_day`, or `haszno pack close mpl`. Say that it is
   final before you ask.

## Verification

- After each write read the two lists again. After a timeout read first, never send it twice.
- The lists do not show a closing. No answer to it: `haszno_carrier_close_day` without `confirm`, or `haszno pack close mpl` without `--yes`. Tell the
  owner how many parcels are open and when the last closing was, and close again only after a new yes.
- Name every order that was left out, with its reason.
- A list that did not answer is „nem tudtam megnézni”, never „nincs mit csomagolni”.

## Summary

Packed, printed and still waiting, in numbers and order numbers. Whether the carrier's day is closed.

## Next steps

- Cancelling a label: the signed-in person, at the order on https://haszno.com/app/rendelesek.
- `/haszno:orders` for late and stuck orders and returns, `/haszno:restock` when something ran out while packing.
