## P2P peer invites (`haszno_peers_*`) _(legacy key)_

### `haszno_peers_invite_create` _(write — confirm required)_

Create an invite code to share a supplier's catalogue with a partner shop.

**Parameters:**
- `supplierId` _(integer)_ — supplier to share
- `expiresAt` _(ISO-8601 datetime string)_ — expiry, must be in the future
- `confirm` _(boolean, must be `true`)_ — without `true`, returns a dry-run preview and does **not** call the API

**Returns:** `PeerInvite` — includes `code` to share with the partner

**Dry-run (confirm=false):** returns `{ preview: true, message, supplierId, expiresAt }` — no invite is created.

---

### `haszno_peers_invite_list` _(read-only)_

List your created invite codes.

**Returns:** `{ invites: PeerInvite[] }`

Each `PeerInvite`: `id, code, supplierId, expiresAt, acceptedBy, acceptedAt, revokedAt, createdAt`

---

### `haszno_peers_invite_accept` _(write — confirm required)_

Accept a peer invite code and establish a partner link.

**Parameters:**
- `code` _(string)_ — the invite code
- `acceptorId` _(string)_ — your shop/tenant identifier
- `confirm` _(boolean, must be `true`)_

**Returns:** `PeerLink` — `{ id, supplierId, partner, createdAt }`
