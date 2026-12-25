## Import list (`haszno import`)

### `haszno import list`

List items in the import staging list. Works with an API key from CLI 0.21.0 (at most 100 items; a warning on stderr says when
the list is cut).

```bash
haszno import list [--status varakozik|feltoltve|elvetve] [--partner <id>] [--q <text>] [--json]
```

---

### `haszno import add <id> [<id>...]`

Add catalogue products to the import list by their catalogue product IDs.

```bash
haszno import add 101 102 103
```

---

### `haszno import push --ids <ids> [--target <connectionId>] [--yes]`

Push import-list items to the connected webshop. **Write — requires `--yes`.**

Without `--yes` prints a preview of what would happen and exits without calling the API. Show it and ask the user before `--yes`.

**Two paths depending on `--target`:**

- **With `--target <id>`:** calls `POST /api/connect/stores/:id/push` and prints `pushed`, `failed`, and any errors.
- **Without `--target`:** calls `POST /api/import-list/push` and prints `pushed` count only (no `failed`/`errors`).

```bash
# No target — pushes to local product list
haszno import push --ids 5,6,7 --yes

# With target — pushes to connected webshop (e.g. WooCommerce #1)
haszno import push --ids 5,6,7 --target 1 --yes
```
