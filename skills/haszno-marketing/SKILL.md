---
name: haszno-marketing
description: >
  Bring buyers to a Haszno shop and win them back: newsletters, automatic letters, letter templates, abandoned carts, coupons,
  reviews, Facebook, Instagram and X posts, occasions such as Black Friday, product titles in ads, Google Ads,
  letters from the shop's own domain, whether ChatGPT and other AI assistants recommend the shop.
  Use for: "send a newsletter to my buyers", "who left their cart", "schedule a post"; Hungarian: „írj
  hírlevelet az akcióról”, „ki hagyta ott a kosarát?”, „milyen automatikus levelek mennek ki?”, „írj posztot a
  boltnak”, „kérjünk értékelést a vevőktől”, „mire készüljek a következő hetekben?”, „állítsd le a veszteséges
  Google Ads kampányt”, „ajánlja a ChatGPT a boltomat?”, „saját domainről menjenek a leveleim”. Not for blog articles (haszno-webshop) and not for marketplace ads (haszno).
---

# Haszno marketing

## First calls (read only)

| Need | MCP |
|---|---|
| Newsletters, what they brought | `haszno_list_campaigns`, one with `campaignId` |
| Letters that go out by themselves | `haszno_list_auto_emails`, the whole text with `key` |
| Letter templates of Haszno Mail, sent by the owner's own system | `haszno_email_templates_list`, or `haszno mail-templates list` (CLI 0.30.0+) |
| Abandoned carts | `haszno_list_abandoned_carts` |
| Posts and connected accounts | `haszno_social_list_posts` |
| Reviews | `haszno_list_reviews` |
| Coupons | `haszno_list_coupons` |
| What is coming up | `haszno_list_occasions` |
| Product titles in Google and Meta ads | `haszno_catalog_list_feed_titles` |
| Do AI assistants recommend the shop | `haszno_ai_visibility_weeks` |
| Own domain for letters, usage and bounces | `haszno_mailer_overview`, `haszno_mailer_stats` |

## Newsletter

1. Ask what is true: the offer, its last day, the products. A discount needs a real coupon (`haszno_create_coupon`, a separate yes). Invent no scarcity, no „csak ma”, no review.
2. Write subject and text and show them. After a yes save with `haszno_save_campaign_draft`: nobody gets it yet, and the unsubscribe line is added by itself.
3. Show the finished letter, its `warnings` and how many buyers would get it: `haszno_request_campaign_start` without `confirm`.
4. After a yes the same call with `revision` and `confirm: true`. It only asks: the letters go out when the owner approves at the `approvalUrl`, within a day. Do not say „kiküldtem”.
5. Changed the draft since? Ask again with the new `revision`. Sent letters cannot be called back.

A control group (`controlGroupPct`) gets no letter: without it the report cannot tell what the letter itself brought.

## Automatic letters

Show the text first, then `haszno_switch_auto_email` after a yes. An agent can switch letters off (not `shipping`); switching one on may answer with a page where the signed-in owner does it.

- **Cart reminders have two keys:** `cart_first` is the first letter, `cart` the second and third. „Állítsd le a kosáremlékeztetőt”: switch both off, then read `haszno_list_auto_emails` again and say what is off. A webshop hosted by Haszno has its own: `webshop_cart_reminder`.
- `reminded` with „practice only” means no letter went out.
- The text of `cart_first`, `review_request` and `shipping` can be read and changed only on its page: https://haszno.com/app/kosarelhagyas, https://haszno.com/app/ertekelesek, https://haszno.com/app/rendelesek.

## Letter templates (Haszno Mail)

For „csinálj egy üdvözlő e-mail sablont”, „írd át a sablon tárgyát”. A newsletter or an automatic letter is not one of these. Command line (CLI 0.30.0+): [`haszno mail-templates`](../haszno/references/commands/haszno-mail-templates-levelsablonok.md).

