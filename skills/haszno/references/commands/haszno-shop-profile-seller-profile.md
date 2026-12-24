## `haszno shop profile` — Seller profile (one-time setup)

> **Required before the first ad.** A new account has no seller type set. The API returns
> HTTP 409 on the first `haszno shop post` until `haszno shop profile seller-type` is called once.

### `haszno shop profile show [--json]` _(read)_

Show the current seller profile (sellerType, company info, declaredAt).

### `haszno shop profile seller-type maganszemely` _(write)_

Register as a private individual (magánszemély).

```bash
haszno shop profile seller-type maganszemely
```

### `haszno shop profile seller-type kereskedo --company-name <név> --company-address <cím> [--company-reg-number <szám>]` _(write)_

Register as a business/trader (kereskedő). `--company-name` and `--company-address` are required.

```bash
haszno shop profile seller-type kereskedo \
  --company-name "Példa Kft." --company-address "1234 Budapest, Példa u. 1."
```
