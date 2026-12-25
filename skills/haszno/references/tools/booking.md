## Booking (`haszno_booking_*`) _(shop token)_

The hosted and the local server take **different parameters**: read the schema in your tool list. The table is for the hosted
server, which this skill uses. Never invent a price. Steps: [Recipe 27](../recipes/27-booking-oldal-beallitasa-uzleti-leirasbol.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_booking_get_setup` | none | Page with `publicUrl`, services, resources, hours, closures, `checklist`, `nextStep` |
| `haszno_booking_apply_setup` | `page?`, `services?`, `resources?`, `hours?` | `dryRun: true` first, show the changes, ask the user, then `confirm: true` |
| `haszno_booking_upsert_service` | `name`, `durationMin?`, `priceHuf?`, `bufferMin?`, `description?`, `active?`, `id?` | Runs at once |
| `haszno_booking_upsert_resource` | `name`, `kind?` (`staff`, `asztal`, `room`, `equipment`), `capacity?`, `id?` | Runs at once |
| `haszno_booking_set_hours` | `rows` | Replaces the week. Without `confirm: true` a preview |
| `haszno_booking_add_closure` | `date`, `dateTo?`, `closed?`, `opensMin?`, `closesMin?`, `note?` | Whole day unless `closed: false` with both times |
| `haszno_booking_set_theme` | `accent?`, `background?`, `radius?`, `font?`, `logoUrl?`, `coverUrl?`, `headline?`, `buttonLabel?` | No preview: the live page changes at once |
| `haszno_booking_delete_service`, `haszno_booking_delete_resource` | `id` | Need `confirm: true` |
| `haszno_booking_publish` | `published` | Needs `confirm: true` and a complete checklist |
| `haszno_booking_list_appointments` | `from`, `to` | `YYYY-MM-DD`, at most 62 days (local server 31) |

**Hours:** one row is `{ "weekday": 0, "opensMin": 540, "closesMin": 1080 }`. `weekday` 0 is **Monday**, 6 is Sunday; times are
minutes after midnight (540 = 09:00). A day without a row is closed. Two rows on one day make a lunch break.

Services and resources match by name, so a new spelling creates a new entry.
