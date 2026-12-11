# Release Notes

What changed in each release of `@viteplus/versions-cli`. The current line is `v1.0.x`.

## v1.0.0

The first release, with three commands for a [@viteplus/versions](https://viteplus.github.io/versions/) site.

- **Added**: [`archive`](guide#archive) freezes the sources of the current version from the last commit,
  reports relative links that would leave the frozen copy, and names the settings left to change.
- **Added**: [`list`](guide#list) shows every version with its label, its role, and its folder.
- **Added**: [`remove`](guide#remove) deletes an archived version, only with `--yes`,
  and never the current, the latest, or a version with its own `path`.

## See also

- [Getting Started](guide)
