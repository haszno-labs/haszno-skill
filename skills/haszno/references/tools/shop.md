## Shop / marketplace (`haszno_shop_*`)

The Haszno Shop is a free P2C/P2P classified-ads marketplace. No plans, no fees for
using the Shop. Golden rules: (a) show the user every draft before writing; (b) reserving
is not paying — payment and handover are always between buyer and seller; (c) never invent
attributes, prices, or photos; (d) never put phone/email in ad text — use `contactPhone`.

---

### `haszno_shop_list_categories` _(read-only)_

List ad categories and subcategories with their `key` values (required for creating ads).

**Parameters** _(stdio 0.14.0+; a server without them returns the whole list, about 95 kB)_:
- `category` _(string, optional)_ — only this category, with the type, options and limits of every attribute
- `make` _(string, optional)_ — the models of one car make (values of the `modell` attribute)

**Returns:** without parameters `{ categories: [{ key, label, subcategories: [{ key, label }], requiredAttrs }], conditions, counties }`.
With `category`: `{ category, conditions, carMakes?, carModels? }` (`carModels` only with `make`). Before posting an ad call it twice: first the overview, then the chosen category.

---

### `haszno_shop_search_ads` _(read-only)_

Search active ads.

**Parameters:**
- `q` _(string, optional)_ — free-text query
- `cat` _(string, optional)_ — category key (e.g. `"auto"`, `"elektronika"`)
- `sub` _(string, optional)_ — subcategory key
- `county` _(string, optional)_ — Hungarian county name
- `city` _(string, optional)_ — city name
- `min` _(integer, optional)_ — minimum price in HUF gross
- `max` _(integer, optional)_ — maximum price in HUF gross
- `cond` _(`"uj" | "ujszeru" | "hasznalt" | "serult"`, optional)_ — product condition
- `sort` _(`"uj" | "ar_nov" | "ar_csokk"`, optional)_ — `"uj"` = newest (default), `"ar_nov"` = price ascending, `"ar_csokk"` = price descending
- `page` _(integer, optional, default 1)_

**Returns:** array of `Ad` with `id, title, priceGross, negotiable, condition, county, city,
image, status, reserved, createdAt`

---

### `haszno_shop_get_ad` _(read-only)_

Full ad detail. Contact fields (`sellerPhone`, `sellerEmail`) are non-null only when
you have an accepted/completed reservation for this ad.

**Parameters:** `id` _(integer)_

**Returns:** `Ad` with attrs, images, contactName, contactPhone (gated), contactEmail (gated), showPhone

---

### `haszno_shop_price_hint` _(read-only)_

AI price suggestion based on active listings in the category. Label the result as a suggestion to the user.

**Parameters:**
- `cat` _(string)_ — category key from `haszno_shop_list_categories`
- `sub` _(string, optional)_ — subcategory key to narrow the hint
- `q` _(string, optional)_ — item description or keywords

**Returns:** `{ suggestedPriceGross: number, rangeMin: number, rangeMax: number }`

---

### `haszno_shop_list_my_ads` _(read-only)_

List the authenticated user's own ads (all statuses).

**Returns:** array of `Ad`

---

### `haszno_shop_list_inquiries` _(read-only)_

List messages/inquiries received on the user's ads.

**Parameters:**
- `adId` _(integer, optional)_ — filter by a specific ad ID
- `limit` _(integer 1–200, optional, default 50)_ — page size
- `offset` _(integer, optional, default 0)_ — number of items to skip

**Returns:** `{ items: [{ id, adId, adTitle, senderName, message, createdAt }] }`

---

### `haszno_shop_list_favorites` _(read-only)_

List the user's favorited ads.

**Returns:** array of `Ad`

---

### `haszno_shop_list_reservations` _(read-only)_

List reservations.

**Parameters:**
- `role` _(`"buyer"` (default) | `"seller"`)_
- `status` _(string, optional)_ — e.g. `"fuggoben"`, `"elfogadva"`, `"teljesitve"`
- `page` _(integer, optional, default 1)_

**Returns:** `{ items: [Reservation] }`

Each `Reservation`: `id, adId, ad{id,title,priceGross,image,status}, status, message,
offerPriceGross, buyerName, buyerPhone (gated), buyerEmail (gated), sellerName,
sellerPhone (gated), sellerEmail (gated), heldUntil, createdAt, updatedAt, decidedAt`

Contact fields are non-null only when `status` is `"elfogadva"` or `"teljesitve"`.

---

### `haszno_shop_upload_image` _(write, non-destructive)_

Upload an image file; returns a numeric `id` and a `url` to reference in subsequent calls.

