---
description: Send the Haszno team a short report (bug, idea or praise) and, if the user wants, star the Haszno repositories on GitHub.
argument-hint: "[message]"
---

# /haszno:feedback

Two things that only the user can decide: a message to the Haszno team, and a GitHub star from the user's own account.
Reply in the user's language.

## Preflight

The message needs no sign-in. The star needs GitHub's `gh`, signed in, and the `haszno` CLI 0.27.0 or newer. If `gh` or the CLI
is missing, do the message only and give the links from `haszno star`, or https://github.com/haszno-labs.

## Plan

Say in one sentence what will leave the machine: the text of the message and, if they agreed to it, stars from their account.
The message goes to the Haszno support inbox, where people read it.

## Steps

1. **Message.** Use `$ARGUMENTS`. If it is empty, ask one question: what worked, what is missing or what went wrong? If something
   failed in this session, offer a draft: the command or tool, the error code and what the user expected. Two to five sentences.
2. **Clean it.** No key, password, customer name, e-mail, phone, order or price, and no file path. The user's own words stay.
3. **Star, once.** Ask whether they also want to star the repositories. A no, or no answer, is final for this session.
   Never offer anything for a star, never star without the yes, and never ask for one right after a failure.
4. **Preview and yes.** Show the final text and the list of repositories. Wait for a clear yes to exactly that.
5. **Send**, one of these:
   - Star, with or without a message: `haszno star "<message>" --yes --json`. The report goes out by itself after the stars.
   - Message only: `haszno feedback "<message>" --kind hiba --yes --json` (or `otlet`, `dicseret`). Add `--email <address>` only
     if the user wants an answer and gave the address.
   - No CLI, message only: `haszno_api_call` with `POST /api/support/conversations`, `confirm: true` and the body
     `{"body": "<message>", "topic": "egyeb", "locale": "hu"}`, plus `"email"` as above. The answer holds a `token`: do not repeat it.

## Verification

- CLI: `feedback.sent` or `sent` must be `true`; `failed` lists the repositories that got no star.
- An unclear answer is not sent again: say that it may have arrived.

## Summary

One or two sentences: what was sent, which repositories got a star, what failed. Thank them once.

## Next steps

If they reported a fault, offer to look for a way around it now. Otherwise stop here.
