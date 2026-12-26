## `haszno feedback`, `haszno star` — a word to the Haszno team _(CLI 0.27.0+)_

No Haszno sign-in needed. Steps and rules: `/haszno:feedback`.

| Command | Type | Description |
|---|---|---|
| `haszno feedback <message...> [--kind hiba\|otlet\|dicseret] [--email <address>] [--yes]` | write | Sends a bug, an idea or praise to the support inbox |
| `haszno star [message...] [--yes]` | write | Stars the public Haszno repositories with the user's own `gh` sign-in, then sends a short note |

```bash
haszno feedback 'A késő rendeléseknél látszódjon a beszállító' --kind otlet         # shows the text; without a terminal it stops here
haszno feedback 'A késő rendeléseknél látszódjon a beszállító' --kind otlet --yes   # only after the yes to this text
haszno star --yes --json                                                            # only after the yes to the stars
```

- Both print the exact text first. Without a terminal and without `--yes` they do nothing (exit 1).
- The note holds the message, the starred repositories, the CLI and Node version and the operating system. Not the GitHub name,
  and the Haszno key is not sent along.
- **A star is the user's decision.** Ask at most once in a session, offer nothing for it, never give one without a yes:
  GitHub forbids automated and rewarded stars.
- `star --json` answers `{ starred, already, failed, feedback: { sent, error } }`. `sent: null` means it may have arrived: do not send it again. When
  every repository has its star and there is no message, nothing is sent.
- Without a signed-in `gh` it only shows the links, and a given message is not sent (exit 1).

Exit codes: 0 done, 1 not confirmed or something failed, 2 bad value. `star` without a message also ends with 0 when the stars were
given but the note was not sent: look at `feedback.sent`.
