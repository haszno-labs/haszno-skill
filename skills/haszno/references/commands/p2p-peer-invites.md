## P2P peer invites (`haszno peers`)

### `haszno peers invite --supplier <id> --expires <datetime> [--yes]`

Create an invite code to share a supplier with a partner shop. **Write — requires `--yes`.**

Without `--yes` prints a preview of what would happen and exits non-zero without calling the API. Show it and ask the user before `--yes`.

```bash
# Preview (no API call)
haszno peers invite --supplier 42 --expires 2026-12-31T23:59:00Z

# Create the invite
haszno peers invite --supplier 42 --expires 2026-12-31T23:59:00Z --yes
```

---

### `haszno peers list`

List your own invite codes.

```bash
haszno peers list [--json]
```

---

### `haszno peers accept <code> --acceptor <shop> [--yes]`

Accept a peer invite code. **Write — requires `--yes`.** Ask the user first.

```bash
haszno peers accept inv_abc123 --acceptor mybolt --yes
```
