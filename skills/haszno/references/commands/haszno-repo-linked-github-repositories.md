## `haszno repo` — linked GitHub repositories

Reads repositories the shop owner linked at `https://haszno.com/app/kod-repok`, and opens pull requests from branches that
start with `haszno/`. There is no merge command: a person merges on GitHub. The write commands run at once, without a
confirmation flag, so get the user's yes first. Steps: [Recipe 28](../recipes/28-change-code-in-a-linked.md#recipe-28-change-code-in-a-linked-github-repository).

| Command | Type | Description |
|---|---|---|
| `haszno repo list` | read | Linked repositories |
| `haszno repo tree <repoId> [--ref <ref>] [--path <dir>]` | read | Files and folders |
| `haszno repo cat <repoId> <path> [--ref <ref>]` | read | Content of a file |
| `haszno repo search <repoId> <query>` | read | Search the code |
| `haszno repo runs <repoId>` | read | GitHub Actions runs |
| `haszno repo changes <repoId>` | read | Pull requests opened through Haszno |
| `haszno repo change <repoId> <changeId>` | read | State, checks, files and comments of one change |
| `haszno repo propose <repoId> --title <title> [--body <text>] [--branch <suffix>] [--base <branch>] [--draft] [--file <local[:repoPath]>]… [--delete <repoPath>]… [--from-git]` | write | Open a pull request |
| `haszno repo commit <repoId> <changeId> --message <text> [--file <local[:repoPath]>]… [--delete <repoPath>]… [--from-git]` | write | Add a commit to an open change |
| `haszno repo comment <repoId> <changeId> --body <text>` | write | Comment on the pull request |
