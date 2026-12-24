## `haszno login` / `logout` / `whoami` — CLI authentication _(READ / WRITE)_

### `haszno login`

Prints a link and a short code, waits up to 20 minutes while the owner approves in the browser, then saves the key to
`~/.config/haszno/config.json`. Run once; both CLI and MCP then share this key automatically. `--read-only` asks for a
read key; `--password` signs in with e-mail and password instead (scripts). CLI 0.18.0+.

```bash
haszno login
```

---

### `haszno logout`

Revoke the current CLI token and remove it from local config. **Write.**

---

### `haszno whoami`

Print the authenticated user: name, email, shopName. A key from `HASZNO_API_TOKEN` or `--api-key` is looked up on the server (CLI 0.21.0+).

---

### `haszno signup [--company] --email <e-mail> [--password <jelszó>] --name <név> --shop-name <bolt neve> [company flags] --accept-terms [--no-login] [--dry-run] [--json]` _(write)_

Create a personal (magánszemély) or company (kereskedő) account and log in — the token is stored like after `haszno login`.

| Flag | Meaning |
|---|---|
| `--company` | Company (kereskedő) account; without it a personal account is created |
| `--email`, `--name`, `--shop-name` | Required account data |
| `--password` | Password; prefer the `HASZNO_SIGNUP_PASSWORD` env var so it does not land in shell history or the chat |
| `--company-name`, `--company-address` | Company data (with `--company`) |
| `--tax-number` | Adószám, format `12345678-1-42` |
| `--tax-address` | Tax registration address, if different from `--company-address` |
| `--accept-terms` | **Mandatory.** Accepts the ÁSZF and the adatkezelési tájékoztató |
| `--no-login` | Create the account but do not store a token |
| `--dry-run` | Validate and preview, create nothing |

> **Confirmation gate:** `--accept-terms` is a legal consent. Show the user
> [ÁSZF](https://haszno.com/aszf) and [adatkezelési tájékoztató](https://haszno.com/adatkezeles),
> and pass the flag **only after their explicit "yes"** in this conversation. Never add it on your own.
> Never ask for the password in chat — let the user set `HASZNO_SIGNUP_PASSWORD` in their own terminal.

```bash
# The user sets the password in their own terminal (e.g. `read -s HASZNO_SIGNUP_PASSWORD; export HASZNO_SIGNUP_PASSWORD`),
# never inline in the command and never via chat.
# Preview — only after the user explicitly accepted the ÁSZF and adatkezelési tájékoztató
# (--accept-terms is required even with --dry-run):
haszno signup --company --email info@pelda.hu \
  --name "Kovács Anna" --shop-name "Példa Bolt" \
  --company-name "Példa Kft." --company-address "1234 Budapest, Példa u. 1." \
  --tax-number 12345678-1-42 --accept-terms --dry-run --json

# Create (after the user accepted the terms):
haszno signup --company … --accept-terms --json
haszno account whoami --json    # verify the login
```
