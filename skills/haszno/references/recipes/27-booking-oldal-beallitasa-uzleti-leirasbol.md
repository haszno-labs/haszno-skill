## Recipe 27: Booking oldal beállítása üzleti leírásból

The owner describes the business in plain words; you set up the booking page and publish it only after a clear yes.
Never invent a price: ask.

### Step 1 — Read the current state

`haszno_booking_get_setup`, or `haszno booking status --json` and `haszno booking export`. If the page is already published, say
that a change is visible at once.

### Step 2 — Draft the setup

```json
{
  "page": { "name": "Minta Szalon", "preset": "salon" },
  "services": [{ "name": "Rövid haj", "durationMin": 45, "priceHuf": 4500, "bufferMin": 5, "description": "Mosás, vágás" }],
  "resources": [{ "name": "Anna", "kind": "staff" }],
  "hours": [
    { "weekday": 0, "opensMin": 540, "closesMin": 1080 },
    { "weekday": 4, "opensMin": 540, "closesMin": 960 }
  ]
}
```

- `weekday`: 0 is **Monday**, 6 is Sunday. Times are minutes after midnight: 540 = 09:00, 1080 = 18:00.
- A day without a row is closed, and `hours` replaces the whole week: send every open day.
- `page.name` is needed when there is no page yet. `preset`: `salon`, `clinic` or `other`.
- `kind`: `staff`, `asztal`, `room` or `equipment`.

Show it in plain words (days and clock times, not minutes) and ask if it is right.

### Step 3 — Dry run

`haszno_booking_apply_setup` with these fields and `dryRun: true`, or `haszno booking apply setup.json --dry-run`.
Show the returned `changes` and ask the user first before you apply.

### Step 4 — Apply after the yes

Ask the user first. Then the same call with `confirm: true` instead of `dryRun`, or `haszno booking apply setup.json --yes`. Then read the setup again and
compare prices and hours with the draft.

### Step 5 — Look of the page (optional)

`haszno_booking_set_theme`, or `haszno booking theme set --accent "#1a7a5e" --headline "Foglaljon időpontot online"`. No preview:
ask first.

### Step 6 — Publish

1. `checklist`: `hasPage`, `hasService`, `hasResource` and `hasHours` must be true. If one is not, stop and say which.
2. Ask: „A foglalási oldal elkészült. Közzétegyem?” The yes to the draft was not a yes to this.
3. `haszno_booking_publish` with `published: true` and `confirm: true`, or `haszno booking publish --yes`.
4. Give the `publicUrl` from the answer. Do not build the address yourself.