1. Read `haszno_email_template_skill`. Then `haszno_email_template_get`, or `haszno_email_template_create`: a new letter can begin from a ready `starter` (`welcome`, `order-confirmation`, `shipped`, `cart`, `newsletter`, `sale`, …; the list answers with all of them), as a copy (`copy_of`), or empty.
2. `haszno_email_template_edit` with `base_version` and `ops`. It saves the draft at once, and letters already in use stay as they are: show the old and the new text and ask the user first. „Mutass több változatot”: `haszno_email_template_variants`, the owner chooses. Take a change back: `haszno_email_template_undo`.
   A picture from the user's machine: `haszno_upload_url` with `purpose: "mail_image"`, then the `url` it gives into the letter. From the command line: `haszno upload <file> --purpose mail_image` (CLI 0.31.0+). Not `image`: that one is often stored as WebP, which Outlook does not show. [How to upload](../haszno/references/tools/webshop-uploads.md).
3. `haszno_email_template_check` finds missing pictures, texts and links; a `blocking` one stops publishing. Once, at the end, with `links: true`: only then does it open the links and find dead ones.
4. Show the letter (`haszno_email_template_preview`). `haszno_email_template_publish` without `confirm`, and after a yes with `version` and `confirm: true`. It only asks: the owner publishes at the `approvalUrl`.

The owner can also ask for changes in the chat of the template editor: `haszno-webshop` skill, messages from the editors.

Page: https://haszno.com/app/mailer/sablonok. Sending is done by a program with `POST /api/mailer/emails`, and that goes to real people at once: do not call it to try something out.

## Own domain for letters (Haszno Mail)

For letters of the owner's own program, from its own domain. `haszno_mailer_overview` says what is missing (`next`).

1. Ask for the domain, never guess it. `haszno_mailer_domain_add` after a yes. The first one also switches Haszno Mail on; both are free. Letters above the free recipients cost credits (`usage`, `credits_per_recipient`): say it before the yes.
2. `haszno_mailer_domain` gives the DNS records. Hand them over letter for letter: the owner adds them at the domain's provider beside the existing ones, and deletes nothing.
3. `haszno_mailer_domain_verify`, and read the domain again a minute later. DNS can take hours: do not repeat it in a loop.

`haszno_mailer_stats`: opened or clicked `null` means not measured. No tool sends a letter here. [Parameters](../haszno/references/tools/mailer.md).

## Do AI assistants recommend the shop?

`haszno_ai_visibility_weeks`: who named it last week (ChatGPT, Gemini, …), in which place, what changed. An assistant that is not in the answer is unknown, not „nem ajánlja”.
Say when it was measured (`measuredAt`). `waiting` or `off`: nothing was measured. Switching the weekly measuring on is a yes of its own: it may e-mail the owner.
What to repair: `haszno_webshop_aeo_check`, then `haszno_webshop_aeo_skill`. Never promise a recommendation.

## Posts

1. Write one text per account: X takes 280 characters, Instagram needs a picture, which the owner adds at https://haszno.com/app/posztolj.
2. Show text, accounts, time, and the cost: X charges the shop's own account for each post, a retry too.
3. After a yes: `haszno_social_save_post` with `mode` `draft`, `scheduled` or `now`. A post that is out cannot be taken back from here.
4. Failed: `haszno_social_retry_post`. Status `unknown` may be out already: the owner looks first.

## Reviews

`haszno_moderate_review` after a yes. Reject only abuse, spam or personal data. Never hide a review because it is bad: that misleads buyers and is unlawful in the EU. Never write one.

## Occasions and ads

- Reminder or own event: `haszno_update_occasion`. The reminder goes to the owner, not to buyers.
- Ad titles: `haszno_catalog_set_feed_title` changes only the Google and Meta feed. At most 150 characters, no price, no „akció”, no other brand's name.
- Google Ads: [rules and commands](../haszno/references/google-ads.md).

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: ask the user first for every letter, switch, post, coupon, review decision, title and domain. A yes to the text is not a yes to sending.

## Common mistakes

- Listing buyers by name or e-mail. The tools give counts; that is enough.
- Writing product claims that are not in the product's own data.

## Model answer

„Írj hírlevelet a téli bögrékről” (made-up offer and figures: copy the form, not the content)

> **Tárgy:** Megjöttek a téli bögrék
> **Szöveg:** Három új minta, mind kerámia, 350 ml. December 18-ig 10% kedvezmény a TEL10 kuponnal.
> **Kik kapnák:** 214 vevő, aki kért hírlevelet.
>
> Elmentsem piszkozatnak? Kiküldeni csak te tudod, a Jóváhagyás oldalon.

## More

- Blog articles and the webshop's pages: `haszno-webshop` skill
