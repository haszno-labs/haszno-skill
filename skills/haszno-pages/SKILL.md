---
name: haszno-pages
description: >
  Present finished work as a private interactive page in Haszno and give the owner its link: agent swarm results, a comparison, a plan, a report; also edit, restore, share or delete such a page. Use for “Show these results on a Haszno page” or „Tedd ki az összehasonlítást egy Haszno-oldalra, és küldd a linket”. Not for the public webshop: that is haszno-webshop.
---

# Haszno: pages

First follow [safety](../haszno/references/safety.md). Pages (Haszno Artifacts) belong to the owner of the shop. A page is HTML, markdown or SVG. It is private: only the signed-in owner opens its `url`, unless the owner shared it.

## When

Use it for finished work that is easier to look through than to read in the chat: results of several workers, options side by side, a plan, a report.
Not for a short answer, not for unfinished work, not for a text to edit, not for customers or the public (webshop pages: `haszno-webshop`).

## New page

1. **Write the file.** Copy [template.html](template.html) to `result.html` and replace only the JSON block `id="data"`. In the JSON write every `<` as `\u003c`. Remove `sample`, and use the owner's language (`lang`, `labels`).
2. **State only what was checked.** `done` means you checked it. What you did not check gets the state `unchecked` and a line under `unchecked`. No invented figures.
3. **Ask.** Show the title, the one-sentence result and what the page holds, and wait for the owner's clear yes. An owner who said that results of this kind always go to a Haszno page has given it: publish, and send the link. When you replace a page, say which one.
4. **Publish** the first way you have:
   - `haszno page publish result.html --title "Checkout options"`
   - the tool `haszno_page_save`, with the arguments its schema lists.
   - An older client without these: put `{"title": "...", "html": "..."}` in `page.json` (the whole file as `html`), then `haszno api put /api/agent/pages/workspace/<slug> --data @page.json`. Slug: lower case letters, digits and hyphens, at most 63. To replace a page this way, send its `revision` from `haszno api get` on the same path.
5. **Tell the owner** the `url` from the answer and one sentence of result, with what was not checked.

## An existing page

Never make a second page for the same thing. Find it (`haszno_page_list`), read it (`haszno_page_get`) and use the `revision` you read.

| Owner wants | Tool | Command line |
|---|---|---|
| a small change | `haszno_page_edit` | `haszno page edit` |
| new content | `haszno_page_save` | `haszno page publish` |
| earlier state | `haszno_page_versions`, then `haszno_page_restore` | `haszno page versions`, `haszno page restore` |
| to see it | `haszno_page_list`, `haszno_page_get` | `haszno page list`, `haszno page get`, `haszno page open` |
| it gone | `haszno_page_delete` | `haszno page delete` |

See `haszno page <command> --help` for the arguments.

- **Show the change and wait for a yes** before edit, save or restore. If `shareUrl` is set or `invited` is above 0, say that others see the change too.
- **`task`, `note`, `agent`:** pass `task` and `note` with every save and edit, new pages too, and `agent` (your name), so that the owner sees what they asked for, what changed and who did it.
- **Edit:** 1–50 `{old_text, new_text}`, applied in order. Each `old_text` must stand exactly once at its turn. If one fails (400 names it), nothing is saved: read the page and correct it.
- **409:** the page changed meanwhile. Read it again and redo your change on the new content. Never just send the new `revision` with the old content.
- **Versions:** the newest 20 are kept.
- **Delete:** it removes all versions, the public link and all invitations. No undo. First call `haszno_page_delete` without `confirm`: show the preview (title, versions, public link, invited), ask the owner, and only after their yes call it with `confirm: true`. With the command line, show the same from `haszno page get` and wait for the yes before `haszno page delete`.
- **Sharing:** only the signed-in owner can switch on a public link or invite people. No tool, command or key can, so do not try another way. Tell them: open the page, then „Megosztás”. You may report `shareUrl` and `invited`.

## Limits

- **Never put secrets, keys, passwords or customers' personal data (name, e-mail, phone, address) in a page.** Read the data block once more before you publish.
- An HTML page is one file: CSS and JavaScript inside it, images only as `data:` addresses. No external files, no `fetch`, no forms, no `localStorage` (a script that touches it breaks the page).
- At most 900 KB a page (413) and 100 pages.
- Only the owner's own key with write access may write: staff, team and test keys get 403. After a 403 stop.
- Page storage may be missing (503), and a server without this feature answers 404. Then give the owner the file and say that it was not published.

## Mintaválasz

„Tedd ki a három változat összehasonlítását egy Haszno-oldalra” (kitalált példa)

> Az oldal: „Pénztár, három változat”. Eredmény: a B változat két lépéssel rövidebb; a valódi fizetést nem próbáltam. Benne a három változat, az előtte–utána táblázat és az ellenőrzések. Feltegyem a privát oldalaid közé?
