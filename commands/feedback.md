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

Say in one sentence what will leave the machine: the text of the message, the CLI and Node version, the operating system and, if
they agreed to it, stars from their account and the list of starred repositories. Not their name and not their Haszno key.
The message goes to the Haszno support inbox, where people read it.

## Steps

1. **Message.** Use `$ARGUMENTS`. If it is empty, ask one question: what worked, what is missing or what went wrong? If something
   failed in this session, offer a draft: the command or tool, the error code and what the user expected. Two to five sentences.
2. **Clean it.** No key, password, customer name, e-mail, phone, order or price, and no file path. The user's own words stay.
3. **Star, once.** Ask whether they also want to star the repositories. A no, or no answer, is final for this session.
   Never offer anything for a star, never star without the yes, and never ask for one right after a failure.
4. **Preview and yes.** Run the command of step 5 once without `--yes`: it prints exactly what would be sent and starred, and stops
   with exit code 1. Show that. Wait for a clear yes to exactly that.
5. **Send**: the same command with `--yes`. Put the message in single quotes, so that the shell runs nothing in it;
   an apostrophe inside it is written `'\''`.
   - Star, with or without a message: `haszno star '<message>' --yes --json`. The report goes out by itself after the stars.
   - Message only: `haszno feedback '<message>' --kind hiba --yes --json` (or `otlet`, `dicseret`). Add `--email <address>` only
     if the user wants an answer and gave the address.
   - No CLI, message only: `haszno_api_call` with `POST /api/support/conversations`, `confirm: true` and the body
     `{"body": "<message>", "topic": "egyeb", "locale": "hu"}`, plus `"email"` as above. This **only queues** the message: give the
     user the `approvalUrl`, where the shop owner lets it go. Here the body is the preview, it holds no versions, and the request
     goes through their own Haszno account: say so.

## Verification

- CLI: `feedback.sent` or `sent` must be `true`. `false` means it was not sent; `error` has the reason if it was tried; `failed` lists the
  repositories that got no star.
- `feedback.sent: null` or the code `uncertain` means it may have arrived. Do not send it again.
- `haszno_api_call`: say that it was sent only after `haszno_api_call_status` reports the call as executed. Until then it waits.

## Summary

One or two sentences: what was sent, which repositories got a star, what failed. Thank them once.

## Next steps

If they reported a fault, offer to look for a way around it now. Otherwise stop here.
