## Linked GitHub repositories (`haszno_repo_*`)

Local MCP server (`@haszno/mcp` 0.8.0 or newer). They work on repositories the shop owner linked at
`https://haszno.com/app/kod-repok`. Changes go only to `haszno/` branches as pull requests, and there is no merge tool.
The write tools act at once, so show the user the change and get their yes first. Steps: [Recipe 28](../recipes/28-change-code-in-a-linked.md#recipe-28-change-code-in-a-linked-github-repository).

| Tool | Type | Parameters |
|---|---|---|
| `haszno_repo_list` | read | none |
| `haszno_repo_tree` | read | `repoId`, optional `ref`, `path` |
| `haszno_repo_read_file` | read | `repoId`, `path`, optional `ref` |
| `haszno_repo_search` | read | `repoId`, `q` |
| `haszno_repo_list_runs` | read | `repoId` |
| `haszno_repo_list_changes` | read | `repoId` |
| `haszno_repo_get_change` | read | `repoId`, `changeId` |
| `haszno_repo_propose_change` | write | `repoId`, `title`, `files`, optional `body`, `branch`, `baseBranch`, `commitMessage`, `draft`; `files` has `path` with the full new `content`, or `path` with `delete: true` |
| `haszno_repo_add_commit` | write | `repoId`, `changeId`, `message`, `files` |
| `haszno_repo_comment` | write | `repoId`, `changeId`, `body` |
| `haszno_repo_skill` | read | none: the server's own guide |
