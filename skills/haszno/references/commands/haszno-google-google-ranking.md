## `haszno google` — Google ranking of the shop _(read-only, no credits, CLI 0.24.0+)_

```bash
haszno google guide                                              # the guide to follow; read it before SEO work
haszno google check <url> [--type <product|category|home|other>] # title, canonical, h1, product price, problems
haszno google topic <domain> [--part <google|ai>]                # CLI 0.26.0+: any site's places in its own topic, and who leads
```

The check reads the HTML before JavaScript runs; look at the loaded page in a browser too. At most 30 checks per shop per 10 minutes.

`topic` changes nothing, but needs a `write` key, takes up to two minutes and has a daily allowance (`daily_limit`: try again tomorrow).
After a lost answer wait a few minutes before you repeat it. A place is a Google place only when the source says Google.

The MCP tools are described in [Google ranking](../tools/google.md).
