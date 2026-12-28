---
name: haszno-restaurant-gym
description: >
  Daily work of a restaurant or a gym on Haszno. Restaurant: menu, prices, sold-out dishes, kitchen orders, QR
  menu. Gym: members and passes, class timetable, check-in at the reception. Use for: "take the goulash off for
  today", "what is waiting in the kitchen", "is this member's pass still valid"; Hungarian: „elfogyott a
  gulyás”, „mi van a konyhán?”, „legyen 3200 a rántott hús”, „mennyi a mai bevétel az étteremben?”, „érvényes
  még a bérlete?”, „kinek jár le a bérlete a héten?”, „milyen órák vannak ma?”, „léptesd be a vendéget”. Not
  for orders of a webshop (haszno-orders) and not for an appointment page (haszno-booking).
---

# Haszno restaurant and gym

People ask in the middle of a shift: answer short, the needed fact first.

## First calls (read only)

| Need | MCP |
|---|---|
| Menu, prices, what is sold out | `haszno_restaurant_get_menu` with `query` or `state` |
| Orders in the kitchen; the day's orders and takings | `haszno_restaurant_list_orders`, `scope` `active` or `today` |
| Website, tables, opening hours | `haszno_restaurant_get_site` |
| Is a pass valid, whose ends within a week | `haszno_fitness_search_members` with `query`, or `state: "expiring"` |
| Classes and free places | `haszno_fitness_list_classes`, `days: 7` for a week |

`next` in an answer means there is more: read on before you say „mind”. `revenueHidden` means the takings may not be shown to you, not that they are 0.

## Restaurant

- **Ran out:** `haszno_restaurant_set_sold_out`. It stays sold out until someone sets it back: say so, „mára” does not end by itself. If a name fits several dishes, ask which one.
- **New dish or price:** `haszno_restaurant_save_dish`. Guests pay the new price at once. Write only what the owner said. Never guess an allergen: ask, and leave it out until you know.
- **Off the menu:** the same tool with `onMenu: false`; nothing is deleted. Sold only at set hours: `schedule`, where day 0 is **Monday**.
- **Kitchen:** `haszno_restaurant_set_order_state` takes the `id`, not the number the guest sees. No step goes back. The guest sees it on the order's page, no message goes out.
- **Rejecting an order** pays nothing back. If it was paid online, tell the owner before you do it.
- **QR menu:** `haszno_restaurant_set_qr_design` has no `confirm` and saves at once. Read `haszno_restaurant_get_qr_design` first, show old and new, ask the user, and call it only after a yes.

Pages: https://haszno.com/app/etterem, menu and options (sizes, toppings) at `/app/etterem/etlap`, kitchen at `/app/etterem/konyha`.

## Gym

- **Pass:** say valid or not and why, until when, and the entries left. Same name twice: ask for something that tells them apart, do not read out both people's data.
- **Check-in:** `haszno_fitness_check_in` with the `passId`. It takes one entry and cannot be undone. An expired or used-up pass is refused: do not look for a way round it.
- **Class list with names:** `classId`, only when the names are needed.

Selling a pass, a new class and a refund have no tool here: https://haszno.com/app/fitness.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: call without `confirm` first, show what comes back, and ask the user first (the QR design has no such preview: show it yourself). Repeat with `confirm: true` after a yes to that dish, order or member.

## Common mistakes

- Changing a price when the owner only said the dish ran out.
- Checking a member in twice after a timeout: read `lastCheckIn` first.
- Reading out a guest's or a member's data that nobody asked for.

## Model answer

„Elfogyott a halászlé, mi van még a konyhán?” (made-up dishes and orders: copy the form, not the content)

> Két halászlé van az étlapon: a **pontyos** és a **vegyes**. Melyik fogyott el?
>
> **A konyhán 3 rendelés van:**
> - **14**, 12 perce vár, elfogadva, 3. asztal: egy pontyos halászlé is van benne
> - **15**, készül, elvitelre
> - **16**, új, még nincs elfogadva

## More

- Appointments with a time slot: `haszno-booking` skill
