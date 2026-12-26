---
name: haszno-connect-shop
description: >
  Connect an existing WooCommerce, Shopify, Medusa, UNAS or Shoprenter store to Haszno, fix
  a broken connection, switch order sync, and send import-list products to it. Use for:
  "connect my WooCommerce store to Haszno", "Haszno connection error 401", "push the products
  to my Shopify"; Hungarian: „kösd be a webshopomat a Hasznóba”, „nem működik a bolt
  kapcsolata a Hasznóban”, „rendelés-szinkron”, „küldd ki a termékeket a boltomba”. Not for
  theme or plugin work on the store itself.
---

# Connect a webshop to Haszno

## First calls (read only)

- MCP: `haszno_list_shop_connections` (hosted) or `haszno_connections_list` (local).
- CLI: `haszno connections list --json`.

Status: `uj` new, `domain_ok` domain checked, `kapcsolva` connected, `hiba` error (read `lastError`). If the store is already `kapcsolva`, do not connect it again.

## Steps

The owner connects the store in the browser. There is no CLI command that creates a connection.

1. Ask for the platform and the store address. Nothing secret.
2. Send the owner to https://haszno.com/app/bekotesek: they enter the address there, and Haszno recognises the platform.
3. Tell them what that page will ask for. A key goes into that page, never into the chat.

| Platform | What the owner does |
|---|---|
| WooCommerce | **One click:** „Csatlakoztatás egy kattintással”, then approves on the store's own page within 15 minutes. No key. If that fails: WooCommerce → Settings → Advanced → REST API, a key with Read/Write |
| Shopify | Makes an own app on https://dev.shopify.com/dashboard with the scopes `read_products,write_products,read_inventory,write_inventory,read_orders,read_locations`, installs it on the store, asks for „Protected customer data access”, and gives the Client ID, the Client secret and the `mystore.myshopify.com` address. An old `shpat_` token still works |
| UNAS (beta) | Beállítások → Külső kapcsolatok → API kapcsolat: a key with `getProduct`, `setProduct` and `getOrder`, and the base category id if new products will be sent there. UNAS gives API limits only for the PREMIUM and VIP packages: with another one the owner asks UNAS first |
| Shoprenter (beta) | Beállítások → API beállítások: an API client's Client ID and Client Secret, and the shop name (`mystore` of `mystore.shoprenter.hu`). Not the admin password |
| Medusa | Settings → API keys: a Secret key, not Publishable |

4. After the connection test, read the connections again and report the status.

**Beta (UNAS, Shoprenter):** products, prices, stock and orders work; editing product texts and variants does not yet. Say so before they start.

Shopify step by step, with every menu name: `haszno_docs_read` `connect-store`, section `shopify`, or https://docs.haszno.com/en/connect-store.html

## Order sync

„Rendelések átvétele” is off for a new connection. Leave it off until the owner asks; then the owner turns it on in the store's settings. The first time only orders that arrive after that come over. **Switched off and on again, the orders of the break come too,** and may go to the supplier at once: say so before the owner switches it back on. Haszno does not write the order status back to the store.

## Push products

1. Read the import list: `haszno_catalog_list_import_list` (hosted), `haszno_import_list_list` (local) or `haszno import list`.
2. Show the items, their prices and the target store. Ask the user first and wait for a yes.
3. Local server, legacy key: `haszno_import_list_push` with `ids`, `targetConnectionId` and `confirm: true`. CLI: `haszno import push --ids <ids> --target <id>` only previews; add `--yes` after the yes. Without a target it only adds to the Haszno product list.
   With a shop token find the route with `haszno_api_describe` (`POST /api/connect/stores/{id}/push`): it is a `confirm` route, so the call is queued for the owner. Always send `importListIds` with at least one id: without it, or with an empty list, everything that waits goes out. Or the owner pushes on the web.
4. Report `pushed` and `failed`, and show the errors.

`haszno_catalog_push_to_shop` adds items to the own Haszno shop products, not to an outside store.

## Errors

| Sign | Fix |
|---|---|
| 401 | The owner pastes the whole key again, or makes a new one |
| 403 from the store | The key lacks write permission. Shopify: release a new app version with every scope, then accept it in the store |
| Shopify refuses the Client ID or secret | Paste both again; the app must be installed on the store and belong to the same Shopify organisation |
| Shopify orders missing, or without an address | „Protected customer data access” was not asked for, or the store is below the Grow plan |
| UNAS refuses a new product („alapkategória”) | The connection has no base category id, and new products need one. The owner enters it in the connection wizard: „UNAS-alapkategória azonosítója” |
| Store not reachable | Check the address, maintenance mode, security plugin |

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: ask the user first before every push and every switch. After a timeout read the import list first.

## Common mistakes

- Asking for store keys or passwords in chat, files or commands. If one was pasted, tell the owner to revoke it.
- Editing the store admin in a browser without being asked.

## Model answer

„Nem működik a boltom kapcsolata.” (made-up shop: copy the form, not the content)

> A Minta Kuckó (WooCommerce) kapcsolata tegnap óta hibás: a bolt nem fogadja el a kulcsot (401).
> **Amit te tudsz megtenni:** a WooCommerce-ben a Settings → Advanced → REST API alatt készíts új kulcsot Read/Write joggal, és
> illeszd be itt: https://haszno.com/app/bekotesek. Ide, a beszélgetésbe ne írd be.
> Ha kész, szólj, és újra megnézem. Addig a bolt számai hiányoznak, nem nullák.

## More

- After connecting: [how the shops are doing](../haszno/references/recipes/31-how-are-my-shops-doing.md), [product texts](../haszno/references/recipes/32-improve-product-texts.md)
- [Connection tool](../haszno/references/tools/connections-list.md), [command](../haszno/references/commands/store-connections.md)
- [Import list commands](../haszno/references/commands/import-list.md)
- Hosted webshop instead of an own store: the `haszno-webshop` skill.
