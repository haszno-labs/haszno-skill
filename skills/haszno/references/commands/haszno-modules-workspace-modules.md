## `haszno modules` — workspace modules

| Command | Type | Description |
|---|---|---|
| `haszno modules list` | read | Public prices |
| `haszno modules status` | read | The shop's modules: in the menu or not, subscription state |
| `haszno modules show [moduleId]` | read | What a module adds, and the commands and tools that edit it |
| `haszno modules on <moduleId>` | write | Switch a module on, **without a confirmation question**. A paid module without a trial returns a payment link |
| `haszno modules off <moduleId> --yes` | write | Remove it from the menu; a paid period runs to its end |
| `haszno modules cancel <moduleId> --yes` | write | Cancel the subscription at the end of the paid period |
| `haszno modules resume <moduleId> --yes` | write | Undo a cancellation before the period ends |
| `haszno modules enable <moduleId> --yes` | write | Older way to start a subscription; use `on` |

Module IDs: `webshop`, `dropshipping_supplier`, `fitness`, `booking_salon`, `booking_clinic`, `booking_other`,
`restaurant`, `taxi`, `courier`, `b2b`.

- Before `on`, tell the user the price from `modules list` and get their yes. Only the shop owner's write token works.
- When a payment link comes back, the module is **not** on yet. Give the link to the user; never open or pay it yourself.
- Ask the user before `off`, `cancel`, `resume` and `enable` too, and add `--yes` only after the yes.
- Without `--yes`, `off`, `cancel` and `resume` change nothing.