**Parameters (choose one input form):**
- `filePath` _(string)_ — absolute local path to a JPEG, PNG, or WebP file (e.g. `/tmp/photo.jpg`). The tool rejects files whose extension or magic bytes are not in that set.
- `base64` _(string)_ + `mimeType` _(`"image/jpeg" | "image/png" | "image/webp"`)_ — base-64 encoded image data (without the `data:` prefix) together with its MIME type.

Maximum size: **700 KB**.

**Returns:** `{ id: number, url: string }`

- Pass `url` in the `images` array of `haszno_shop_create_ad` / `haszno_shop_update_ad`.
- Pass `id` in the `imageIds` array of `haszno_shop_suggest_from_photos`.

---

### `haszno_shop_suggest_from_photos` _(read-only)_

AI-suggest title, description, category, subcategory, and attributes from one to three
uploaded images. Upload images first with `haszno_shop_upload_image` to get the numeric
`id` of each. Always label the result as a suggestion — do not post without user review.

**Parameters:**
- `imageIds` _(integer[], 1–3)_ — numeric image IDs from `haszno_shop_upload_image`

**Returns:** `{ title, description, category, subcategory, attrs: {key: value}, confidence }`

---

### `haszno_shop_create_ad` _(write — confirm required)_

Post a new ad. Always show the full draft to the user and require an explicit yes.
To preview before posting, use `haszno shop post --dry-run` on the CLI instead of this tool.

**Parameters:**
- `title` _(string, 5–120 chars)_
- `category` _(string)_ — key from `haszno_shop_list_categories`
- `subcategory` _(string, optional)_
- `priceGross` _(integer | null)_ — HUF gross, or `null` for "price on request"
- `negotiable` _(boolean)_
- `condition` _(`"uj" | "ujszeru" | "hasznalt" | "serult"`)_ — required
- `description` _(string, max 5000 chars)_
- `county` _(string)_ — required; Hungarian county name from taxonomy
- `city` _(string)_ — required
- `attrs` _(object, optional)_ — category-specific key/value attributes
- `images` _(string[], optional, max 10)_ — URL values from `haszno_shop_upload_image`
- `contactName` _(string)_ — required; seller display name
- `contactEmail` _(string)_ — required; seller e-mail address
- `contactPhone` _(string, optional)_ — revealed only after acceptance
- `showPhone` _(boolean)_ — allow buyer to see phone after acceptance
- `resellable` _(boolean)_ — allow partner shops to list this ad
- `partnerCommissionPct` _(number, 0–30)_ — commission % for partner shops
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ ad: Ad }`

---

### `haszno_shop_update_ad` _(write)_

Edit an existing ad. This tool fetches the current ad values, merges in only the fields
you provide, then sends the full updated body. Pass only the fields you want to change.
Does not require `confirm` — always get explicit user confirmation before calling.

**Parameters:** `id` _(integer)_, any subset of `haszno_shop_create_ad` fields
(except `confirm` — that field is absent)

**Returns:** `{ ad: Ad }`

---

### `haszno_shop_set_ad_status` _(write — runs at once, no `confirm`)_

Pause, re-activate, or permanently delete an ad. Does not require `confirm` —
always get explicit user confirmation before calling, especially for `"torolve"` (irreversible).

**Parameters:**
- `id` _(integer)_
- `status` _(`"aktiv" | "szunetel" | "torolve"`)_ — `"aktiv"` to show, `"szunetel"` to pause, `"torolve"` to permanently delete

---

### `haszno_shop_mark_sold` _(write — confirm required)_

Mark an ad as sold.

**Parameters:**
- `id` _(integer)_
- `soldPriceGross` _(integer, optional)_ — final sale price
- `confirm` _(boolean, must be `true`)_

---

### `haszno_shop_renew_ad` _(write — runs at once, no `confirm`)_

Bump an ad to the top of search results. Ask the user first.

**Parameters:** `id` _(integer)_

---

### `haszno_shop_send_inquiry` _(write — `confirm` on the hosted server)_

Send a message, with the user's name and e-mail address, to the seller of an ad.

**Parameters:**
- `adId` _(integer)_
- `name` _(string, max 80 chars)_ — your name
- `email` _(string)_ — your e-mail address
- `phone` _(string, optional)_ — your phone number
- `message` _(string, min 5, max 2000 chars)_
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

---

### `haszno_shop_set_favorite` _(write, non-destructive)_

Add or remove an ad from favorites.

**Parameters:**
- `adId` _(integer)_
- `save` _(boolean)_ — `true` = add to favourites, `false` = remove

---

### `haszno_shop_reserve_ad` _(write — confirm required)_

Reserve an ad (send a reservation request to the seller).

**Reserving is not paying.** Payment and handover happen directly between buyer and
seller. Never state or imply that money changed hands via Haszno.

**Parameters:**
- `adId` _(integer)_
- `message` _(string, optional)_ — note to seller, max 1 000 chars
- `offerPriceGross` _(integer, optional)_ — counter-offer in HUF gross
- `phone` _(string, optional)_ — buyer's phone, revealed to seller only on acceptance
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ reservation: Reservation }`

