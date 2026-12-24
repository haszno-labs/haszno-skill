## Recipe 21: Biztonságos kijelentkezés (token visszavonása)

Goal: a felhasználó ki szeretne jelentkezni — a token visszavonódjon a szerveren is.

```bash
# CLI — revoke + local delete:
haszno logout
# → "Token visszavonva a szerveren."
# → "Kijelentkezve. Token törölve: ~/.config/haszno/config.json"

# Ha listázni akarod az aktív tokeneket (session auth szükséges):
haszno tokens list --json

# Egy konkrét token visszavonása (session auth szükséges):
haszno tokens revoke 5
```

**Megjegyzés:** a `haszno logout` Bearer-tokent vált, és ha a szerver nem érhető el,
akkor is törli a helyi konfigurációt (figyelmeztetéssel). A `tokens list` és `tokens revoke`
session-alapú hitelesítést igényelnek — ezek csak böngészős session-nel rendelkező
környezetben érhetők el.
