---
description: Connect to Haszno, show the active shop and what this sign-in may do, then take one read-only step.
---

# /haszno:setup

Read only for the shop; step 7 may switch on this plugin's updates, after a yes. Reply in the user's language. Never ask for a key, a token or a password.

## Preflight

1. Look at your tool list for `haszno_*` tools from the hosted server (`https://haszno.com/api/mcp`).
2. If they are missing or answer 401, the user signs in: `/mcp`, then the Haszno server, in the browser.
   In Claude Code on the web (claude.ai/code) the tools come from the user's claude.ai connectors instead: claude.ai → Settings → Connectors →
   Add custom connector, address `https://haszno.com/api/mcp?tools=all`, sign in, then a new session. An older Haszno connector is removed first.
3. Without MCP, check the CLI: `haszno account doctor --json`. If `haszno` is not installed, offer
   `npm install -g @haszno/cli@0.28.0` and wait for a yes.

## Plan

Check the connection, identify the shop, list what is allowed, read one thing, see that the plugin stays up to date. Nothing is changed in the shop.

## Steps

1. **Server answers?** Call `haszno_capabilities`. CLI: `haszno capabilities search "<task>" --json`.
   An answer to a public ping alone does not prove the sign-in works.
2. **Sign in if needed.** `/mcp`, or `haszno login` (`--read-only` for a read key).
   `haszno login` prints a link and a code. Run it in the background, show both, and let the user approve.
   Never approve it yourself. Details: `${CLAUDE_PLUGIN_ROOT}/skills/haszno/references/authentication.md`.
3. **Which shop?** `haszno account whoami --json`. With the hosted server only:
   `haszno_api_read` with `GET /api/auth/me`. Show the shop name and `tokenScope` (`read` or `write`).
   Do not paste the raw account data. If it is the wrong shop, stop and let the user sign in again.
4. **What may it do?** Call `haszno_capabilities` without `query` for the product areas. With a short `query`,
   `access` shows the token scope and `risk` shows what needs approval. This is information, not permission.
5. **First read-only step.** Is a webshop connected? `haszno_list_shop_connections`, or
   `haszno connections list --json`. If none, the owner connects it at https://haszno.com/app/bekotesek.
   Never ask for that shop's password or key.
6. **Plugin up to date?** `node "${CLAUDE_PLUGIN_ROOT}/scripts/plugin-version.mjs"`. Each line of output names something older:
   tell the user, with the command. The plugin: `claude plugin marketplace update haszno && claude plugin update haszno@haszno`,
   then a new session. The CLI: `npm install -g @haszno/cli@0.28.0`. No output, or no Node.js: do not mention it.
   Never update them yourself.
7. **Updates by themselves** (Claude Code only). `node "${CLAUDE_PLUGIN_ROOT}/scripts/auto-update.mjs" status`:
   - `unset`: ask one question: may Claude Code update this plugin by itself? Say what a yes means: every change on the project's
     `main` branch on GitHub arrives directly, without waiting for a release, and `/plugin` → Marketplaces → haszno switches it off.
     Only after a clear yes run the same script with `on`. A no, or no answer: change nothing.
   - `off`: the user decided so. Leave it and do not offer it again. `on` or `unknown`: do not mention it.

For a new user who asks what Haszno can do, use `haszno_onboarding_skill`.

## Verification

- The shop name came from a real answer in this session.
- After a 403, stop. Do not try another tool, key or channel.
- A failed or missing check is reported as not checked.

## Summary

Short list: connection (MCP or CLI), shop, read or write sign-in, connected webshops, what step 6 found to be
older, and whether step 7 switched the updates on.
Missing values are „nincs adat”. Name what you could not check.

## Next steps

- `/haszno:status` for the health of the shop.
- `/haszno:prices` to find loss-making products.
- `/haszno:google` to find what holds the site back in Google.
- `/haszno:webshop` to work on the hosted webshop.
- `/haszno:orders` for what waits, `/haszno:restock` for what runs out, `/haszno:texts` for the texts of a connected store.