Errors: 409 if an open reservation already exists for this ad.

---

### `haszno_shop_respond_reservation` _(write — `confirm` on the hosted server)_

(Seller) Accept or decline a pending reservation.
When accepting, the server automatically sets the hold deadline to 48 hours from now.

**Parameters:**
- `id` _(integer)_ — reservation id
- `action` _(`"accept" | "decline"`)_
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

**Returns:** `{ reservation: Reservation }`

Errors: 400 if status is not `"fuggoben"`; 409 on accept if another accepted reservation exists.

---

### `haszno_shop_cancel_reservation` _(write — runs at once, no `confirm`)_

(Buyer) Cancel your own reservation. Ask the user first.

**Parameters:** `id` _(integer)_

**Returns:** `{ reservation: Reservation }`

---

### `haszno_shop_complete_reservation` _(write — confirm required)_

(Seller) Complete a reservation and mark the transaction as done.

**Parameters:**
- `id` _(integer)_
- `soldPriceGross` _(integer, optional)_ — final sale price
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ reservation: Reservation, status: "teljesitve" }`

Side effects: ad status → `"eladva"`; all other open reservations for the ad →
`"elutasítva"`.

---

### `haszno_shop_counter_offer` _(write — `confirm` on the hosted server)_

(Seller) Send a counter-offer price on a pending (`"fuggoben"`) reservation.
The buyer is notified by e-mail and can accept it with `haszno_shop_accept_counter`.
Can only be called on a `"fuggoben"` reservation that belongs to your ads.

**Golden rule: always show the counter-offer amount to the user and get explicit
confirmation before calling. A counter-offer is immediately visible to the buyer.**

**Parameters:**
- `id` _(integer)_ — reservation ID
- `priceGross` _(integer, min 1)_ — counter-offer price in HUF gross
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

**Returns:** updated `Reservation` with `counterPriceGross` set.

Errors: 409 if the reservation is not `"fuggoben"` or does not belong to the authenticated seller.

---

### `haszno_shop_accept_counter` _(write — `confirm` on the hosted server)_

(Buyer) Accept the seller's active counter-offer on a pending reservation.
After acceptance: `offerPriceGross` is updated to the accepted counter price,
`counterPriceGross` is cleared. The reservation remains `"fuggoben"` — the seller
still needs to formally accept it.

**Parameters:**
- `id` _(integer)_ — reservation ID
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

**Returns:** updated `Reservation` with `offerPriceGross` = previously accepted counter price.

Errors: 409 if no active counter-offer exists on this reservation.

---

### `haszno_shop_list_messages` _(read-only)_

List the message thread for a reservation. Only the buyer and the seller of that
reservation may read the messages.

**Parameters:**
- `id` _(integer)_ — reservation ID

**Returns:** `{ items: [{ id, author: "buyer" | "seller", body, createdAt }] }`

Messages are ordered oldest-first (up to 500). Requires authentication.

---

### `haszno_shop_send_message` _(write — `confirm` on the hosted server)_

Send a free-text message on a reservation thread.
Both the buyer and the seller of that reservation may send messages.
The other party is notified by e-mail (message excerpt only).

**Golden rule: never put the user's phone number or e-mail into the message body
on their behalf without asking. The dedicated contact fields (contactPhone,
contactEmail) are the right channel for that.**

**Parameters:**
- `id` _(integer)_ — reservation ID
- `body` _(string, 1–2000 chars)_ — message text
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

Errors: 429 if rate limit exceeded (20 messages per hour). Requires authentication.

---

### `haszno_shop_review` _(write — confirm required)_

Leave a 1–5 star review on a completed (`"teljesitve"`) reservation.
Both the buyer and the seller can each leave exactly one review per reservation.

**Golden rule: always show the rating and comment to the user and get explicit
confirmation. A review is permanent and publicly associated with the seller's rating.**

**Parameters:**
- `id` _(integer)_ — reservation ID (must be `"teljesitve"`)
- `rating` _(integer, 1–5)_ — 1 = worst, 5 = best
- `comment` _(string, max 1000 chars, optional)_ — review text
- `confirm` _(boolean, must be `true`)_

Errors: 409 if the reservation is not `"teljesitve"` or already reviewed by this party.

---

### `haszno_shop_reply_inquiry` _(write — `confirm` on the hosted server)_

(Seller) Reply to an inquiry a buyer sent on one of your ads.
The inquirer is notified by e-mail. Each inquiry can have at most ONE reply.

**Golden rule: never put the user's phone number or e-mail into the reply body
on their behalf without asking.**

**Parameters:**
- `id` _(integer)_ — inquiry ID (from `haszno_shop_list_inquiries`)
- `message` _(string, 1–2000 chars)_ — reply text
- `confirm` _(boolean, hosted server)_ — without `true` a preview and nothing is sent; the local server sends at once, so ask
  the user first on both

Errors: 409 if the inquiry already has a reply.

---

### `haszno_shop_list_saved_searches` _(read-only)_

List all saved searches for the authenticated user, newest first.

**Returns:** array of `SavedSearch`:
- `id, name, filters (q, cat, sub, min, max, county, cond), alertEnabled, lastAlertSentAt, createdAt`

---

### `haszno_shop_save_search` _(write, non-destructive)_

Save a search filter set with optional e-mail alerts.
When `alertEnabled=true` (default), the user gets an e-mail when matching new ads appear.

**Parameters:**
- `name` _(string, 1–80 chars)_ — human-readable name, e.g. `"Túrakerékpár <50 000 Ft"`
- `filters` _(object)_:
  - `q` _(string, optional)_ — full-text query
  - `cat` _(string, optional)_ — category key
  - `sub` _(string, optional)_ — subcategory key
  - `min` _(integer, optional)_ — minimum price in HUF gross
  - `max` _(integer, optional)_ — maximum price in HUF gross
  - `county` _(string, optional)_ — county name
  - `cond` _(`"uj" | "ujszeru" | "hasznalt" | "serult"`, optional)_ — condition filter
- `alertEnabled` _(boolean, optional, default `true`)_

**Returns:** created `SavedSearch` with its `id`.

Errors: 422 if the user has reached the 20 saved-search cap.

---

### `haszno_shop_delete_saved_search` _(write, destructive)_

Delete a saved search by its ID. Idempotent — no error if the ID does not exist
or does not belong to the authenticated user.

**Parameters:**
- `id` _(integer)_ — saved search ID from `haszno_shop_list_saved_searches`

**Returns:** `{ ok: true }`

---

### `haszno_shop_watch_price` _(write, non-destructive)_

Subscribe to (`watch=true`) or unsubscribe from (`watch=false`) price-drop e-mail
alerts for a specific ad.

- `watch=true` → PUT `/api/v1/shop/ads/:adId/watch`; the ad must be `"aktiv"`. Returns `{ watched: true }`.
- `watch=false` → DELETE `/api/v1/shop/ads/:adId/watch`; idempotent. Returns `{ watched: false }`.

**Parameters:**
- `adId` _(integer)_ — ad ID
- `watch` _(boolean)_ — `true` to subscribe, `false` to unsubscribe

Errors: 400 if the ad is not `"aktiv"` and `watch=true`.

---

### `haszno_shop_import_from_url` _(write, non-destructive)_

Fetch an external product or classifieds listing page and extract its metadata
(title, description, price, images) as a pre-filled ad draft.

**This tool NEVER creates or posts an ad.** It only returns extracted data.
To post, show the ad, ask the user, then call `haszno_shop_create_ad` (with `confirm: true`) separately.

**Parameters:**
- `url` _(string, URL, max 2048 chars)_ — public URL of the product page

**Returns:** `{ title?, description?, price?, images: string[], parsed: object }`

Errors: 422 if the URL cannot be fetched or is a login-walled page (e.g. Facebook).
Rate-limited to 10 imports per hour. Requires authentication.

---

### `haszno_shop_get_draft` _(read-only)_

Get the authenticated user's current server-side ad creation draft.

**Returns:** `{ payload: {...}, updatedAt: string }` or `null` if no draft exists.

---

### `haszno_shop_save_draft` _(write, non-destructive)_

Save or replace the ad creation draft (upsert). Pass any subset of `haszno_shop_create_ad`
fields (without `confirm`). Maximum draft size is 64 KB.

**Parameters:**
- `payload` _(object)_ — partial ad fields (any subset of `haszno_shop_create_ad`)

**Returns:** `{ payload: {...}, updatedAt: string }`

---

### `haszno_shop_clear_draft` _(write, destructive)_

Delete the ad creation draft. Idempotent — no error if no draft exists.

**Returns:** `{ ok: true }`

---

### `haszno_shop_remove_background` _(write, non-destructive)_

Process an already-uploaded image through the AI background removal service.
The original image is preserved; a NEW image row is created with the processed result.

**Parameters:**
- `imageId` _(integer)_ — numeric ID from `haszno_shop_upload_image`

**Returns:** `{ id, url }` of the **new** background-removed image. Use this `url` in your ad.

Errors: 503 if the AI feature is not enabled on this server.
Rate-limited to 10 calls per hour. Requires authentication.
