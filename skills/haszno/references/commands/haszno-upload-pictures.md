## `haszno upload` — a picture from this machine into the shop _(CLI 0.31.0+)_

| Command | Type | Description |
|---|---|---|
| `haszno upload <file> [--purpose image\|mail_image]` | write | Uploads **at once, without a confirmation question**, and prints the public address (`--json`: `id`, `url`, `path`) |

```bash
haszno upload product.jpg                       # for a webshop page or a haszno.com article
haszno upload header.png --purpose mail_image   # for a letter: never stored as WebP, which Outlook does not show
```

- Ask the user first: which file, and whether the shop may use it. The address is public, although no page shows the picture yet.
- JPEG, PNG, WebP, GIF, AVIF or TIFF, at most 4 MiB. A shop holds 300 pictures. Needs a shop token with `write` scope.
- An HTML file is not for this: [`haszno webshop own-designs upload`](haszno-webshop-edit-the-hosted.md).

Exit codes: 0 uploaded, 1 server error, 2 bad file or value.
