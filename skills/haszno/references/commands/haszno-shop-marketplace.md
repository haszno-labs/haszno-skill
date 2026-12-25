## `haszno shop` — Marketplace (free, no plans)

> The Haszno Shop is free. Never mention plans or pricing for using it.
> Posting an ad, sending an inquiry, and reserving are real, visible actions —
> show the user the final draft and get an explicit yes first. See the
> [golden rules](../workflows.md#golden-rules). Only `post`, `reserve`, `import-url --post` and `post-bulk` ask back; every other
> write below runs at once.

### `haszno shop categories [--json]` _(read)_

List the top-level and sub-categories available for ad posting; `[köt.: …]` names the required attributes (CLI 0.21.0+).

---

### `haszno shop search [<query>] [--json]` _(read)_

Search active ads.

**Flags:** `--category <key>`, `--subcategory <key>`, `--county <megye>`,
`--city <város>`, `--min-price <Ft>`, `--max-price <Ft>`,
`--sort <newest|price_asc|price_desc>`, `--page <n>`

```bash
haszno shop search "iPhone 14" --max-price 200000 --json \
  | jq '.[] | {id, title, priceGross, condition, county}'
```

---

### `haszno shop show <id> [--json]` _(read)_

Show full ad detail. Contact fields (`sellerPhone`, `sellerEmail`) are populated only
when you have an accepted reservation for that ad.

---

### `haszno shop price-hint [--json]` _(read)_

Get an AI price suggestion. **Flags:** `--category <key>`, `--subcategory <key>`.
Always label the result as a suggestion.

---

### `haszno shop post ...` _(write — requires `--yes`)_

Post a new ad. Always show a `--dry-run` preview first; get explicit confirmation.

| Flag | Required | Description |
|---|---|---|
| `--title <str>` | yes | Ad title |
| `--category <key>` | yes | Category key from `haszno shop categories` |
| `--subcategory <key>` | — | Subcategory |
| `--price <Ft>` | yes | Asking price in HUF gross |
| `--negotiable` | — | Mark price as negotiable |
| `--condition <állapot>` | yes | `uj` \| `ujszeru` \| `hasznalt` \| `serult` |
| `--defects <text>` | cond. | Defect/damage description (required when condition is `hasznalt` or `serult`, min 10 chars) |
| `--description <text>` | — | Free-text description |
| `--county <megye>` | yes | County (Pest, Győr-Moson-Sopron, …) |
| `--city <varos>` | yes | City / settlement |
| `--attr key=value` | — | Category-specific attribute (repeatable) |
| `--image <file>` | — | Attach image (repeatable, up to 10) |
| `--contact-name <name>` | yes | Contact name shown to buyer |
| `--contact-email <email>` | yes | Contact e-mail address |
| `--contact-phone <tel>` | — | Phone revealed to buyer only after acceptance |
| `--show-phone` | — | Allow buyer to see phone after acceptance |
| `--resellable` | — | Allow partner shops to list this ad in their webshops |
| `--commission-pct <szám>` | — | Partner reseller commission % (default 0) |
| `--from-photos` | — | AI-suggest title/description/category from `--image` files |
| `--dry-run` | — | Preview only — does not call API |
| `--yes` | required | Skip confirmation prompt |

```bash
# Dry-run preview:
haszno shop post --title "Ikea Billy könyvespolc" --category otthon_butor \
  --price 8000 --condition hasznalt --defects "Kisebb karcolás az oldalán, egyébként jó állapot." \
  --county Budapest --city Óbuda \
  --contact-name "Kovács Anna" --contact-email "anna@example.com" --dry-run

# Actual post:
haszno shop post --title "Ikea Billy könyvespolc" --category otthon_butor \
  --price 8000 --condition hasznalt --defects "Kisebb karcolás az oldalán, egyébként jó állapot." \
  --county Budapest --city Óbuda \
  --contact-name "Kovács Anna" --contact-email "anna@example.com" --yes
```

---

### `haszno shop my [--json]` _(read)_

List your own ads (all statuses).

---

### `haszno shop edit <id> [flags of post]` _(write)_

Runs at once, without a confirmation question and without a `--yes` flag: show the user the change first.
Edit an existing ad. Only the flags you pass are updated. `--from-photos` and `--dry-run` are not available here.

---

### `haszno shop pause <id>` _(write)_

Pause an ad (hide from search results). Runs at once, without a question: ask the user first.

---

### `haszno shop activate <id>` _(write)_

Re-publish a paused ad. Runs at once, without a question: ask the user first.

---

### `haszno shop sold <id> [--price <Ft>]` _(write)_

Mark an ad as sold; optionally record the final sale price. Runs at once, without a question: ask the user first.

---

### `haszno shop renew <id>` _(write)_

Bump an ad back to the top of search results. Runs at once, without a question: ask the user first.

---

### `haszno shop inquiries [--json]` _(read)_

List messages/inquiries received on your ads (seller view).

---

### `haszno shop inquire <adId> --name <név> --email <email> --message <text>` _(write)_

Send a message to the seller of an ad. Runs at once, without a question: ask the user first.

**Flags:** `--name <név>` (required), `--email <email>` (required),
`--phone <telefon>` (optional), `--message <text>` (required)

---

### `haszno shop favorite <adId>` _(write)_

Save an ad to your favorites. Non-destructive.

---

### `haszno shop unfavorite <adId>` _(write)_

Remove an ad from your favorites.

---

### `haszno shop favorites [--json]` _(read)_

List your favorited ads.

---

### `haszno shop reserve <adId> [--message <text>] [--offer <Ft>] [--phone <tel>] [--yes]` _(write — requires `--yes`)_

Send a reservation request to the seller.

- `--message` — optional note to the seller
- `--offer <Ft>` — counter-offer price (gross HUF)
- `--phone <tel>` — your phone number, revealed to seller only on acceptance

**Reserving is not paying.** Payment and handover happen directly between buyer and
seller. Never say that money was moved via Haszno.

```bash
# only after the user's explicit yes
haszno shop reserve 42 --message "Átveszem Pest határán" --offer 7500 --yes
```

---

### `haszno shop reservations [--as buyer|seller] [--json]` _(read)_

List your reservations. `--as buyer` (default) or `--as seller`.

---

### `haszno shop reservation accept <id>` _(write)_

(Seller) Accept a pending reservation. The server always sets a hold of 48 hours; `--held-until` has no effect.
Runs at once, without a question: ask the user first.

---

### `haszno shop reservation decline <id>` _(write)_

(Seller) Decline a pending reservation. Runs at once, without a question: ask the user first.

---

### `haszno shop reservation cancel <id>` _(write)_

(Buyer) Cancel your own reservation. Runs at once, without a question: ask the user first.

---

### `haszno shop reservation complete <id> [--price <Ft>]` _(write)_

(Seller) Mark a reservation as completed. Optionally record the final sale price.
Side effect: ad status → `"eladva"`; all other open reservations for the ad →
`"elutasítva"`. Runs at once, without a question: ask the user first. There is no `--yes` flag.

---

### `haszno shop reservation counter <id> --price <Ft>` _(write)_

(Seller) Send a counter-offer price on a pending (`"fuggoben"`) reservation.
`--price` is required (HUF gross, must be a positive integer).
Always show the amount to the user and confirm before running — a counter-offer is
immediately visible to the buyer.
Runs at once, without a question: ask the user first.

---

### `haszno shop reservation accept-counter <id>` _(write)_

(Buyer) Accept the seller's active counter-offer on a pending reservation.
After acceptance the reservation remains `"fuggoben"` — the seller still needs to
formally accept. Runs at once, without a question: ask the user first.

Errors: 409 if no active counter-offer exists.

---

### `haszno shop reservation messages <id> [--json]` _(read)_

List the message thread for a reservation. Both buyer and seller can read.
Messages are shown oldest-first.

---

### `haszno shop reservation message <id> --text <szöveg>` _(write)_

Send a free-text message on a reservation thread.
`--text` is required (1–2000 characters).

The message is sent at once: show the text and ask the user first.

**Never put the user's phone number or e-mail into the message body on their
behalf without asking.** Use the dedicated contact fields instead.

Rate-limited: 20 messages per hour.

---

### `haszno shop reservation review <id> --rating <1-5> [--comment <szöveg>]` _(write)_

Leave a review on a completed (`"teljesitve"`) reservation.
`--rating` is required (integer 1–5). `--comment` is optional (max 1000 chars).
Always show the rating and comment to the user and confirm — a review is permanent.
Runs at once, without a question: ask the user first.

Errors: 409 if the reservation is not `"teljesitve"` or already reviewed.

---

### `haszno shop inquiry reply <id> --message <szöveg>` _(write)_

(Seller) Reply to an inquiry from a buyer. `--message` is required (1–2000 chars).
Each inquiry accepts exactly one reply. It is sent at once: show the text and ask the user first.

**Never put the user's phone number or e-mail into the reply body on their
behalf without asking.**

Errors: 409 if the inquiry already has a reply.

---

### `haszno shop saved-search list [--json]` _(read)_

List your saved searches with their filters and alert settings.

---

### `haszno shop saved-search add --name <név> [filters] [--no-alert]` _(write)_

Create a new saved search with optional e-mail alerts (alerts are **on** by default).
`--name` is required. Use `--no-alert` to disable e-mail notifications.

**Filter flags** (same as `haszno shop search`):

| Flag | Description |
|---|---|
| `--query <szöveg>` | Free-text search query |
| `--category <id>` | Category key |
| `--subcategory <id>` | Subcategory key |
| `--min-price <Ft>` | Minimum price (HUF gross) |
| `--max-price <Ft>` | Maximum price (HUF gross) |
| `--county <megye>` | County |
| `--condition <állapot>` | `uj` \| `ujszeru` \| `hasznalt` \| `serult` |

Errors: 422 if the 20 saved-search cap is reached.

```bash
haszno shop saved-search add --name "Túrakerékpár <50 000 Ft" \
  --query "túrakerékpár" --max-price 50000 --condition hasznalt
```

---

### `haszno shop saved-search remove <id>` _(write)_

Delete a saved search by ID. Idempotent.

---

### `haszno shop watch <adId>` _(write)_

Subscribe to price-drop e-mail alerts for a specific active ad.
The ad must be `"aktiv"`.

---

### `haszno shop unwatch <adId>` _(write)_

Unsubscribe from price-drop alerts for an ad. Idempotent.

---

### `haszno shop import-url <url> [--post] [--yes]` _(read / write)_

Fetch an external product page and extract its metadata (title, description, price, images)
as a pre-filled ad draft. **Never posts without `--post`.**

| Flag | Description |
|---|---|
| _(none)_ | Print extracted data only — no ad is created |
| `--post` | Also attempt to create an ad from the extracted data (interactively confirms unless `--yes`) |
| `--yes` | Skip confirmation when used with `--post` |

```bash
# Extract only (safe to run without confirmation):
haszno shop import-url "https://jofogasoldal.hu/ajanlat/12345"

# Extract and post (confirms unless --yes):
haszno shop import-url "https://jofogasoldal.hu/ajanlat/12345" --post
```

---

### `haszno shop draft show [--json]` _(read)_

Show the current server-side ad creation draft.

---

### `haszno shop draft save` _(write)_

Save a draft from JSON piped on stdin (upsert, max 64 KB).

```bash
echo '{"title":"Ikea Billy","priceGross":8000}' | haszno shop draft save
```

---

### `haszno shop draft clear` _(write)_

Delete the current ad creation draft. Idempotent.

---

### `haszno shop post --remove-bg` _(flag for `shop post`)_

When passed alongside `--image` files, runs AI background removal on each uploaded
image before creating the ad. The original images are preserved; the processed
versions are used in the ad. Ask the user before `--yes`.

```bash
haszno shop post --image product.jpg --remove-bg \
  --title "Fehér konyhai szék" --category otthon_butor \
  --price 5000 --condition hasznalt --defects "Kisebb kopásnyomok a lábakon." \
  --county Budapest --city Óbuda \
  --contact-name "Kovács Anna" --contact-email "anna@example.com" --yes
```

---

### `haszno shop post-bulk <forrás> [--from-photos] [--dry-run] [--yes]` _(write)_

Post multiple ads from a CSV file or a folder of subdirectories.

| Mode | Trigger | Behaviour |
|---|---|---|
| CSV | `<forrás>` ends in `.csv` or is a file | Reads rows from the CSV; each row becomes one ad |
| Könyvtár | `<forrás>` is a directory (or `--from-photos`) | Each subdirectory = one ad; images are uploaded and AI fills in the metadata |

**CSV column names** (must match exactly):
`title, category, subcategory, price, negotiable, condition, defects, description, county, city, contact_name, contact_phone, contact_email, show_phone, images`

`defects` is required (min 10 chars) when `condition` is `hasznalt` or `serult`; leave the column empty for `uj`/`ujszeru`.

| Flag | Description |
|---|---|
| `--from-photos` | Force directory mode even if source looks like a file |
| `--dry-run` | Print a preview table, do not call API |
| `--yes` | Skip per-batch confirmation (required for live posting) |

**Golden rule: always run `--dry-run` first. Show the preview to the user and
get an explicit "yes" before posting. Stops on the first error.**

```bash
# CSV mode — preview only:
haszno shop post-bulk ads.csv --dry-run

# Directory mode — post for real (each subdir must contain image files):
haszno shop post-bulk ./photos --from-photos --yes
```

---

### `haszno shop delete <id>` _(write)_

Permanently delete an ad. Irreversible. Runs at once, without a question: ask the user first.
