---
name: haszno-webshop
description: >
  Edit, preview, check and publish a webshop hosted by Haszno (pages, widgets, texts,
  colours, logo), and write articles for haszno.com/blog. Use for: "edit my Haszno webshop",
  "new banner on my Haszno shop page", "undo the last webshop change", "Haszno blog post";
  Hungarian: „írd át a Haszno-webshopom főoldalát”, „új oldal a webshopomba a Hasznóban”,
  „tedd közzé a Haszno-webshopot”, „Haszno blogcikk”. Not for product texts of a connected
  WooCommerce, Medusa or Shopify store (main haszno skill), and not for Shopify themes.
---

# Haszno webshop

## When to use

The user wants to change pages, texts, colours or widgets of a webshop hosted by Haszno, or to write an article for haszno.com/blog. A shop on WooCommerce, Shopify, Medusa, UNAS or Shoprenter is not a hosted webshop: see the `haszno-connect-shop` skill.

## First calls (read only)

```bash
haszno webshop list                 # which webshops; add --slug <slug> when more than one
haszno webshop pages                # pages and draftVersion
haszno webshop inspect <page>       # widgets of a page
haszno webshop widgets              # available widgets
haszno webshop widget <type>        # settings and an example
haszno webshop guide                # builder guide
```

Hosted MCP: `haszno_webshop_list`, `haszno_webshop_list_pages`, `haszno_webshop_inspect_page`, `haszno_webshop_list_widgets`, `haszno_webshop_describe_widget`. Writing: `haszno_webshop_page_batch` (`dryRun: true` first), `haszno_webshop_set_brand`, `haszno_webshop_undo`; then `haszno_webshop_validate`.

## Edit and publish

1. Read the page and note the `draftVersion`.
2. Tell the user what you will change and wait for a yes. `batch`, `brand` and `undo` save at once, without a question.
3. Check, then save:

```bash
haszno webshop batch --ops @ops.json --base-version 41 --dry-run
haszno webshop batch --ops @ops.json --base-version 41
```

   Colours, fonts and logo: `haszno webshop brand --base-version <n> --primary <color>`.
4. `haszno webshop validate`, and fix the errors.
5. Read `haszno webshop pages` again and ask the owner to look at the draft in the Haszno webshop editor. `haszno webshop preview` gives the address of the published site: the draft is not visible there.
6. Publishing is the owner's step, in Haszno under Webshop → Ügynökök. A yes in the chat is not enough: the server wants a five-minute approval code made there. If the owner chooses to use `haszno_webshop_publish`, follow that tool's own description and never print the code. The whole draft goes live, also changes by others, so say what is in it.

Undo: `haszno webshop undo --base-version <n>` steps the draft back. The live shop changes only after a new publish.

Full steps: [Recipe 29](../haszno/references/recipes/29-edit-and-publish-the-hosted.md).

## Design, menu, checkout and free extras (hosted)

„Milyen dizájnok vannak?”, „legyen ingyenes szállítás csík”: `haszno_webshop_designs`, with `kind` `templates`, `looks`, `menus`, `checkouts` or `extras`. Show the picture and the sample shop of the one or two that fit.

- The owner picks a page template or look on the webshop's Sablonok page.
- Extras (free, off by default), phone menu and checkout go into the draft with `haszno_webshop_apply_theme_patch`: `/boosters`, `/mobileNav`, `/checkoutStyle`. Read `haszno_site_builder_skill` for the values, pass `baseVersion`, and ask the user first: it saves at once.
- `freeShippingFrom` is the shop's real limit. Ask for it; without it the free shipping bar shows nothing.

## Blog articles (haszno.com/blog)

1. Read [the writing guide](../haszno/references/blog.md), or call `haszno_blog_skill`. The writing tools are on the hosted MCP server.
2. `haszno_blog_access`: `canWrite` means drafts and submissions, `canPublish` means direct publishing. Without `canPublish` the Haszno team checks the article first: say so at the start.
3. Check what exists with `haszno_blog_list`.
4. Write the draft. No claim without a source you read. Only images you may use.
5. Save, submit or publish only what the user approved. Submit or publish needs a yes to the final article.

The webshop's own blog is separate: hosted `haszno_webshop_blog_list`, `haszno_webshop_blog_get`, `haszno_webshop_blog_save` (drafts).

## Needs a yes

[Safety rules](../haszno/references/safety.md) apply: these need a yes: saving a draft change, brand change, undo, publish, unpublish,
blog save, image upload, submit. `haszno webshop tool <name>` can call any hosted tool, also a publishing one: same rules.

## Common mistakes

- Guessing widget settings. Read `haszno webshop widget <type>`.
- Retrying a version conflict with a guessed number. Read the draft again and rebuild the change.
- Promising to publish after a yes in the chat. The owner publishes.
- Repeating a timed-out save or publish. Read `pages` or `inspect` first.
- Inventing a price, review or number for page text.
- Putting a price below `recommended.floorGross` in page text or a widget.

## Model answer

„Írd át a főoldal címét!” (made-up shop: copy the form, not the content)

> **Főoldal, nyitókép címe**
> Most: „Üdvözöljük oldalunkon!”
> Új: „Takarók és párnák a nappaliba”
>
> Elmentsem a vázlatba? A vevők ebből még semmit nem látnak. Közzétenni te tudod a Hasznóban, a Webshop → Ügynökök oldalon.

## More

- Rules for every Haszno task: [safety](../haszno/references/safety.md)
