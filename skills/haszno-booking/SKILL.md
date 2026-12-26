---
name: haszno-booking
description: >
  Set up, change and publish a Haszno Booking appointment page: services, prices, staff,
  opening hours, closed days, look, and who booked. Use for: "Haszno Booking", "online
  booking page for my salon with Haszno", "change my Haszno opening hours", "who booked for
  tomorrow in Haszno"; Hungarian: „időpontfoglaló oldal a Hasznóval”, „Haszno
  nyitvatartás”, „ki foglalt holnapra a Hasznóban?”, „tedd közzé a foglalóoldalt”. Not for
  marketplace reservations, and not for booking an appointment somewhere yourself.
---

# Haszno Booking

## First calls (read only)

| Need | MCP | CLI |
|---|---|---|
| Current setup and checklist | `haszno_booking_get_setup` | `haszno booking status --json` |
| Full export | | `haszno booking export` |
| Appointments | `haszno_booking_list_appointments` with `from`, `to` | `haszno booking appointments --from <date> --to <date> --json` |

Note whether the page is already published. If yes, say that changes can show to visitors at once.

Booking is a module that can be switched on separately. If it is off, tell the price first and wait for a yes: [modules](../haszno/references/commands/haszno-modules-workspace-modules.md).

## Set up and publish

1. Ask for what is missing: services, duration, price in forints, who or what is booked, opening hours. Never invent a price.
2. Draft the setup: `page`, `services` (`priceHuf`), `resources`, `hours`. `weekday` 0 is **Monday**, times are minutes after midnight (540 = 09:00). A missing day is closed. Show days and clock times, and ask if it is right.
3. Dry run: `haszno_booking_apply_setup` with `dryRun: true`, or `haszno booking apply setup.json --dry-run`. Show the change list.
4. After a yes: the same call with `confirm: true`, or `haszno booking apply setup.json --yes`.
5. Read the setup again and compare prices and hours. `hasPage`, `hasService`, `hasResource` and `hasHours` must be true.
6. Ask the user first if you may publish: a yes to the draft is not a yes to publish. Then `haszno_booking_publish` with `published: true` and `confirm: true`, or `haszno booking publish --yes`. Give the `publicUrl` of the answer.

Full example with JSON: [Recipe 27](../haszno/references/recipes/27-booking-oldal-beallitasa-uzleti-leirasbol.md).

## Small changes

Each is a write: show it and ask the user first.

- One service or resource: `haszno_booking_upsert_service`, `haszno_booking_upsert_resource`. They match by name, so a new spelling creates a new entry.
- Hours: `haszno_booking_set_hours` with `rows` replaces the whole week. Send every open day. Without `confirm: true` it is a preview.
- Holiday: `haszno_booking_add_closure`. It has no preview and closes the day at once: first read the appointments of those days, name them, and ask. To take one back: `haszno_booking_get_setup` has its id, then `haszno_api_call` `DELETE /api/agent/booking/exceptions/{id}`, which waits for the owner.
- Theme: `haszno_booking_set_theme`, or `haszno booking theme set --headline "<text>"`. It has no preview and changes the live page at once.
- Offline: `haszno_booking_publish` with `published: false`, or `haszno booking unpublish --yes`.
- CLI: use 0.25.0 or newer, older ones lose prices and hours. `haszno booking apply` has a dry run, the single commands save at once: [booking commands](../haszno/references/commands/haszno-booking-idopontfoglalo.md).

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: show it and ask the user first before every apply, service, resource, hours, closure, theme, delete, publish and unpublish.

## Common mistakes

- Publishing with an incomplete checklist. The server answers 422.
- Copying customer names, phones or e-mails into files or texts without a request.

## Model answer

„Ki foglalt holnapra?” (made-up names and times: copy the form, not the content)

> Holnap, kedden 2 foglalás van:
> - 09:00–09:45, Hajvágás: Minta Mari
> - 14:30–16:00, Festés: Próba Péter
>
> 10 és 14 óra között szabad vagy. Telefonszámot csak akkor írok ki, ha kéred.

## More

- [Booking tools](../haszno/references/tools/booking.md), [booking commands](../haszno/references/commands/haszno-booking-idopontfoglalo.md)
