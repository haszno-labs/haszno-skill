---
name: haszno-pages
description: >
  Present finished work as a private interactive page in Haszno and give the owner its link: agent swarm results, a comparison, a plan, a report. Use for “Show these results on a Haszno page” or „Tedd ki az összehasonlítást egy Haszno-oldalra, és küldd a linket”. Not for the public webshop: that is haszno-webshop.
---

# Haszno: pages

First follow [safety](../haszno/references/safety.md). A page is one HTML file of a workspace. It is private: only the signed-in owner opens its link.

## When

Use it for finished work that is easier to look through than to read in the chat: results of several workers, options side by side, a plan, a report.
Not for a short answer, not for unfinished work, not for a text to edit, not for anything public or for customers (webshop pages: `haszno-webshop`).

## Steps

1. **Write the file.** Copy [template.html](template.html) to `result.html` and replace only the JSON block `id="data"`. In the JSON write every `<` as `\u003c`. Remove `sample`, and use the owner's language (`lang`, `labels`).
2. **State only what was checked.** `done` means you checked it. What you did not check gets the state `unchecked` and a line under `unchecked`. No invented figures.
3. **Ask.** Show the title, the one-sentence result and what the page holds, and wait for the owner's clear yes. An owner who said that results of this kind always go to a Haszno page has given it: publish, and send the link. When you update a page, say which one you replace.
4. **Publish** the first way you have:
   - `haszno page publish result.html --title "Checkout options"`
   - the tool `haszno_page_publish`, with the arguments its schema lists.
   - An older client of the command line: put `{"title": "...", "html": "..."}` in `page.json` (the whole file as `html`), then `haszno api put /api/agent/pages/workspace/<slug> --data @page.json`. Slug: lower case letters, digits and hyphens, at most 63.
5. **Tell the owner** the `url` from the answer and one sentence of result, with what was not checked.

## Updating

Publish to the same page: the link stays. See `haszno page publish --help` for how to name it. With `haszno api put`, first run `haszno api get /api/agent/pages/workspace/<slug>` and send its `revision` in `page.json`. A 409 means the page exists or changed: read it again, do not overwrite blindly.

## Limits

- **Never put secrets, keys, passwords or customers' personal data (name, e-mail, phone, address) in a page.** Read the data block once more before you publish.
- One file: CSS and JavaScript inside it, images only as `data:` addresses. No external files, no `fetch`, no forms, no `localStorage` (a script that touches it breaks the page).
- At most 1 MB a page (413) and 100 pages.
- Only the owner's own key with write access may publish: staff, team and test keys get 403. After a 403 stop.
- Page storage may be missing (503), and a server without this feature answers 404. Then give the owner the file and say that it was not published.

## Mintaválasz

„Tedd ki a három változat összehasonlítását egy Haszno-oldalra” (kitalált példa)

> Az oldal: „Pénztár, három változat”. Eredmény: a B változat két lépéssel rövidebb; a valódi fizetést nem próbáltam. Benne a három változat, az előtte–utána táblázat és az ellenőrzések. Feltegyem a privát oldalaid közé?
